/* مشغّل حركة واقعي شبه الفيديو — صور RepDB المرخصة (بداية/ذروة) بانتقال سينمائي متعدد الإطارات.
   Exercise data by RepDB (repdb.co) — free tier with attribution (see About). */
(function () {
  "use strict";
  var players = [];
  function ease(t) { return t < .5 ? 4*t*t*t : 1 - Math.pow(-2*t + 2, 3) / 2; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  // موضع الحركة داخل العدّة: 0 بداية، 1 ذروة، ثم رجوع — بإيقاع التمرين
  function poseAt(frac) {
    // frac 0..1 دورة كاملة: طلوع 0-.42، ثبات .42-.58، نزول .58-1
    if (frac < 0.42) return ease(frac / 0.42);
    if (frac < 0.58) return 1;
    return 1 - ease((frac - 0.58) / 0.42);
  }
  function phaseLabel(frac) {
    if (frac < 0.42) return "ابذل المجهود… اطلع بالحركة";
    if (frac < 0.58) return "ثبّت واعصر العضلة";
    return "انزل ببطء وتحكّم";
  }
  function Player(el, ex, opts) {
    this.el = el; this.ex = ex;
    this.playing = opts.playing !== false;
    this.speed = opts.speed || 1;
    this.progress = opts.progress || 0;
    this.onProgress = opts.onProgress || function () {};
    var tempo = String(ex.tempo || "3-1-1").split("-").map(Number);
    this.cycle = Math.max(2.4, (tempo[0]||3) + (tempo[1]||1) + (tempo[2]||1));
    this.canvas = document.createElement("canvas");
    this.canvas.className = "ex-video-canvas";
    el.appendChild(this.canvas);
    this.caption = document.createElement("div");
    this.caption.className = "ex-video-caption";
    el.appendChild(this.caption);
    this.ctx = this.canvas.getContext("2d");
    this.imgs = [];
    var base = "images/exercises/" + ex.id;
    var single = (ex.id === "plank" || ex.id === "farmer-carry");
    var srcs = single ? [base + "-main.webp"] : [base + "-start.webp", base + "-peak.webp"];
    var self = this;
    srcs.forEach(function (src) {
      var img = new Image();
      img.onload = function () { self.draw(); };
      img.src = src;
      self.imgs.push(img);
    });
    this.last = performance.now();
    this.raf = requestAnimationFrame(function (t) { self.tick(t); });
  }
  Player.prototype.resize = function () {
    var w = this.el.clientWidth || 420;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    if (this.canvas.width !== Math.round(w * dpr)) {
      this.canvas.width = Math.round(w * dpr);
      this.canvas.height = Math.round(w * 0.92 * dpr);
    }
  };
  Player.prototype.drawImg = function (img, pose, alpha, extraScale, dx, dy) {
    if (!img || !img.complete || !img.naturalWidth) return;
    var c = this.ctx, W = this.canvas.width, H = this.canvas.height;
    var scale = Math.min(W / img.naturalWidth, H / img.naturalHeight) * (1.02 + 0.05 * pose) * (extraScale || 1);
    var w = img.naturalWidth * scale, h = img.naturalHeight * scale;
    c.save();
    c.globalAlpha = alpha;
    c.drawImage(img, (W - w) / 2 + (dx || 0) * W, (H - h) / 2 + (dy || 0) * H - pose * H * 0.012, w, h);
    c.restore();
  };
  Player.prototype.draw = function () {
    this.resize();
    var c = this.ctx, W = this.canvas.width, H = this.canvas.height;
    var frac = ((this.progress % 1) + 1) % 1;
    var pose = poseAt(frac);
    // خلفية سينمائية
    var g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#ffffff"); g.addColorStop(0.65, "#e8f0f7"); g.addColorStop(1, "#cfdde9");
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    // ظل أرضي يتحرك مع الحركة
    c.save();
    c.fillStyle = "rgba(16,21,28," + (0.16 - pose * 0.05) + ")";
    c.beginPath();
    c.ellipse(W/2, H*0.93, W*(0.30 - pose*0.03), H*0.028, 0, 0, Math.PI*2);
    c.fill(); c.restore();
    var start = this.imgs[0], peak = this.imgs[1] || this.imgs[0];
    // إطارات وسيطة شبحية (motion trail) عشان الحركة تبان مستمرة مش صورتين
    for (var i = 3; i >= 1; i--) {
      var ghostPose = poseAt(((frac - i * 0.035) % 1 + 1) % 1);
      this.drawImg(start, ghostPose, 0.10 * (1 - ghostPose), 1, 0, 0);
      this.drawImg(peak, ghostPose, 0.10 * ghostPose, 1, 0, 0);
    }
    // الإطار الرئيسي: مزج ناعم + زوم وبان خفيف
    var pan = (pose - 0.5) * 0.012;
    this.drawImg(start, pose, 1 - pose, 1, -pan, 0);
    this.drawImg(peak, pose, pose, 1, pan, 0);
    // توهج ذروة خفيف
    if (pose > 0.85) {
      c.save();
      c.globalAlpha = (pose - 0.85) * 0.9;
      var rg = c.createRadialGradient(W/2, H*0.45, W*0.1, W/2, H*0.45, W*0.55);
      rg.addColorStop(0, "rgba(255,215,130,0.35)"); rg.addColorStop(1, "rgba(255,215,130,0)");
      c.fillStyle = rg; c.fillRect(0, 0, W, H);
      c.restore();
    }
    // شريط تقدم العدّة
    c.fillStyle = "rgba(16,21,28,.15)"; c.fillRect(0, H - 6, W, 6);
    c.fillStyle = "#10151c"; c.fillRect(0, H - 6, W * frac, 6);
    var label = phaseLabel(frac);
    if (this.caption.textContent !== label) this.caption.textContent = label;
  };
  Player.prototype.tick = function (now) {
    var dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    if (this.playing && document.visibilityState === "visible") {
      this.progress = (this.progress + dt * this.speed / this.cycle) % 1;
      this.onProgress(this.progress);
    }
    this.draw();
    var self = this;
    this.raf = requestAnimationFrame(function (t) { self.tick(t); });
  };
  Player.prototype.destroy = function () { cancelAnimationFrame(this.raf); };
  window.ExVideo = {
    mount: function (el, ex, opts) { players.push(new Player(el, ex, opts || {})); },
    destroyAll: function () { players.forEach(function (p) { p.destroy(); }); players = []; },
    setAll: function (playing, speed) { players.forEach(function (p) { p.playing = playing; p.speed = speed; }); },
    setProgressAll: function (frac) { players.forEach(function (p) { p.progress = frac; p.draw(); }); },
    stepAll: function (step) {
      var frac = 0;
      players.forEach(function (p) { p.playing = false; p.progress = ((p.progress + step) % 1 + 1) % 1; frac = p.progress; p.draw(); });
      return frac;
    }
  };
})();
