/* أنيميشن تمرين ثلاثي الأبعاد بحركة طبيعية مستمرة — جسم مفصلي من بنائنا
   باستخدام Three.js (MIT). كل تمرين له وضعا بداية وذروة وانتقال ناعم بينهما
   بإيقاع التمرين نفسه، مع معدات (بار/دمبل/كابل/كرسي) وتوهج العضلة المستهدفة. */
(function () {
  "use strict";
  if (!window.THREE) return;
  var D = Math.PI / 180;
  function P(o) { return Object.assign({ rootY: 0, rootX: 0, rootZ: 0, lie: 0, torso: 0, head: 0,
    shX: 0, shZ: 8, el: 8, shX2: null, shZ2: null, el2: null,
    hip: 0, knee: 4, hip2: null, knee2: null, ankle: 0, shrug: 0 }, o || {}); }
  /* أوضاع الحركة: [بداية, ذروة] لكل نمط، مع تخصيص لتمارين بعينها */
  var POSES = {
    pushStand: [P({ shX: 78, el: 95 }), P({ shX: 88, el: 6 })],
    pushLie: [P({ lie: 1, shX: 62, el: 105, hip: 18, knee: 70 }), P({ lie: 1, shX: 92, el: 8, hip: 18, knee: 70 })],
    pushUp: [P({ lie: 2, shX: 84, el: 100 }), P({ lie: 2, shX: 88, el: 6 })],
    dips: [P({ rootY: .34, shX: -6, el: 105, hip: 22, knee: 55, torso: 14 }), P({ rootY: .62, shX: -12, el: 10, hip: 14, knee: 40, torso: 10 })],
    pullDown: [P({ torso: -6, shX: 168, shZ: 26, el: 12 }), P({ torso: -10, shX: 62, shZ: 34, el: 118 })],
    pullUp: [P({ rootY: .55, shX: 172, shZ: 22, el: 8, hip: 8, knee: 30 }), P({ rootY: .95, shX: 58, shZ: 40, el: 128, hip: 8, knee: 30 })],
    rowBent: [P({ torso: 52, hip: 42, knee: 24, shX: 38, el: 10 }), P({ torso: 52, hip: 42, knee: 24, shX: -24, el: 112 })],
    rowSeat: [P({ rootY: -.42, hip: 88, knee: 82, torso: 6, shX: 74, el: 8 }), P({ rootY: -.42, hip: 88, knee: 82, torso: -4, shX: -16, el: 116 })],
    rowOne: [P({ torso: 48, hip: 40, knee: 22, shX: 34, el: 8, shX2: 30, el2: 70 }), P({ torso: 48, hip: 40, knee: 22, shX: -30, el: 118, shX2: 30, el2: 70 })],
    hinge: [P({ torso: 58, hip: 52, knee: 26, shX: 30, el: 4 }), P({ torso: 2, hip: 4, knee: 6, shX: -2, el: 4 })],
    squat: [P({ rootY: -.52, torso: 30, hip: 96, knee: 108, ankle: 18, shX: 24, el: 84 }), P({ torso: 2, hip: 4, knee: 6, shX: 14, el: 78 })],
    legPress: [P({ lie: 3, hip: 104, knee: 116, shX: 20, el: 40 }), P({ lie: 3, hip: 34, knee: 22, shX: 20, el: 40 })],
    lunge: [P({ rootY: -.4, hip: 82, knee: 92, hip2: -34, knee2: 88, torso: 6, shX: -4, el: 6 }), P({ hip: 26, knee: 18, hip2: -16, knee2: 14, torso: 3, shX: -4, el: 6 })],
    legCurl: [P({ lie: 4, hip: 6, knee: 8, shX: 60, el: 90 }), P({ lie: 4, hip: 6, knee: 118, shX: 60, el: 90 })],
    calf: [P({ rootY: -.03, ankle: -8, shX: 30, el: 30 }), P({ rootY: .1, ankle: 34, shX: 30, el: 30 })],
    overhead: [P({ shX: 66, shZ: 20, el: 108 }), P({ shX: 172, shZ: 10, el: 6 })],
    lateral: [P({ shZ: 8, el: 14 }), P({ shZ: 84, el: 18 })],
    flyStand: [P({ shX: 78, shZ: 62, el: 26 }), P({ shX: 86, shZ: 6, el: 22 })],
    flyBent: [P({ torso: 52, hip: 42, knee: 24, shZ: 8, el: 16 }), P({ torso: 52, hip: 42, knee: 24, shZ: 82, el: 20 })],
    curl: [P({ shX: 4, el: 8 }), P({ shX: 16, el: 138 })],
    pushdown: [P({ shX: 18, el: 104 }), P({ shX: 10, el: 6 })],
    overheadExt: [P({ shX: 158, shZ: 14, el: 122 }), P({ shX: 170, shZ: 10, el: 8 })],
    shrug: [P({ shrug: 0, shX: -2, el: 4 }), P({ shrug: 1, shX: -2, el: 4 })],
    upright: [P({ shX: 8, shZ: 10, el: 10 }), P({ shX: 34, shZ: 58, el: 122 })],
    facePull: [P({ shX: 82, shZ: 16, el: 8 }), P({ shX: 58, shZ: 72, el: 128 })],
    crunch: [P({ lie: 5, torso: 4, hip: 62, knee: 84, shX: 40, el: 96 }), P({ lie: 5, torso: 38, hip: 62, knee: 84, shX: 52, el: 96 })],
    legRaise: [P({ rootY: .5, shX: 174, shZ: 12, el: 6, hip: 4, knee: 6 }), P({ rootY: .5, shX: 174, shZ: 12, el: 6, hip: 88, knee: 14 })],
    cableCrunch: [P({ rootY: -.3, hip: 70, knee: 96, torso: 8, shX: 96, el: 118 }), P({ rootY: -.34, hip: 70, knee: 96, torso: 52, shX: 84, el: 118 })],
    plank: [P({ lie: 6, shX: 64, el: 92 }), P({ lie: 6, shX: 64, el: 92, torso: 2 })],
    farmer: [P({ hip: 24, knee: 12, hip2: -20, knee2: 26, shX: -4, el: 6 }), P({ hip: -20, knee: 26, hip2: 24, knee2: 12, shX: -4, el: 6 })]
  };
  var BY_ID = { "bench-press": "pushLie", "incline-db": "pushLie", "chest-fly": "flyStand",
    "push-up": "pushUp", "machine-press": "pushStand", "dips": "dips", "deadlift": "hinge",
    "lat-pulldown": "pullDown", "barbell-row": "rowBent", "seated-row": "rowSeat",
    "pull-up": "pullUp", "db-row": "rowOne", "squat": "squat", "leg-press": "legPress",
    "romanian": "hinge", "lunge": "lunge", "leg-curl": "legCurl", "calf-raise": "calf",
    "ohp": "overhead", "db-shoulder": "overhead", "lateral-raise": "lateral",
    "rear-delt": "flyBent", "face-pull": "facePull", "barbell-curl": "curl", "db-curl": "curl",
    "hammer-curl": "curl", "triceps-pushdown": "pushdown", "overhead-ext": "overheadExt",
    "close-grip": "pushLie", "shrug": "shrug", "upright-row": "upright",
    "farmer-carry": "farmer", "crunch": "crunch", "leg-raise": "legRaise",
    "cable-crunch": "cableCrunch", "plank": "plank" };
  var MUSCLE_COLOR = { chest: 0xff5a4e, back: 0x4e9bff, legs: 0xffb020, shoulders: 0xb06bff,
    arms: 0x2fd67a, traps: 0xff7ac2, abs: 0x22c8d8 };

  function mat(c, r) { return new THREE.MeshStandardMaterial({ color: c, roughness: r == null ? .55 : r, metalness: .12 }); }
  function capsule(r, len, m) {
    var g = new THREE.Group();
    var cyl = new THREE.Mesh(new THREE.CylinderGeometry(r, r * .86, len, 14), m);
    cyl.position.y = -len / 2; cyl.castShadow = true; g.add(cyl);
    var s1 = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 12), m); s1.castShadow = true; g.add(s1);
    var s2 = new THREE.Mesh(new THREE.SphereGeometry(r * .86, 14, 12), m);
    s2.position.y = -len; g.add(s2);
    return g;
  }
  function buildFigure(muscle) {
    var skin = mat(0xd9a077, .6), shirt = mat(0x22262e, .7), pants = mat(0x30363f, .75),
      glow = new THREE.MeshStandardMaterial({ color: MUSCLE_COLOR[muscle] || 0xff5a4e,
        roughness: .4, emissive: MUSCLE_COLOR[muscle] || 0xff5a4e, emissiveIntensity: .55 });
    var root = new THREE.Group(), hips = new THREE.Group(); hips.position.y = .98; root.add(hips);
    var pelvis = new THREE.Mesh(new THREE.SphereGeometry(.17, 18, 14), pants);
    pelvis.scale.set(1.15, .78, .9); pelvis.castShadow = true; hips.add(pelvis);
    var torsoG = new THREE.Group(); torsoG.position.y = .06; hips.add(torsoG);
    var chest = new THREE.Mesh(new THREE.CylinderGeometry(.185, .145, .52, 18), shirt);
    chest.position.y = .28; chest.scale.z = .78; chest.castShadow = true; torsoG.add(chest);
    var pec = new THREE.Mesh(new THREE.SphereGeometry(.16, 18, 14),
      muscle === "chest" || muscle === "back" ? glow : shirt);
    pec.position.set(0, .4, muscle === "back" ? -.07 : .07); pec.scale.set(1.25, .8, .62); torsoG.add(pec);
    if (muscle === "abs") { var ab = new THREE.Mesh(new THREE.BoxGeometry(.2, .3, .05), glow);
      ab.position.set(0, .18, .13); torsoG.add(ab); }
    var headG = new THREE.Group(); headG.position.y = .58; torsoG.add(headG);
    var neck = new THREE.Mesh(new THREE.CylinderGeometry(.05, .06, .1, 10), skin);
    neck.position.y = .02; headG.add(neck);
    var head = new THREE.Mesh(new THREE.SphereGeometry(.115, 20, 16), skin);
    head.position.y = .17; head.scale.y = 1.14; head.castShadow = true; headG.add(head);
    var cap = new THREE.Mesh(new THREE.SphereGeometry(.12, 20, 12, 0, Math.PI * 2, 0, 1.25), mat(0x14171c, .8));
    cap.position.y = .185; headG.add(cap);
    function arm(side) {
      var sh = new THREE.Group(); sh.position.set(.21 * side, .47, 0); torsoG.add(sh);
      var delt = new THREE.Mesh(new THREE.SphereGeometry(.085, 14, 12),
        muscle === "shoulders" || muscle === "traps" ? glow : shirt); sh.add(delt);
      sh.add(capsule(.062, .27, muscle === "arms" ? glow : skin));
      var el = new THREE.Group(); el.position.y = -.29; sh.add(el);
      el.add(capsule(.05, .25, skin));
      var hand = new THREE.Group(); hand.position.y = -.28; el.add(hand);
      var fist = new THREE.Mesh(new THREE.SphereGeometry(.055, 12, 10), skin); hand.add(fist);
      return { sh: sh, el: el, hand: hand };
    }
    function leg(side) {
      var hip = new THREE.Group(); hip.position.set(.1 * side, -.04, 0); hips.add(hip);
      hip.add(capsule(.085, .4, muscle === "legs" ? glow : pants));
      var knee = new THREE.Group(); knee.position.y = -.43; hip.add(knee);
      knee.add(capsule(.062, .38, muscle === "legs" ? glow : skin));
      var foot = new THREE.Mesh(new THREE.BoxGeometry(.09, .05, .24), mat(0xf2f4f6, .5));
      foot.position.set(0, -.43, .05); foot.castShadow = true; knee.add(foot);
      return { hip: hip, knee: knee };
    }
    return { root: root, hips: hips, torsoG: torsoG, headG: headG,
      armL: arm(1), armR: arm(-1), legL: leg(1), legR: leg(-1), glow: glow };
  }
  function dumbbell() {
    var g = new THREE.Group(), m = mat(0x1c1f24, .35);
    var bar = new THREE.Mesh(new THREE.CylinderGeometry(.018, .018, .2, 10), mat(0xb9c2cc, .3));
    bar.rotation.z = Math.PI / 2; g.add(bar);
    [-.085, .085].forEach(function (x) {
      var plate = new THREE.Mesh(new THREE.CylinderGeometry(.075, .075, .035, 18), m);
      plate.rotation.z = Math.PI / 2; plate.position.x = x; plate.castShadow = true; g.add(plate);
    });
    return g;
  }
  function barbell() {
    var g = new THREE.Group();
    var bar = new THREE.Mesh(new THREE.CylinderGeometry(.02, .02, 1.7, 10), mat(0xb9c2cc, .3));
    bar.rotation.z = Math.PI / 2; g.add(bar);
    [-.72, -.63, .63, .72].forEach(function (x, i) {
      var plate = new THREE.Mesh(new THREE.CylinderGeometry(i % 2 ? .17 : .21, i % 2 ? .17 : .21, .045, 24), mat(0x1c1f24, .35));
      plate.rotation.z = Math.PI / 2; plate.position.x = x; plate.castShadow = true; g.add(plate);
    });
    return g;
  }
  function bench() {
    var g = new THREE.Group(), m = mat(0x2a2f37, .7);
    var pad = new THREE.Mesh(new THREE.BoxGeometry(.34, .08, 1.25), m);
    pad.position.y = .46; pad.castShadow = true; pad.receiveShadow = true; g.add(pad);
    [[-.13, -.5], [.13, -.5], [-.13, .5], [.13, .5]].forEach(function (p) {
      var l = new THREE.Mesh(new THREE.BoxGeometry(.05, .44, .05), m);
      l.position.set(p[0], .22, p[1]); g.add(l);
    });
    return g;
  }
  function applyPose(f, p) {
    var lieRot = [0, -88, -82, -38, -88, -90, -76][p.lie] || 0;
    f.root.rotation.x = lieRot * D;
    f.root.position.y = (p.lie === 1 || p.lie === 4 || p.lie === 5 ? .52 : p.lie === 2 || p.lie === 6 ? .16 : p.lie === 3 ? .34 : 0) + p.rootY;
    f.root.position.z = p.lie === 1 || p.lie === 5 ? -.1 : 0;
    f.torsoG.rotation.x = p.torso * D;
    f.headG.rotation.x = (-p.torso * .55 + p.head) * D;
    f.torsoG.position.y = .06 + p.shrug * .035;
    function setArm(a, shX, shZ, el, side) {
      a.sh.rotation.set(-shX * D, 0, side * shZ * D);
      a.el.rotation.x = -el * D;
    }
    setArm(f.armL, p.shX, p.shZ, p.el, 1);
    setArm(f.armR, p.shX2 == null ? p.shX : p.shX2, p.shZ2 == null ? p.shZ : p.shZ2,
      p.el2 == null ? p.el : p.el2, -1);
    f.legL.hip.rotation.x = -p.hip * D; f.legL.knee.rotation.x = p.knee * D;
    f.legR.hip.rotation.x = -(p.hip2 == null ? p.hip : p.hip2) * D;
    f.legR.knee.rotation.x = (p.knee2 == null ? p.knee : p.knee2) * D;
  }
  function lerpPose(a, b, t) {
    var o = {};
    for (var k in a) {
      var av = a[k], bv = b[k];
      if (av == null) av = a[k.replace("2", "")];
      if (bv == null) bv = b[k.replace("2", "")];
      o[k] = av + (bv - av) * t;
    }
    o.lie = a.lie;
    return o;
  }
  function smooth(t) { return t * t * (3 - 2 * t); }
  /* إيقاع طبيعي: نزول بطيء، ثبات قصير، طلوع، ثبات — من tempo التمرين */
  function cycleParts(tempo) {
    var parts = String(tempo || "2-1-1").split("-").map(Number);
    if (parts.some(isNaN) || parts.length < 3) parts = [2, 1, 1];
    return { down: parts[0], hold: Math.min(parts[1], 1.2), up: parts[2] };
  }
  function cycleDuration(tempo) {
    var c = cycleParts(tempo);
    return c.down + c.hold + c.up + .45;
  }
  function phaseT(time, tempo) {
    var c = cycleParts(tempo), down = c.down, hold = c.hold, up = c.up, total = cycleDuration(tempo);
    var t = ((time % total) + total) % total;
    if (t < down) return smooth(t / down);
    t -= down; if (t < hold) return 1;
    t -= hold; if (t < up) return 1 - smooth(t / up);
    return 0;
  }
  var controllers = [];
  function mount(el, ex, opts) {
    opts = opts || {};
    var w = el.clientWidth || 340, h = Math.round(w * .92);
    var renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h); renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    el.appendChild(renderer.domElement);
    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(38, w / h, .1, 50);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x8fa3b8, .95));
    var sun = new THREE.DirectionalLight(0xffffff, 1.35);
    sun.position.set(2.4, 4.2, 3); sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024); scene.add(sun);
    var rim = new THREE.DirectionalLight(0xcfe4ff, .5); rim.position.set(-3, 2, -2.5); scene.add(rim);
    var ground = new THREE.Mesh(new THREE.CircleGeometry(1.35, 40),
      new THREE.ShadowMaterial({ opacity: .22 }));
    ground.rotation.x = -Math.PI / 2; ground.position.y = .001; ground.receiveShadow = true; scene.add(ground);
    var disc = new THREE.Mesh(new THREE.CircleGeometry(1.02, 40), mat(0xe8edf2, .9));
    disc.rotation.x = -Math.PI / 2; disc.receiveShadow = true; scene.add(disc);
    var ring = new THREE.Mesh(new THREE.RingGeometry(1.0, 1.05, 48),
      new THREE.MeshBasicMaterial({ color: MUSCLE_COLOR[ex.muscle] || 0xff5a4e, side: THREE.DoubleSide }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = .004; scene.add(ring);
    var fig = buildFigure(ex.muscle); scene.add(fig.root);
    var poses = POSES[BY_ID[ex.id]] || POSES.curl;
    if (poses[0].lie === 1 || poses[0].lie === 5) { var b = bench(); b.position.z = -.05; scene.add(b); }
    if (ex.id === "pull-up" || ex.id === "leg-raise" || ex.id === "lat-pulldown") {
      var barTop = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, 1.5, 10), mat(0x39414c, .4));
      barTop.rotation.z = Math.PI / 2; barTop.position.y = 2.62; scene.add(barTop);
    }
    var bar = null, cable = null;
    if (ex.equip === "barbell") { bar = barbell(); scene.add(bar); }
    if (ex.equip === "dumbbell") { fig.armL.hand.add(dumbbell()); fig.armR.hand.add(dumbbell()); }
    if (ex.equip === "cable") {
      var geo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
      cable = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: 0x39414c }));
      scene.add(cable);
    }
    var playing = opts.playing !== false, speed = opts.speed || 1,
      cycle = cycleDuration(ex.tempo),
      time = (opts.progress != null ? opts.progress : Math.random()) * cycle,
      last = performance.now(), alive = true, visible = true;
    /* تدوير الشكل بالسحب (ماوس أو لمس) */
    var yaw = null, pitch = 1.42, dragging = false, lastX = 0, lastY = 0;
    var canvas = renderer.domElement;
    canvas.style.touchAction = "none";
    canvas.style.cursor = "grab";
    canvas.setAttribute("aria-label", "اسحب لتدوير الشكل ثلاثي الأبعاد");
    function onDown(e) {
      dragging = true; lastX = e.clientX; lastY = e.clientY;
      if (yaw == null) yaw = .62;
      canvas.style.cursor = "grabbing";
      if (canvas.setPointerCapture) { try { canvas.setPointerCapture(e.pointerId); } catch (err) {} }
    }
    function onMove(e) {
      if (!dragging) return;
      yaw -= (e.clientX - lastX) * .012;
      pitch = Math.max(.45, Math.min(2.5, pitch + (e.clientY - lastY) * .008));
      lastX = e.clientX; lastY = e.clientY;
    }
    function onUp() { dragging = false; canvas.style.cursor = "grab"; }
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);
    var io = ("IntersectionObserver" in window) ? new IntersectionObserver(function (es) {
      visible = es[0].isIntersecting;
    }) : null;
    if (io) io.observe(el);
    var v1 = new THREE.Vector3(), v2 = new THREE.Vector3();
    function frame(now) {
      if (!alive) return;
      requestAnimationFrame(frame);
      var dt = Math.min((now - last) / 1000, .05); last = now;
      if (!visible) return;
      if (playing) time += dt * speed;
      var t = phaseT(time, ex.tempo);
      applyPose(fig, lerpPose(poses[0], poses[1], t));
      fig.glow.emissiveIntensity = .35 + t * .75;
      var ang = yaw != null ? yaw : .62 + Math.sin(now / 5200) * .16;
      camera.position.set(Math.sin(ang) * 3.35, pitch, Math.cos(ang) * 3.35);
      if (opts.onProgress) opts.onProgress(((time % cycle) + cycle) % cycle / cycle, playing);
      camera.lookAt(0, poses[0].lie ? .55 : .92, 0);
      if (bar) {
        fig.armL.hand.getWorldPosition(v1); fig.armR.hand.getWorldPosition(v2);
        bar.position.copy(v1).add(v2).multiplyScalar(.5);
      }
      if (cable) {
        fig.armL.hand.getWorldPosition(v1);
        var anchor = ex.id === "lat-pulldown" || ex.id === "cable-crunch" || ex.id === "face-pull"
          ? new THREE.Vector3(0, 2.55, .55) : new THREE.Vector3(0, .25, .85);
        cable.geometry.setFromPoints([anchor, v1]);
      }
      renderer.render(scene, camera);
    }
    requestAnimationFrame(frame);
    var ctl = { el: el,
      setPlaying: function (p) { playing = p; },
      isPlaying: function () { return playing; },
      setSpeed: function (s) { speed = s; },
      getProgress: function () { return (((time % cycle) + cycle) % cycle) / cycle; },
      /* الوقوف عند أي نقطة في الحركة (0..1 من الدورة) */
      setProgress: function (frac) {
        frac = Math.max(0, Math.min(.9999, Number(frac) || 0));
        time = frac * cycle;
      },
      /* خطوة للأمام/الخلف بنسبة من الدورة، مع إيقاف مؤقت */
      step: function (deltaFrac) {
        playing = false;
        var frac = (ctl.getProgress() + (Number(deltaFrac) || 0)) % 1;
        if (frac < 0) frac += 1;
        time = frac * cycle;
        return frac;
      },
      resetView: function () { yaw = null; pitch = 1.42; },
      destroy: function () { alive = false; if (io) io.disconnect();
        canvas.removeEventListener("pointerdown", onDown);
        canvas.removeEventListener("pointermove", onMove);
        canvas.removeEventListener("pointerup", onUp);
        canvas.removeEventListener("pointercancel", onUp);
        renderer.dispose(); if (renderer.domElement.parentNode) renderer.domElement.remove(); } };
    controllers.push(ctl);
    return ctl;
  }
  function destroyAll() { controllers.forEach(function (c) { c.destroy(); }); controllers = []; }
  window.ExAnim3D = { mount: mount, destroyAll: destroyAll,
    controllers: function () { return controllers.slice(); },
    setAll: function (playing, speed) { controllers.forEach(function (c) {
      c.setPlaying(playing); c.setSpeed(speed); }); },
    setProgressAll: function (frac) { controllers.forEach(function (c) { c.setProgress(frac); }); },
    stepAll: function (deltaFrac) {
      var frac = 0;
      controllers.forEach(function (c) { frac = c.step(deltaFrac); });
      return frac;
    } };
})();
