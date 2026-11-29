/* ==========================================================================
   macruk — procedural product renderer (v2)
   ========================================================================== */

(function () {
  "use strict";

  var Q = new URLSearchParams(location.search);
  var PID = Q.get("p") || "halo-lamp";
  var VIEW = Q.get("view") || "hero";
  var W = parseInt(Q.get("w") || "1200", 10);
  var H = parseInt(Q.get("h") || "1500", 10);

  var PAL = {
    bone: 0xe3d9c8,
    sand: 0xcdbda4,
    clay: 0xb8512c,
    ink: 0x211e1a,
    sage: 0x63745b,
    metal: 0xbdb7ae
  };

  /* ------------------------------------------------------------- renderer */

  var stage = document.getElementById("stage");
  stage.style.width = W + "px";
  stage.style.height = H + "px";

  var renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
  renderer.setSize(W, H, false);
  renderer.setPixelRatio(1);
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.88;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  stage.insertBefore(renderer.domElement, stage.firstChild);

  var scene = new THREE.Scene();
  scene.background = gradientTexture();
  scene.environment = studioEnvironment();

  var camera = new THREE.PerspectiveCamera(26, W / H, 0.1, 100);

  /* -------------------------------------------------------------- helpers */

  function gradientTexture() {
    var c = document.createElement("canvas");
    c.width = 8; c.height = 512;
    var ctx = c.getContext("2d");
    var g = ctx.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, "#f1e9da");
    g.addColorStop(0.5, "#e5dbc9");
    g.addColorStop(1, "#c8b9a1");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 8, 512);
    var t = new THREE.CanvasTexture(c);
    t.encoding = THREE.sRGBEncoding;
    return t;
  }

  function studioEnvironment() {
    var pmrem = new THREE.PMREMGenerator(renderer);
    var env = new THREE.Scene();
    env.add(new THREE.Mesh(
      new THREE.BoxGeometry(14, 14, 14),
      new THREE.MeshBasicMaterial({ color: 0x5f5a51, side: THREE.BackSide })
    ));

    function panel(w, h, pos, intensity, color) {
      var m = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        new THREE.MeshBasicMaterial({ color: color || 0xffffff })
      );
      m.material.color.multiplyScalar(intensity);
      m.position.set(pos[0], pos[1], pos[2]);
      m.lookAt(0, 0, 0);
      env.add(m);
    }

    panel(6, 6, [-5, 5.0, 3.0], 3.0);
    panel(4, 4, [5.2, 2.0, 2.2], 0.9);
    panel(8, 3.5, [0, 6.0, -4.5], 1.1);
    panel(9, 9, [0, -5.5, 0], 0.30, 0xf0ddc0);

    var tex = pmrem.fromScene(env, 0.06).texture;
    pmrem.dispose();
    return tex;
  }

  function noiseTexture() {
    var size = 256;
    var c = document.createElement("canvas");
    c.width = c.height = size;
    var ctx = c.getContext("2d");
    var img = ctx.createImageData(size, size);
    for (var i = 0; i < size * size; i++) {
      var v = 128 + (Math.random() * 2 - 1) * 46;
      img.data[i * 4] = v;
      img.data[i * 4 + 1] = v;
      img.data[i * 4 + 2] = v;
      img.data[i * 4 + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    var t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(5, 5);
    return t;
  }

  var NOISE = noiseTexture();

  function roundedRectShape(w, h, r) {
    r = Math.max(0.001, Math.min(r, Math.min(w, h) / 2 - 0.001));
    var s = new THREE.Shape();
    s.moveTo(-w / 2 + r, -h / 2);
    s.lineTo(w / 2 - r, -h / 2);
    s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
    s.lineTo(w / 2, h / 2 - r);
    s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
    s.lineTo(-w / 2 + r, h / 2);
    s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
    s.lineTo(-w / 2, -h / 2 + r);
    s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
    return s;
  }

  function roundedBoxGeo(w, h, d, r, bevel) {
    r = r === undefined ? 0.04 : r;
    bevel = bevel === undefined ? 0.012 : bevel;
    var shape = roundedRectShape(
      Math.max(0.002, w - 2 * bevel),
      Math.max(0.002, d - 2 * bevel),
      Math.max(0.002, r - bevel)
    );
    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: Math.max(0.002, h - 2 * bevel),
      bevelEnabled: true,
      bevelSize: bevel,
      bevelThickness: bevel,
      bevelSegments: 3,
      curveSegments: 12
    });
    geo.rotateX(-Math.PI / 2);
    geo.center();
    return geo;
  }

  function openBoxGeo(w, d, h, t, r) {
    var outer = roundedRectShape(w, d, r);
    var inner = roundedRectShape(w - 2 * t, d - 2 * t, Math.max(0.002, r - t));
    outer.holes.push(new THREE.Path(inner.getPoints(56)));
    var geo = new THREE.ExtrudeGeometry(outer, {
      depth: h,
      bevelEnabled: true,
      bevelSize: 0.005,
      bevelThickness: 0.005,
      bevelSegments: 2,
      curveSegments: 12
    });
    geo.rotateX(-Math.PI / 2);
    return geo;
  }

  /* ------------------------------------------------------------ materials */

  function plastic(color, rough, coat) {
    return new THREE.MeshPhysicalMaterial({
      color: color,
      roughness: rough === undefined ? 0.62 : rough,
      metalness: 0.0,
      clearcoat: coat === undefined ? 0.16 : coat,
      clearcoatRoughness: 0.6,
      envMapIntensity: 0.24,
      bumpMap: NOISE,
      bumpScale: 0.0022
    });
  }

  var MAT = {
    bone: plastic(PAL.bone, 0.54, 0.30),
    sand: plastic(PAL.sand, 0.58, 0.24),
    clay: plastic(PAL.clay, 0.58, 0.26),
    ink: plastic(PAL.ink, 0.5, 0.34),
    sage: plastic(PAL.sage, 0.78, 0.04),
    leaf: plastic(0x53644b, 0.86, 0.0),
    metal: new THREE.MeshStandardMaterial({
      color: PAL.metal, metalness: 0.94, roughness: 0.24, envMapIntensity: 1.1
    }),
    glass: new THREE.MeshPhysicalMaterial({
      color: 0x08080a, metalness: 0.2, roughness: 0.06,
      clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 0.5
    }),
    soil: plastic(0x2a231c, 0.96, 0.0)
  };

  function mesh(geo, mat, x, y, z) {
    var m = new THREE.Mesh(geo, mat);
    m.position.set(x || 0, y || 0, z || 0);
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  }

  /* -------------------------------------------------------------- builders */

  function buildLamp() {
    var g = new THREE.Group();

    // base
    g.add(mesh(new THREE.CylinderGeometry(0.285, 0.315, 0.045, 80), MAT.bone, 0, 0.0225));
    g.add(mesh(new THREE.CylinderGeometry(0.268, 0.288, 0.026, 80), MAT.sand, 0, 0.058));

    // stem
    g.add(mesh(new THREE.CylinderGeometry(0.036, 0.042, 0.50, 48), MAT.bone, 0, 0.072 + 0.25));
    g.add(mesh(new THREE.CylinderGeometry(0.052, 0.066, 0.042, 48), MAT.sand, 0, 0.566));

    // shade — truncated bell
    var prof = [
      [0.150, 0.620], [0.172, 0.552], [0.201, 0.484], [0.236, 0.414],
      [0.275, 0.344], [0.316, 0.274], [0.357, 0.204], [0.397, 0.138],
      [0.434, 0.078], [0.466, 0.030], [0.489, 0.0]
    ].map(function (p) { return new THREE.Vector2(p[0], p[1]); });

    var shadeGeo = new THREE.LatheGeometry(prof, 96);
    shadeGeo.translate(0, 0.60, 0);

    var shadeMat = MAT.bone.clone();
    shadeMat.side = THREE.DoubleSide;
    var shade = new THREE.Mesh(shadeGeo, shadeMat);
    shade.castShadow = true;
    shade.receiveShadow = true;
    g.add(shade);

    var inner = new THREE.Mesh(
      new THREE.LatheGeometry(prof.map(function (v) {
        return new THREE.Vector2(v.x * 0.982, v.y);
      }), 96),
      new THREE.MeshPhysicalMaterial({
        color: 0xfff1d6, roughness: 0.92, metalness: 0,
        emissive: 0xffc487, emissiveIntensity: 0.26,
        side: THREE.BackSide, envMapIntensity: 0.10
      })
    );
    inner.geometry.translate(0, 0.60, 0);
    g.add(inner);

    // cap + finial
    g.add(mesh(new THREE.CylinderGeometry(0.152, 0.152, 0.010, 64), MAT.sand, 0, 1.221));
    g.add(mesh(new THREE.CylinderGeometry(0.022, 0.038, 0.042, 32), MAT.sand, 0, 1.248));
    g.add(mesh(new THREE.SphereGeometry(0.027, 32, 20), MAT.bone, 0, 1.272));

    // bottom rim
    var rim = new THREE.Mesh(new THREE.TorusGeometry(0.488, 0.009, 14, 96), MAT.sand);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.601;
    rim.castShadow = true;
    g.add(rim);

    var bulb = new THREE.PointLight(0xffcf96, 0.85, 2.6, 2);
    bulb.position.set(0, 0.92, 0);
    g.add(bulb);

    g.userData.cam = { dir: [0.55, 0.20, 0.96], fov: 26 };
    g.userData.detail = { dir: [0.42, 0.32, 0.92], fov: 24, zoom: 0.58 };
    return g;
  }
  function buildOrganizer() {
    var g = new THREE.Group();
    var BW = 1.02, BD = 0.72, BH = 0.42, T = 0.045, R = 0.07;

    g.add(mesh(openBoxGeo(BW, BD, BH, T, R), MAT.bone, 0, 0, 0));
    g.add(mesh(roundedBoxGeo(BW - 2 * T + 0.006, T, BD - 2 * T + 0.006, R, 0.008), MAT.bone, 0, T / 2, 0));

    g.add(mesh(roundedBoxGeo(0.028, BH - 0.05, BD - 2 * T, 0.01, 0.005), MAT.sand, -0.15, (BH - 0.05) / 2 + 0.04, 0));
    g.add(mesh(roundedBoxGeo(BW - 2 * T, BH - 0.05, 0.028, 0.01, 0.005), MAT.sand, 0, (BH - 0.05) / 2 + 0.04, -0.09));

    function pen(x, z, h, r, mat, tilt, tiltX) {
      var p = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.04, h, 28), mat);
      p.position.set(x, h / 2 + 0.02, z);
      p.rotation.z = tilt || 0;
      p.rotation.x = tiltX || 0;
      p.castShadow = true;
      g.add(p);
      var cap = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.1, r * 1.1, h * 0.09, 28), MAT.sand);
      cap.position.set(x + Math.sin(tilt || 0) * h * 0.5, h + 0.02 - h * 0.045, z);
      cap.rotation.z = tilt || 0;
      cap.rotation.x = tiltX || 0;
      cap.castShadow = true;
      g.add(cap);
    }
    pen(-0.33, 0.15, 0.58, 0.021, MAT.ink, 0.025, 0.012);
    pen(-0.22, 0.19, 0.50, 0.019, MAT.clay, -0.03, -0.02);
    pen(0.17, 0.17, 0.64, 0.023, MAT.sand, 0.012, 0.02);
    pen(0.31, 0.13, 0.45, 0.018, MAT.ink, -0.02, 0.0);
    pen(0.37, -0.19, 0.38, 0.017, MAT.clay, 0.0, 0.03);

    g.userData.cam = { dir: [0.60, 0.50, 0.88], fov: 26 };
    g.userData.detail = { dir: [0.50, 0.58, 0.80], fov: 26, zoom: 0.66 };
    return g;
  }

  function buildBox() {
    var g = new THREE.Group();
    var BW = 0.90, BD = 0.66, BH = 0.30, T = 0.042, R = 0.10;

    g.add(mesh(openBoxGeo(BW, BD, BH, T, R), MAT.bone, 0, 0, 0));
    g.add(mesh(roundedBoxGeo(BW - 2 * T + 0.006, T, BD - 2 * T + 0.006, R, 0.008), MAT.bone, 0, T / 2, 0));
    g.add(mesh(roundedBoxGeo(0.44, 0.10, 0.28, 0.05, 0.02), MAT.clay, -0.02, 0.095, 0.02));

    var lid = new THREE.Group();
    lid.add(mesh(roundedBoxGeo(BW + 0.03, 0.075, BD + 0.03, R, 0.018), MAT.sand, 0, 0, 0));
    lid.add(mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.012, 40), MAT.clay, 0, 0.045, 0));
    lid.position.set(0.02, 0.56, 0.02);
    lid.rotation.set(-0.10, 0.06, 0.09);
    g.add(lid);

    g.userData.cam = { dir: [0.54, 0.44, 0.92], fov: 26 };
    g.userData.detail = { dir: [0.46, 0.52, 0.86], fov: 26, zoom: 0.64 };
    return g;
  }

  function buildSpinner() {
    var g = new THREE.Group();
    var TH = 0.095, LOBE = 0.172, ARM = 0.232;

    for (var i = 0; i < 3; i++) {
      var a = (i / 3) * Math.PI * 2 + Math.PI / 2;
      var lobe = new THREE.Mesh(new THREE.CylinderGeometry(LOBE, LOBE, TH, 64), MAT.bone);
      lobe.position.set(Math.cos(a) * ARM, TH / 2, Math.sin(a) * ARM);
      lobe.castShadow = true;
      lobe.receiveShadow = true;
      g.add(lobe);
    }

    var core = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.155, TH, 64), MAT.bone);
    core.position.y = TH / 2;
    core.castShadow = true;
    core.receiveShadow = true;
    g.add(core);

    var bearing = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.078, TH + 0.012, 48), MAT.metal);
    bearing.position.y = TH / 2;
    bearing.castShadow = true;
    g.add(bearing);

    var cap = new THREE.Mesh(new THREE.CylinderGeometry(0.030, 0.030, TH + 0.020, 32), MAT.ink);
    cap.position.y = TH / 2;
    g.add(cap);

    var accent = new THREE.Mesh(new THREE.TorusGeometry(0.152, 0.0095, 12, 64), MAT.clay);
    accent.rotation.x = Math.PI / 2;
    accent.position.set(0, TH + 0.003, ARM);
    g.add(accent);

    // tab + split ring lying on the surface
    g.add(mesh(roundedBoxGeo(0.075, TH * 0.85, 0.085, 0.02, 0.01), MAT.bone, 0, TH / 2, ARM + LOBE + 0.015));

    var ring = new THREE.Mesh(new THREE.TorusGeometry(0.070, 0.0125, 16, 64), MAT.metal);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(0, 0.0125, ARM + LOBE + 0.075);
    ring.castShadow = true;
    g.add(ring);

    g.userData.cam = { dir: [0.34, 0.80, 0.50], fov: 26, aim: [0.02, 0.05, 0.02] };
    g.userData.detail = { dir: [0.22, 0.88, 0.42], fov: 26, zoom: 0.56, aim: [0.02, 0.05, 0.04] };
    return g;
  }
  function buildPhone() {
    var g = new THREE.Group();
    var tilt = 0.19;

    g.add(mesh(roundedBoxGeo(0.78, 0.07, 0.62, 0.06, 0.02), MAT.bone, 0, 0.035, 0));

    var back = mesh(roundedBoxGeo(0.78, 0.46, 0.065, 0.05, 0.018), MAT.sand, 0, 0.28, -0.19);
    back.rotation.x = tilt;
    g.add(back);

    var phone = new THREE.Group();
    phone.add(mesh(roundedBoxGeo(0.58, 1.08, 0.026, 0.055, 0.011), MAT.ink, 0, 0, 0));
    phone.add(mesh(roundedBoxGeo(0.536, 1.02, 0.005, 0.045, 0.003), MAT.glass, 0, 0, 0.017));
    phone.add(mesh(roundedBoxGeo(0.18, 0.011, 0.006, 0.005, 0.002), MAT.sand, 0, 0.50, 0.019));
    phone.position.set(0, 0.09 + 0.54, 0.13);
    phone.rotation.x = tilt;
    g.add(phone);

    g.add(mesh(roundedBoxGeo(0.78, 0.04, 0.055, 0.018, 0.008), MAT.sand, 0, 0.09, 0.19));

    g.add(mesh(roundedBoxGeo(0.075, 0.075, 0.10, 0.025, 0.01), MAT.sand, 0.375, 0.30, -0.245));

    var ring = new THREE.Mesh(new THREE.TorusGeometry(0.070, 0.0125, 14, 56), MAT.metal);
    ring.rotation.y = Math.PI / 2;
    ring.position.set(0.395, 0.30, -0.315);
    ring.castShadow = true;
    g.add(ring);

    g.userData.cam = { dir: [0.58, 0.28, 0.90], fov: 26 };
    g.userData.detail = { dir: [0.50, 0.34, 0.86], fov: 26, zoom: 0.58 };
    return g;
  }
  function leafShape() {
    var s = new THREE.Shape();
    s.moveTo(0, 0);
    s.bezierCurveTo(0.085, 0.10, 0.095, 0.26, 0.008, 0.40);
    s.bezierCurveTo(-0.080, 0.26, -0.070, 0.10, 0, 0);
    return s;
  }

  function buildPlanter() {
    var g = new THREE.Group();

    var potPts = [
      [0.005, 0.02], [0.33, 0.02], [0.35, 0.055], [0.365, 0.19],
      [0.385, 0.33], [0.415, 0.45], [0.445, 0.545], [0.462, 0.60],
      [0.460, 0.628], [0.446, 0.638], [0.432, 0.628], [0.428, 0.60],
      [0.418, 0.545], [0.398, 0.45], [0.368, 0.33], [0.348, 0.19],
      [0.328, 0.085], [0.005, 0.085]
    ].map(function (p) { return new THREE.Vector2(p[0], p[1]); });
    g.add(mesh(new THREE.LatheGeometry(potPts, 96), MAT.bone, 0, 0, 0));

    g.add(mesh(new THREE.CylinderGeometry(0.443, 0.443, 0.03, 72), MAT.soil, 0, 0.622, 0));

    g.add(mesh(new THREE.CylinderGeometry(0.50, 0.525, 0.042, 96), MAT.bone, 0, 0.021, 0));
    var srim = new THREE.Mesh(new THREE.TorusGeometry(0.503, 0.016, 12, 96), MAT.sand);
    srim.rotation.x = Math.PI / 2;
    srim.position.y = 0.042;
    srim.castShadow = true;
    g.add(srim);

    function leafMesh(len, wid) {
      var geo = new THREE.PlaneGeometry(1, 1, 10, 22);
      var pos = geo.attributes.position;
      for (var i = 0; i < pos.count; i++) {
        var u = pos.getX(i);
        var v = pos.getY(i) + 0.5;
        var w = Math.pow(Math.sin(Math.PI * Math.min(1, v * 0.97 + 0.015)), 0.60);
        var x = u * wid * w;
        var y = v * len;
        var z = -2.6 * x * x - 0.9 * Math.pow(y - len * 0.5, 2);
        pos.setXYZ(i, x, y, z);
      }
      pos.needsUpdate = true;
      geo.computeVertexNormals();
      var m = new THREE.Mesh(geo, MAT.leaf);
      m.castShadow = true;
      m.receiveShadow = true;
      return m;
    }

    var leaves = [
      { a: 0.15, tilt: 0.70, s: 1.32, h: 0.06 },
      { a: 0.95, tilt: 0.95, s: 1.06, h: 0.05 },
      { a: 1.75, tilt: 0.82, s: 1.18, h: 0.07 },
      { a: 2.55, tilt: 0.58, s: 1.26, h: 0.08 },
      { a: 3.35, tilt: 0.98, s: 1.02, h: 0.05 },
      { a: 4.15, tilt: 0.74, s: 1.14, h: 0.06 },
      { a: 4.95, tilt: 0.88, s: 1.10, h: 0.07 },
      { a: 5.75, tilt: 0.56, s: 0.96, h: 0.09 }
    ];

    leaves.forEach(function (L) {
      var stem = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.010, L.h, 8), MAT.sage);
      stem.position.set(Math.cos(L.a) * 0.055, 0.604 + L.h / 2, Math.sin(L.a) * 0.055);
      stem.castShadow = true;
      g.add(stem);

      var holder = new THREE.Group();
      holder.position.set(Math.cos(L.a) * 0.055, 0.604 + L.h, Math.sin(L.a) * 0.055);
      holder.rotation.y = -L.a + Math.PI / 2;
      holder.rotation.z = -L.tilt;
      holder.rotation.x = 0.10;
      holder.add(leafMesh(0.58, 0.245));
      holder.scale.setScalar(L.s);
      g.add(holder);
    });

    g.userData.cam = { dir: [0.54, 0.34, 0.92], fov: 26 };
    g.userData.detail = { dir: [0.44, 0.42, 0.86], fov: 26, zoom: 0.56 };
    return g;
  }
  var BUILD = {
    "halo-lamp": buildLamp,
    "grid-organizer": buildOrganizer,
    "pebble-box": buildBox,
    "orbit-keychain": buildSpinner,
    "dock-keychain": buildPhone,
    "terra-planter": buildPlanter
  };

  /* ---------------------------------------------------------------- lights */

  var key = new THREE.DirectionalLight(0xfff1de, 1.25);
  key.position.set(-2.4, 2.8, 3.4);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.left = -2.4;
  key.shadow.camera.right = 2.4;
  key.shadow.camera.top = 2.8;
  key.shadow.camera.bottom = -1.4;
  key.shadow.camera.near = 0.5;
  key.shadow.camera.far = 14;
  key.shadow.bias = -0.0005;
  key.shadow.normalBias = 0.018;
  key.shadow.radius = 2.6;
  scene.add(key);

  var fill = new THREE.DirectionalLight(0xeceff4, 0.14);
  fill.position.set(3.2, 1.7, 2.4);
  scene.add(fill);

  var rim = new THREE.DirectionalLight(0xffffff, 0.38);
  rim.position.set(0.9, 2.2, -3.4);
  scene.add(rim);

  scene.add(new THREE.HemisphereLight(0xfff6e8, 0xb3a58d, 0.10));

  /* ----------------------------------------------------------------- floor */

  var floor = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 16),
    new THREE.ShadowMaterial({ opacity: 0.42, color: 0x3d2e1c })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  var aoCanvas = document.createElement("canvas");
  aoCanvas.width = aoCanvas.height = 256;
  (function () {
    var ctx = aoCanvas.getContext("2d");
    var grd = ctx.createRadialGradient(128, 128, 4, 128, 128, 126);
    grd.addColorStop(0, "rgba(64,47,28,.42)");
    grd.addColorStop(0.5, "rgba(64,47,28,.12)");
    grd.addColorStop(1, "rgba(64,47,28,0)");
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, 256, 256);
  })();
  var ao = new THREE.Mesh(
    new THREE.PlaneGeometry(1.7, 1.7),
    new THREE.MeshBasicMaterial({
      map: new THREE.CanvasTexture(aoCanvas), transparent: true, depthWrite: false
    })
  );
  ao.rotation.x = -Math.PI / 2;
  ao.position.y = 0.0015;
  scene.add(ao);

  /* ----------------------------------------------------------------- build */

  var product = (BUILD[PID] || buildLamp)();
  scene.add(product);

  var cfg = VIEW === "detail" ? (product.userData.detail || product.userData.cam) : product.userData.cam;
  camera.fov = cfg.fov || 26;
  camera.updateProjectionMatrix();

  var bounds = new THREE.Box3().setFromObject(product);
  var sphere = bounds.getBoundingSphere(new THREE.Sphere());
  var dir = new THREE.Vector3().fromArray(cfg.dir || [0.6, 0.4, 0.9]).normalize();
  var vHalf = THREE.MathUtils.degToRad(camera.fov / 2);
  var hHalf = Math.atan(Math.tan(vHalf) * (W / H));
  var fitHalf = Math.min(vHalf, hHalf);
  var dist = sphere.radius / Math.sin(fitHalf) * 1.14 * (cfg.zoom || 1.0);
  var size = bounds.getSize(new THREE.Vector3());
  var aim = sphere.center.clone();
  aim.y -= size.y * 0.05;
  if (cfg.aim) aim.set(cfg.aim[0], cfg.aim[1], cfg.aim[2]);
  camera.position.copy(aim).addScaledVector(dir, dist);
  camera.lookAt(aim);

  var size = bounds.getSize(new THREE.Vector3());
  var cx = sphere.center.x;
  var cz = sphere.center.z;

  ao.position.set(cx, 0.0015, cz);
  ao.scale.setScalar(Math.max(0.7, Math.max(size.x, size.z) * 1.55));

  key.target.position.set(cx, 0.25, cz);
  key.target.updateMatrixWorld();
  scene.add(key.target);

  /* ------------------------------------------------------------- interface */

  window.__frame = function (t) {
    product.rotation.y = t * Math.PI * 2;
    renderer.render(scene, camera);
  };

  window.__still = function () {
    renderer.render(scene, camera);
    return true;
  };

  window.__meta = function () {
    return {
      id: PID,
      size: [size.x, size.y, size.z],
      bbox: [bounds.min.toArray(), bounds.max.toArray()]
    };
  };

  window.__ready = true;
  renderer.render(scene, camera);
})();
