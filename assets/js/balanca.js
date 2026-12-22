/* A espada-balança da fachada, em 3D (three.js), toda gerada por código.
   O roteiro da rolagem fica em main.js (window.BALANCA); aqui ficam o modelo e a física:
   a trave é uma mola e cada prato é um pêndulo. */
(function () {
  'use strict';
  var caixa = document.querySelector('[data-balanca]');
  if (!caixa) return;
  if (document.documentElement.classList.contains('calmo') || !window.BALANCA) return caixa.classList.add('sem-webgl');

  function carregar() {
    var s = document.createElement('script');
    s.src = 'assets/vendor/three.min.js';
    s.onload = function () { try { montar(window.THREE); } catch (e) { caixa.classList.add('sem-webgl'); } };
    s.onerror = function () { caixa.classList.add('sem-webgl'); };
    document.head.appendChild(s);
  }
  if (document.readyState === 'complete') carregar(); else addEventListener('load', carregar);

  function montar(T) {
    var B = window.BALANCA, leve = innerWidth < 761;
    var r = new T.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
    r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = .92;
    var cena = new T.Scene(), cam = new T.PerspectiveCamera(28, 1, .1, 100);
    var pm = new T.PMREMGenerator(r);
    cena.environment = pm.fromScene(new T.RoomEnvironment(), .03).texture; pm.dispose();
    var luz = new T.DirectionalLight(0xffe2b0, 2.6); luz.position.set(-5, 6, 7); cena.add(luz);
    var contra = new T.DirectionalLight(0xffb45a, 2); contra.position.set(6, 1, -5); cena.add(contra);

    var ouro = new T.MeshPhysicalMaterial({ color: 0xc98f3e, metalness: 1, roughness: .27, clearcoat: .35, clearcoatRoughness: .3 });
    var dentro = new T.MeshPhysicalMaterial({ color: 0x9c6b2a, metalness: 1, roughness: .42, side: T.DoubleSide });
    var raiz = new T.Group(); cena.add(raiz);
    var seg = leve ? 32 : 64;
    function por(pai, g, m, x, y, z) { var o = new T.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); pai.add(o); return o; }
    function torno(pts) { return new T.LatheGeometry(pts.map(function (p) { return new T.Vector2(p[0], p[1]); }), seg); }

    /* lâmina, para baixo, como na placa */
    var f = new T.Shape();
    f.moveTo(-.2, 0); f.lineTo(.2, 0); f.lineTo(.13, -4.5); f.lineTo(0, -5.25); f.lineTo(-.13, -4.5); f.closePath();
    por(raiz, new T.ExtrudeGeometry(f, { depth: .015, bevelEnabled: true, bevelSize: .13, bevelThickness: .11, bevelSegments: 1 }), ouro, 0, -.15, -.01);
    /* cabo e pomo */
    por(raiz, torno([[0, 0], [.34, .02], [.36, .12], [.2, .2], [.15, .3], [.19, .42], [.15, .54], [.19, .66], [.15, .78], [.19, .9], [.15, 1.02], [.24, 1.1], [.24, 1.18], [.12, 1.24], [0, 1.26]]), ouro, 0, .12);
    por(raiz, new T.SphereGeometry(.3, seg, seg / 2), ouro, 0, 1.6);

    /* trave */
    var VAO = 3.35, trave = new T.Group(); raiz.add(trave);
    [-1, 1].forEach(function (l) {
      var c = new T.CatmullRomCurve3([[0, 0], [.5, -.02], [1.2, .16], [2.1, .42], [2.9, .4], [VAO, .12]].map(function (p) { return new T.Vector3(p[0] * l, p[1], 0); }));
      por(trave, new T.TubeGeometry(c, 60, .125, 16), ouro);
      por(trave, new T.SphereGeometry(.2, 32, 16), ouro, VAO * l, .12);
    });
    por(trave, new T.SphereGeometry(.34, seg, 32), ouro).scale.set(1, .8, .9);

    /* pratos, com correntes de elos */
    var RAIO = 1, FIO = 2.35, elos = leve ? 13 : 17;
    var pontos = []; for (var i = 0; i < 14; i++) { var a = i / 14 * Math.PI * 2; pontos.push(new T.Vector3(Math.cos(a) * .042, Math.sin(a) * .1, 0)); }
    var gElo = new T.TubeGeometry(new T.CatmullRomCurve3(pontos, true), 18, .015, 6, true);
    var gPrato = torno([[0, -.36], [.35, -.33], [.68, -.21], [.9, -.06], [1, .06], [1.05, .06], [1.05, .1], [.98, .1], [.86, -.01], [.64, -.15], [.33, -.26], [0, -.29]]);
    var pratos = [-1, 1].map(function (l) {
      var g = new T.Group(); raiz.add(g);
      por(g, gPrato, dentro, 0, -FIO, 0);
      for (var k = 0; k < 3; k++) {
        var an = k / 3 * Math.PI * 2 + .5, fim = new T.Vector3(Math.cos(an) * RAIO, -FIO + .08, Math.sin(an) * RAIO), ini = new T.Vector3(0, -.12, 0);
        for (var n = 0; n < elos; n++) {
          var p = ini.clone().lerp(fim, (n + .5) / elos), o = por(g, gElo, ouro, p.x, p.y, p.z);
          o.lookAt(p.x + Math.sin(an), p.y, p.z - Math.cos(an));
          o.rotateZ(Math.atan2(RAIO, FIO) * -1); o.rotateY(n % 2 ? Math.PI / 2 : 0);
        }
      }
      return { g: g, l: l, ax: 0, vx: 0, az: 0, vz: 0, px: null };
    });

    var visW = 1, visH = 1, encaixe = 1, visivel = true, tilt = .5, vt = 0, mx = 0, my = 0, sx = 0, sy = 0, t0 = performance.now(), ult = t0;
    function tamanho() {
      var w = caixa.clientWidth, h = caixa.clientHeight;
      r.setPixelRatio(Math.min(devicePixelRatio, leve ? 1.75 : 2)); r.setSize(w, h, false);
      cam.aspect = w / h; cam.position.z = 18; cam.updateProjectionMatrix();
      visH = 2 * 18 * Math.tan(Math.PI * 14 / 180); visW = visH * cam.aspect;
      encaixe = Math.min(1.02, visW / 9.4);
    }
    function quadro(agora) {
      if (!visivel || document.hidden) return;
      requestAnimationFrame(quadro);
      var dt = Math.min(.033, (agora - ult) / 1000); ult = agora;
      var e = Math.min(1, (agora - t0) / 2000), ent = 1 - Math.pow(1 - e, 4);
      sx += (mx - sx) * .05; sy += (my - sy) * .05;
      /* mola da trave: peso vem da rolagem, com um leve respiro */
      var alvo = B.peso * -.2 + sx * .05 + Math.sin(agora / 1700) * .022;
      vt += ((alvo - tilt) * 26 - vt * 2.6) * dt; tilt += vt * dt;
      trave.rotation.z = tilt;
      var s = encaixe * B.s, girado = B.ry + sx * .35 + (1 - ent) * -1.6;
      raiz.scale.setScalar(s);
      raiz.rotation.set(B.rx + sy * .1 + .06, girado, 0);
      raiz.position.set(B.x * visW / 2, (leve ? visH * .255 : visH * .5 - 2.72 * encaixe) - (leve ? 0 : (1 - s / encaixe) * 3.6) + B.y * visH / 2 + (1 - ent) * 6, 0);
      pratos.forEach(function (p) {
        var c = Math.cos(tilt), n = Math.sin(tilt), x = p.l * VAO * c - .12 * n, y = p.l * VAO * n + .12 * c;
        var vx = p.px === null ? 0 : (x - p.px) + (girado - (p.pg || girado)) * p.l * .35; p.px = x; p.pg = girado;
        p.vz += (-p.az * 11 - p.vz * .9) * dt - vx * .7 + vt * dt * .4; p.az += p.vz * dt;
        p.vx += (-p.ax * 11 - p.vx * .9) * dt + vx * p.l * .5; p.ax += p.vx * dt;
        p.g.position.set(x, y, 0); p.g.rotation.set(p.ax, 0, p.az);
      });
      r.render(cena, cam);
      if (!caixa.classList.contains('viva')) caixa.classList.add('viva');
    }
    caixa.appendChild(r.domElement); tamanho();
    new ResizeObserver(tamanho).observe(caixa);
    function acordar() { ult = performance.now(); requestAnimationFrame(quadro); }
    new IntersectionObserver(function (es) { var v = es[0].isIntersecting; if (v && !visivel) { visivel = true; acordar(); } else visivel = v; }).observe(caixa);
    document.addEventListener('visibilitychange', function () { if (!document.hidden && visivel) acordar(); });
    r.domElement.addEventListener('webglcontextlost', function () { caixa.classList.remove('viva'); caixa.classList.add('sem-webgl'); });
    if (matchMedia('(pointer:fine)').matches) addEventListener('pointermove', function (e) { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; }, { passive: true });
    r.compile(cena, cam);
    t0 = performance.now(); acordar();
  }
})();
