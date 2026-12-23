"use strict";
(function () {
  const P = window.PORTFOLIO;
  const $ = (id) => document.getElementById(id);
  const street = $("street"), sky = $("sky"), world = $("world"), room = $("room"), hint = $("hint"), timeBtn = $("time");
  const calm = matchMedia("(prefers-reduced-motion: reduce)");

  // World units = pixels of the street art.
  const H = 705, LEFT = 760, ROW = 2744, RIGHT = 900, W = LEFT + ROW + RIGHT;
  const PATH = { top: 462, bottom: 518 }, DOOR_Y = 466;
  const SPEED = 280, REACH = 48, EDGE = 60;
  const LAMPS = [LEFT - 374, LEFT + 369.7, LEFT + 1081.2, LEFT + 1894.2, LEFT + 2542.2, LEFT + ROW + 70];

  function el(tag, cls, parent, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    if (parent) parent.append(n);
    return n;
  }
  function place(n, x, y, w, h) {
    n.style.cssText += `left:${x}px;top:${y}px;width:${w}px;height:${h}px;`;
  }

  /* ---------- build the street ---------- */
  document.title = P.title;
  world.style.width = W + "px";

  for (const [name, x, w, shift] of [["plaza", 0, LEFT, 1510 - LEFT], ["street", LEFT, ROW, 0], ["plaza", LEFT + ROW, RIGHT, 0]]) {
    for (const t of ["day", "night"]) {
      const n = el("i", "art " + t, world);
      place(n, x, 0, w, H);
      n.style.backgroundImage = `url(../../assets/street/${name}-${t}.png)`;
      n.style.backgroundPositionX = -shift + "px";
    }
  }
  for (const x of LAMPS) {
    for (const t of ["day", "night"]) {
      const n = el("i", "art lamp " + t, world);
      place(n, x - 50.5, 132, 101, 390);
      n.style.backgroundImage = `url(../../assets/street/lamp-${t}.png)`;
    }
  }

  const plaque = el("div", "plaque", world);
  plaque.innerHTML = '<div class="duw-frame"><h1 class="duw-title"></h1></div>';
  plaque.querySelector("h1").textContent = P.title;

  const doors = P.buildings.map((b) => {
    for (const [x, y, w, h, day, night, ink] of b.plates) {
      const n = el("span", "sign", world);
      place(n, LEFT + x, y, w, h);
      n.style.setProperty("--day", day);
      n.style.setProperty("--night", night);
      n.style.setProperty("--ink", ink);
      n.style.setProperty("--ink-night", night === day ? ink : "#fbf1df"); // unlit plates get light words
      n.style.fontSize = Math.min(h * 0.92, 26) + "px";
      n.setAttribute("aria-hidden", "true");
      el("b", "", n, b.sign);
    }
    const a = el("a", "door", world);
    a.href = "#/" + b.slug;
    a.setAttribute("aria-label", "Go into " + b.sign);
    place(a, LEFT + b.area[0], 160, b.area[1] - b.area[0], 292);
    const d = { b, a, x: LEFT + b.door };
    a.addEventListener("click", (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      e.stopPropagation();
      if (e.detail === 0) return enter(d); // keyboard
      go(d.x, DOOR_Y, d);
    });
    a.addEventListener("focus", () => { if (a.matches(":focus-visible")) go(d.x, DOOR_Y); });
    return d;
  });

  const prompt = el("button", "duw-pill rose sm flat prompt", world);
  prompt.type = "button";
  prompt.tabIndex = -1; // the doors themselves are the keyboard way in
  prompt.addEventListener("click", (e) => { e.stopPropagation(); if (near) enter(near); });

  const doll = el("div", "doll", world);
  const flip = el("div", "flip", doll);
  const part = (name) => {
    const i = el("img", name, flip);
    i.src = `../../assets/doll/${P.look}-${name}.png`;
    i.alt = "";
    i.draggable = false;
    return i;
  };
  const legL = part("leg-l"), legR = part("leg-r"), top = part("top");

  /* ---------- size, day and night ---------- */
  let scale = 1, viewW = 0;
  function resize() {
    scale = street.clientHeight / H;
    viewW = street.clientWidth / scale;
    if (viewW > W) { scale = street.clientWidth / W; viewW = W; }
    cam = null;
    // shrink sign words until they fit their plate
    world.querySelectorAll(".sign").forEach((s) => {
      const b = s.firstChild;
      b.style.transform = "";
      b.style.transform = `scale(${Math.min(1, (s.offsetWidth - 6) / b.offsetWidth)})`;
    });
  }

  function setNight(on) {
    document.body.classList.toggle("is-night", on);
    timeBtn.textContent = on ? "Make it day" : "Make it night";
  }
  timeBtn.addEventListener("click", () => setNight(!document.body.classList.contains("is-night")));
  setNight(false);

  /* ---------- walking ---------- */
  const me = { x: 290, y: 490, face: 1, stride: 0, moving: false };
  let target = null, near = null, cam = null, open = null;
  const keys = new Set();
  const KEYS = {
    ArrowLeft: "l", a: "l", ArrowRight: "r", d: "r", ArrowUp: "u", w: "u", ArrowDown: "d", s: "d",
  };
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));

  function go(x, y, door) {
    target = { x: clamp(x, EDGE, W - EDGE), y: clamp(y, PATH.top, PATH.bottom), door };
  }

  addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (open) { if (e.key === "Escape") leave(); return; }
    const k = KEYS[e.key] || KEYS[e.key.toLowerCase()];
    if (k) {
      keys.add(k);
      target = null;
      e.preventDefault();
    } else if ((e.key === "Enter" || e.key === " ") && near && !e.repeat && !e.target.closest("a,button")) {
      e.preventDefault();
      enter(near);
    }
  });
  addEventListener("keyup", (e) => keys.delete(KEYS[e.key] || KEYS[e.key.toLowerCase()]));
  addEventListener("blur", () => keys.clear());

  function goToPoint(p) {
    const r = street.getBoundingClientRect();
    go((p.clientX - r.left) / scale + (cam || 0), (p.clientY - r.top) / scale);
  }
  street.addEventListener("click", (e) => { if (!e.target.closest("#hud")) goToPoint(e); });

  // Press and hold: she keeps walking toward the finger or mouse.
  const HOLD_MS = 250;
  let hold = null, held = false;
  street.addEventListener("pointerdown", (e) => {
    held = false;
    if (e.isPrimary && e.button === 0 && !e.target.closest("#hud, .prompt")) hold = { clientX: e.clientX, clientY: e.clientY, at: performance.now() };
  });
  addEventListener("pointermove", (e) => { if (hold && e.isPrimary) { hold.clientX = e.clientX; hold.clientY = e.clientY; } });
  for (const t of ["pointerup", "pointercancel"]) addEventListener(t, () => {
    if (hold && held) target = null;
    hold = null;
  });
  // the click that ends a hold isn't a tap on a building
  street.addEventListener("click", (e) => {
    if (!held) return;
    held = false;
    e.preventDefault();
    e.stopPropagation();
  }, true);
  street.addEventListener("contextmenu", (e) => { if (hold) e.preventDefault(); });
  street.addEventListener("dragstart", (e) => e.preventDefault());

  function step(dt) {
    let dx = 0, dy = 0;
    if (hold && performance.now() - hold.at > HOLD_MS) { held = true; goToPoint(hold); }
    if (keys.size) {
      dx = keys.has("r") - keys.has("l");
      dy = keys.has("d") - keys.has("u");
    } else if (target) {
      dx = target.x - me.x;
      dy = target.y - me.y;
    }
    const dist = Math.hypot(dx, dy), move = SPEED * dt;
    me.moving = false;
    if (dist) {
      const k = target ? Math.min(1, move / dist) : move / dist;
      const x = clamp(me.x + dx * k, EDGE, W - EDGE), y = clamp(me.y + dy * k, PATH.top, PATH.bottom);
      me.moving = Math.hypot(x - me.x, y - me.y) > 0.01;
      if (Math.abs(dx) > 1) me.face = Math.sign(dx);
      me.x = x;
      me.y = y;
    }
    if (target && dist <= move) {
      const d = target.door;
      target = null;
      if (d) enter(d);
    }
    me.stride = me.moving ? me.stride + dt * 9 : 0;
  }

  function draw(dt) {
    const want = clamp(me.x - viewW / 2, 0, W - viewW);
    cam = cam == null || calm.matches ? want : cam + (want - cam) * (1 - Math.exp(-dt * 7));
    world.style.transform = `scale(${scale}) translate3d(${-cam}px,0,0)`;
    sky.style.transform = `scale(${scale}) translate3d(${-cam * 0.2}px,0,0)`;

    const s = me.moving && !calm.matches ? Math.sin(me.stride) : 0;
    const c = me.moving && !calm.matches ? Math.cos(me.stride) : 0;
    doll.style.transform = `translate3d(${me.x - 73}px,${me.y - 239}px,0)`;
    doll.style.zIndex = me.y > 514 ? 6 : 4; // in front of or behind the lamps
    flip.style.transform = `scaleX(${-me.face})`; // the art looks left
    legL.style.transform = `translateY(${-Math.max(0, c) * 7}px) rotate(${s * 6}deg)`;
    legR.style.transform = `translateY(${-Math.max(0, -c) * 7}px) rotate(${-s * 6}deg)`;
    top.style.transform = `translateY(${-Math.abs(c) * 3}px) rotate(${s * 1.2}deg)`;

    const was = near;
    near = null;
    for (const d of doors) {
      const gap = Math.abs(d.x - me.x);
      if (gap < REACH && (!near || gap < Math.abs(near.x - me.x))) near = d;
    }
    if (near !== was) {
      doors.forEach((d) => d.a.classList.toggle("near", d === near));
      prompt.classList.toggle("show", !!near);
      if (near) {
        prompt.textContent = "Go in";
        prompt.style.left = near.x + "px";
      }
    }
  }

  const touch = matchMedia("(pointer: coarse)").matches;
  hint.textContent = touch ? "Tap or hold to walk. Tap a building to go in." : "Walk with the arrow keys, or click. Enter goes in.";

  /* ---------- going in and out ---------- */
  function enter(d) { location.hash = "#/" + d.b.slug; }
  function leave() { location.hash = "#/"; }

  function fillRoom(b) {
    room.textContent = "";
    room.style.setProperty("--wall", b.wall);
    el("div", "wallpaper", room);
    el("div", "duw-molding-band", room);
    el("div", "duw-checker-floor floor", room);

    const out = el("a", "way-out", room);
    out.href = "#/";
    out.setAttribute("aria-label", "Back to the street");
    out.innerHTML = '<span class="plate">Sortie</span><span class="leaf"></span>';

    const her = el("img", "her", room);
    her.src = `../../assets/doll/${P.look}-full.png`;
    her.alt = "";

    const panel = el("div", "duw-frame panel", room);
    const h = el("h2", "duw-title", panel, b.title);
    h.id = "room-title";
    h.tabIndex = -1;
    const body = el("div", b.image ? "body with-shot" : "body", panel);
    if (b.image) {
      const i = el("img", "shot", body);
      i.src = b.image;
      i.alt = b.imageAlt || b.title;
    }
    const words = el("div", "words", body);
    if (b.about) [].concat(b.about).forEach((t) => el("p", "", words, t));
    else el("p", "duw-note", words, "This one is still being set up. Come back soon!");
    const row = el("div", "duw-row", panel);
    (b.links || []).forEach((l) => {
      const a = el("a", "duw-pill rose", row, l.text);
      a.href = l.url;
    });
    const back = el("a", "duw-pill mint", row, "Back to the street");
    back.href = "#/";
    return h;
  }

  let wipe = null;
  function iris(d, opening) {
    if (wipe) wipe.cancel();
    if (calm.matches || !room.animate) return Promise.resolve();
    const x = (d.x - cam) * scale, y = 390 * scale;
    const small = `circle(0px at ${x}px ${y}px)`, big = `circle(${Math.hypot(innerWidth, innerHeight)}px at ${x}px ${y}px)`;
    const mine = (wipe = room.animate({ clipPath: opening ? [small, big] : [big, small] }, { duration: 650, easing: "ease-in-out" }));
    return mine.finished.catch(() => {});
  }

  function route(first) {
    const slug = decodeURIComponent(location.hash.replace(/^#\/?/, ""));
    const d = doors.find((x) => x.b.slug === slug) || null;
    if (d === open) return;
    const from = open;
    open = d;
    keys.clear();
    target = hold = null;
    if (d) {
      me.x = d.x;
      me.y = DOOR_Y;
      if (first === true) draw(0);
      const h = fillRoom(d.b);
      room.hidden = false;
      street.inert = true;
      document.title = d.b.title + " · " + P.title;
      h.focus({ preventScroll: true });
      if (first !== true) iris(d, true);
    } else {
      document.title = P.title;
      street.inert = false;
      iris(from, false).then(() => { if (!open) room.hidden = true; });
    }
  }
  addEventListener("hashchange", route);
  addEventListener("resize", resize);

  /* ---------- go ---------- */
  resize();
  document.fonts.ready.then(resize);
  draw(0);
  route(true);
  let last = performance.now();
  requestAnimationFrame(function frame(now) {
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    if (!open) { step(dt); draw(dt); }
    requestAnimationFrame(frame);
  });
})();
