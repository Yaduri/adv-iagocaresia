/* Advocacia Caresia | conteúdo interativo e movimento.
   Sem JS ou com movimento reduzido, toda a página fica visível em fluxo normal. */
(function () {
  'use strict';
  var WHATSAPP = '5515988198826';
  var doc = document.documentElement;
  var calmo = doc.classList.contains('calmo');
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var temGSAP = !!(window.gsap && window.ScrollTrigger);
  var lenis = null;
  var linkWA = function (m) { return 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(m); };

  $$('[data-wa]').forEach(function (a) { a.href = linkWA(a.getAttribute('data-wa')); });
  $$('[data-ano]').forEach(function (e) { e.textContent = new Date().getFullYear(); });

  /* Aberto agora: segunda a sexta, 11h às 17h, horário de Brasília */
  function aberto() {
    var p = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', weekday: 'short', hour: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
    var v = function (t) { return p.filter(function (x) { return x.type === t; })[0].value; };
    var h = +v('hour');
    $('[data-aberto]').textContent = ['Sat', 'Sun'].indexOf(v('weekday')) < 0 && h >= 11 && h < 17 ? 'Aberto agora.' : 'Fechado agora.';
  }
  aberto(); setInterval(aberto, 60000);

  /* Menu do celular */
  var menu = $('[data-menu]'), bMenu = $('[data-menu-abrir]');
  function alternar(abrir, foco) {
    menu.hidden = !abrir;
    doc.classList.toggle('menu-aberto', abrir);
    bMenu.setAttribute('aria-expanded', String(abrir));
    bMenu.setAttribute('aria-label', abrir ? 'Fechar menu' : 'Abrir menu');
    $('main').inert = abrir;
    document.body.style.overflow = abrir ? 'hidden' : '';
    if (lenis) lenis[abrir ? 'stop' : 'start']();
    if (abrir) $('a', menu).focus(); else if (foco) bMenu.focus();
  }
  bMenu.addEventListener('click', function () { alternar(menu.hidden, true); });
  $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { alternar(false); }); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) alternar(false, true); });
  matchMedia('(min-width:1100px)').addEventListener('change', function (e) { if (e.matches && !menu.hidden) alternar(false); });

  /* Topo e botão flutuante */
  var topo = $('[data-topo]'), wa = $('.wa'), quizSec = $('#triagem'), ultimo = 0, pedido = false;
  function aoRolar() {
    pedido = false;
    var y = scrollY;
    topo.classList.toggle('rolou', y > innerHeight * .9);
    if (Math.abs(y - ultimo) > 4) { topo.classList.toggle('oculto', y > ultimo && y > 500 && menu.hidden); ultimo = y; }
    var q = quizSec.getBoundingClientRect();
    wa.classList.toggle('fora', y < innerHeight * .8 || (q.top < innerHeight * .8 && q.bottom > innerHeight * .6));
  }
  addEventListener('scroll', function () { if (!pedido) { pedido = true; requestAnimationFrame(aoRolar); } }, { passive: true });
  aoRolar();
  var links = $$('.topo__nav a');
  var vigia = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting) links.forEach(function (l) { if (l.hash === '#' + e.target.id) l.setAttribute('aria-current', 'true'); else l.removeAttribute('aria-current'); });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach(function (s) { vigia.observe(s); });

  /* Triagem: quatro escolhas viram a mensagem do WhatsApp */
  (function () {
    var quiz = $('[data-quiz]'), etapas = $$('[data-etapa]', quiz), ficha = $('[data-ficha]');
    var enviar = $('[data-ficha-enviar]'), voltar = $('[data-quiz-voltar]'), seguir = $('[data-quiz-seguir]'), nome = $('#q-nome');
    var r = {}, atual = 0, timers = {};
    var chaves = etapas.map(function (e) { return e.getAttribute('data-etapa'); });
    function escrever(k, txt) {
      var dd = $('[data-f="' + k + '"]', ficha), i = 0;
      clearInterval(timers[k]);
      dd.classList.toggle('vazio', !txt);
      if (!txt || calmo) { dd.textContent = txt || 'a preencher'; return; }
      timers[k] = setInterval(function () { i += 1; dd.textContent = txt.slice(0, i); if (i >= txt.length) clearInterval(timers[k]); }, 20);
    }
    function completa() { return chaves.every(function (k) { return r[k]; }); }
    function mensagem() {
      var n = nome.value.trim();
      return 'Olá, Dr. Iago! ' + (n ? 'Meu nome é ' + n + '. ' : '') + 'Vim pelo site.\n' +
        '- Atendimento: ' + r.perfil + '\n- Situação: ' + r.situacao + '\n- Em que pé está: ' + r.fase + '\n- Prefiro conversar: ' + r.formato + '\nGostaria de agendar uma conversa.';
    }
    function pintar() {
      etapas.forEach(function (e, i) { e.hidden = i !== atual; });
      $('[data-quiz-conta]').textContent = 'Pergunta ' + (atual + 1) + ' de ' + etapas.length;
      $('[data-quiz-barra]').style.transform = 'scaleX(' + chaves.filter(function (k) { return r[k]; }).length / chaves.length + ')';
      voltar.disabled = !atual;
      seguir.disabled = !r[chaves[atual]];
      seguir.textContent = atual === etapas.length - 1 ? 'Ver a mensagem' : 'Continuar';
      var ok = completa();
      ficha.classList.toggle('completa', ok);
      enviar.setAttribute('aria-disabled', String(!ok));
      enviar.href = ok ? linkWA(mensagem()) : '#triagem';
    }
    function ir(i) {
      atual = i; pintar();
      var e = etapas[i], l = $('legend', e);
      l.tabIndex = -1; l.focus({ preventScroll: true });
      if (temGSAP && !calmo) gsap.fromTo($$('legend,.opcao,.campo', e), { x: 46, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: .65, stagger: .04, ease: 'expo.out', clearProps: 'all' });
      var topoQuiz = quiz.getBoundingClientRect().top;
      if (topoQuiz < 0) rolarPara(quiz, -90);
    }
    quiz.addEventListener('submit', function (e) { e.preventDefault(); });
    quiz.addEventListener('change', function (e) {
      var t = e.target; if (t.type !== 'radio') return;
      if (t.name === 'perfil' && r.perfil !== t.value) {
        r.situacao = ''; escrever('situacao', '');
        $$('[name=situacao]', quiz).forEach(function (x) { x.checked = false; });
        $$('[data-grupo]', quiz).forEach(function (g) { g.hidden = g.getAttribute('data-grupo') !== t.value; });
      }
      r[t.name] = t.value; escrever(t.name, t.value); pintar();
    });
    nome.addEventListener('input', pintar);
    voltar.addEventListener('click', function () { ir(atual - 1); });
    seguir.addEventListener('click', function () {
      if (atual < etapas.length - 1) return ir(atual + 1);
      enviar.focus({ preventScroll: true });
      if (innerWidth < 761) rolarPara(ficha, -90);
    });
    enviar.addEventListener('click', function (e) { if (!completa()) { e.preventDefault(); $('input:not([hidden])', etapas[atual]).focus({ preventScroll: true }); } });
    chaves.forEach(function (k) { escrever(k, ''); });
    pintar();
  })();

  function rolarPara(alvo, desvio) {
    if (lenis) lenis.scrollTo(alvo, { offset: desvio || 0, duration: 1.3 });
    else scrollTo({ top: alvo.getBoundingClientRect().top + scrollY + (desvio || 0) });
  }

  /* Avaliações: uma voz por vez */
  (function () {
    var cx = $('[data-vozes]'), vozes = $$('.voz', cx), n = 0, partes = [];
    cx.classList.add('uma'); $('[data-vozes-ctrl]').hidden = false;
    vozes[0].classList.add('ativa');
    if (temGSAP && !calmo && window.SplitText) partes = vozes.map(function (v) { return new SplitText($('blockquote', v), { type: 'words', aria: 'none' }).words; });
    function mostrar(i, d) {
      vozes[n].classList.remove('ativa'); n = (i + vozes.length) % vozes.length; vozes[n].classList.add('ativa');
      $('[data-voz-conta]').textContent = (n + 1) + ' de ' + vozes.length;
      if (partes.length) {
        gsap.fromTo(partes[n], { yPercent: 60 * d, opacity: 0, rotate: 5 * d }, { yPercent: 0, opacity: 1, rotate: 0, duration: .85, stagger: .025, ease: 'expo.out', overwrite: true });
        gsap.fromTo($('figcaption', vozes[n]), { opacity: 0 }, { opacity: 1, duration: .8, delay: .3 });
      }
    }
    $$('[data-voz]').forEach(function (b) { b.addEventListener('click', function () { var d = +b.getAttribute('data-voz'); mostrar(n + d, d); }); });
    var x0 = null;
    cx.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    cx.addEventListener('touchend', function (e) { var d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 50) mostrar(n + (d < 0 ? 1 : -1), d < 0 ? 1 : -1); }, { passive: true });
  })();

  if (!temGSAP || calmo) return;

  /* =============== MOVIMENTO =============== */
  gsap.registerPlugin(ScrollTrigger);
  if (window.SplitText) gsap.registerPlugin(SplitText);
  doc.classList.add('anim');
  ScrollTrigger.config({ ignoreMobileResize: true });
  if (window.Lenis) {
    lenis = new Lenis({ lerp: .1 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  }
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (a.hasAttribute('data-ficha-enviar')) return;
      var alvo = $(a.getAttribute('href')); if (!alvo) return;
      e.preventDefault(); rolarPara(a.hash === '#inicio' ? document.body : alvo);
      history.replaceState(null, '', a.hash);
      setTimeout(function () { alvo.tabIndex = -1; alvo.style.outline = 'none'; alvo.focus({ preventScroll: true }); }, 1350);
    });
  });

  var celular = matchMedia('(max-width:760px)').matches || matchMedia('(max-width:1099px) and (orientation:portrait)').matches;

  /* Estado da balança 3D, lido por balanca.js a cada quadro.
     x/y: fração da meia-tela; s: escala; rx/ry: giro; peso: inclinação da trave */
  var B = window.BALANCA = { x: 0, y: 0, s: 1, rx: 0, ry: 0, peso: 0 };

  /* 1. Abertura fixada: o Dr. Iago sai de cena, a balança se revela inteira e pesa cada área */
  (function () {
    var itens = $$('.virada a'), v = $('[data-virada]');
    var tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: '.hero__palco', start: 'top top', end: '+=230%', pin: true, scrub: .6,
        onUpdate: function (s) {
          var p = s.progress, a = p < .36 ? -1 : p < .57 ? 0 : p < .78 ? 1 : 2;
          itens.forEach(function (el, i) { el.classList.toggle('ativa', i === a); });
        }
      }
    });
    tl.to('.hero__nome .m:first-child', { xPercent: -40, opacity: 0, duration: .2, ease: 'power2.in' }, 0)
      .to('.hero__nome .m:last-child', { xPercent: 40, opacity: 0, duration: .2, ease: 'power2.in' }, 0)
      .to('.hero__pe', { y: 50, autoAlpha: 0, duration: .12 }, 0)
      .to('.hero__figura', { yPercent: 34, scale: .9, autoAlpha: 0, duration: .24, ease: 'power1.in' }, .04)
      .to('.hero__veu', { opacity: 0, duration: .2 }, .1)
      .to(B, celular ? { y: .15, s: .66, duration: .26, ease: 'power2.inOut' } : { x: -.6, s: .68, duration: .3, ease: 'power2.inOut' }, .08)
      .to(B, { ry: Math.PI * 2 - .3, duration: .3, ease: 'power2.inOut' }, .06)
      .to(B, { ry: Math.PI * 2 + .3, duration: .6 }, .38)
      .set(v, { visibility: 'visible' }, .2)
      .from(itens, { x: celular ? 0 : 260, y: celular ? 90 : 0, opacity: 0, stagger: .035, duration: .16, ease: 'power3.out' }, .2)
      .to(B, { peso: -1, duration: .1 }, .34)
      .to(B, { peso: 0, duration: .1 }, .55)
      .to(B, { peso: 1, duration: .1 }, .75)
      .to({}, { duration: .08 }, .92);
  })();

  /* Títulos: linhas que se erguem por máscara */
  if (window.SplitText) $$('[data-linhas]').forEach(function (h) {
    SplitText.create(h, {
      type: 'lines', mask: 'lines', autoSplit: true, aria: 'none',
      onSplit: function (s) { return gsap.from(s.lines, { yPercent: 108, rotate: 3, transformOrigin: '0 100%', duration: 1.2, stagger: .1, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 90%', once: true } }); }
    });
  });

  /* 2. Manifesto: as palavras se acendem */
  if (window.SplitText) (function () {
    var f = $('[data-palavras]'), sp = new SplitText(f, { type: 'words', aria: 'none' });
    gsap.fromTo(sp.words, { opacity: .13, filter: 'blur(5px)' }, { opacity: 1, filter: 'blur(0px)', stagger: .1, ease: 'none', scrollTrigger: { trigger: f, start: 'top 85%', end: 'bottom 48%', scrub: true } });
  })();

  /* 3. Painéis: só empilham quando cabem inteiros na tela */
  (function () {
    var pilha = $('[data-pilha]'), paineis = $$('.painel', pilha);
    function medir() {
      pilha.classList.remove('empilha');
      var cabe = innerWidth >= 1100 && paineis.every(function (p) { return p.offsetHeight <= innerHeight; });
      pilha.classList.toggle('empilha', cabe);
    }
    medir(); ScrollTrigger.addEventListener('refreshInit', medir);
    paineis.forEach(function (p, i) {
      if (i < paineis.length - 1) gsap.fromTo($('.painel__in', p), { scale: 1, opacity: 1 }, { scale: .9, opacity: .25, ease: 'none', immediateRender: false,
        scrollTrigger: { trigger: paineis[i + 1], start: 'top bottom', end: 'top top', scrub: true, invalidateOnRefresh: true } });
      gsap.from($$('.painel__lista li', p), { xPercent: 14, clipPath: 'inset(0 100% 0 0)', duration: 1, stagger: .055, ease: 'expo.out', scrollTrigger: { trigger: $('.painel__lista', p), start: 'top 82%', once: true } });
      gsap.from($('h3', p), { yPercent: 45, clipPath: 'inset(0 0 100% 0)', duration: 1.2, ease: 'expo.out', clearProps: 'clipPath,transform', scrollTrigger: { trigger: p, start: 'top 62%', once: true } });
    });
    gsap.from('.painel__foto', { yPercent: 40, rotate: 14, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.painel__foto', start: 'top 95%', once: true } });
  })();

  /* 4. Faixa: acelera e inverte com a rolagem */
  (function () {
    var laco = gsap.to('[data-faixa]', { xPercent: -50, duration: 34, ease: 'none', repeat: -1 });
    laco.totalTime(340);
    ScrollTrigger.create({ trigger: '.faixa', start: 'top bottom', end: 'bottom top', onToggle: function (s) { laco.paused(!s.isActive); },
      onUpdate: function (s) {
        var v = gsap.utils.clamp(-7, 7, s.getVelocity() / 280);
        gsap.killTweensOf(laco); laco.timeScale((s.direction < 0 ? -1 : 1) + v);
        gsap.to(laco, { timeScale: s.direction, duration: 1.2 });
      } });
  })();

  /* 5. Método: os pratos passam pendurados na trave e balançam como pêndulos */
  (function () {
    var trilho = $('[data-trilho]'), pratos = $$('[data-prato]', trilho), ang = pratos.map(function () { return 0; }), vel = ang.slice(), empurrao = 0, ativo = false;
    var dist = function () { return Math.max(0, trilho.scrollWidth - innerWidth); };
    gsap.to(trilho, { x: function () { return -dist(); }, ease: 'none', scrollTrigger: {
      trigger: '.metodo__fixo', start: 'top top', end: function () { return '+=' + dist(); }, pin: true, scrub: .5, invalidateOnRefresh: true,
      onUpdate: function (s) { empurrao = gsap.utils.clamp(-26, 26, s.getVelocity() / 85); } } });
    ScrollTrigger.create({ trigger: '.metodo', start: 'top bottom', end: 'bottom top', onToggle: function (s) { ativo = s.isActive; } });
    /* passo fixo de 1/60 s: o balanço é igual em telas de 60, 120 ou 144 Hz */
    var sobra = 0;
    gsap.ticker.add(function (t, dt) {
      if (!ativo) return;
      for (sobra = Math.min(sobra + dt, 100); sobra >= 16; sobra -= 16.667) {
        for (var i = 0; i < pratos.length; i++) {
          vel[i] += -ang[i] * .035 - vel[i] * .055 + empurrao * (.014 + i * .002); ang[i] = gsap.utils.clamp(-9, 9, ang[i] + vel[i]);
        }
        empurrao *= .86;
      }
      pratos.forEach(function (p, i) { p.style.rotate = ang[i].toFixed(3) + 'deg'; });
    });
    gsap.from('[data-trave]', { scaleX: 0, duration: 1.8, ease: 'expo.inOut', scrollTrigger: { trigger: '.metodo', start: 'top 55%', once: true } });
    gsap.from(pratos, { yPercent: -125, duration: 1.5, stagger: .12, ease: 'back.out(1.1)', scrollTrigger: { trigger: '.metodo', start: 'top 45%', once: true } });
    /* teclado: a seta anda pela trave */
    $('[data-rolo]').addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (d) { e.preventDefault(); lenis ? lenis.scrollTo(scrollY + d * 420) : scrollBy(0, d * 420); }
    });
    $('[data-rolo]').addEventListener('scroll', function () { this.scrollLeft = 0; });
  })();

  /* 6. Triagem: a ficha pousa na mesa */
  gsap.from('.ficha__papel', { rotationX: -58, rotationZ: 7, y: 170, transformOrigin: '50% 100%', ease: 'power2.out', scrollTrigger: { trigger: '.triagem__grade', start: 'top 95%', end: 'top 35%', scrub: .6 } });

  /* 7. Janelas: a foto abre pelo recorte e corre por dentro */
  $$('[data-janela]').forEach(function (j, i) {
    gsap.fromTo(j, { clipPath: i ? 'inset(100% 0 0 0)' : 'inset(0 0 0 100%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6, ease: 'expo.inOut', scrollTrigger: { trigger: '.sobre__grade', start: 'top 68%', once: true } });
    gsap.fromTo($('img', j), { scale: 1.18, yPercent: -5 }, { scale: 1.06, yPercent: 3, ease: 'none', scrollTrigger: { trigger: j, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  /* 9. Contato: a fachada se abre como a porta do escritório */
  gsap.fromTo('[data-porta]', { clipPath: 'inset(16% 34% 0% 34%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: '[data-porta]', start: 'top 92%', end: 'top 8%', scrub: true } });
  gsap.fromTo('[data-porta] img', { yPercent: -10 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '[data-porta]', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.from('[data-rodape] span', { yPercent: 105, stagger: .06, ease: 'power2.out', scrollTrigger: { trigger: '.rodape', start: 'top bottom', end: 'bottom bottom', scrub: .5 } });

  /* Botões principais puxados pelo ponteiro */
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) $$('.botao--ouro,.botao--tinta').forEach(function (b) {
    var x = gsap.quickTo(b, 'x', { duration: .5, ease: 'power3' }), y = gsap.quickTo(b, 'y', { duration: .5, ease: 'power3' });
    b.addEventListener('pointermove', function (e) { var r = b.getBoundingClientRect(); x((e.clientX - r.left - r.width / 2) * .16); y((e.clientY - r.top - r.height / 2) * .25); });
    b.addEventListener('pointerleave', function () { x(0); y(0); });
  });

  if (document.fonts) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
  addEventListener('load', function () {
    ScrollTrigger.refresh();
    if (location.hash.length > 1 && $(location.hash)) rolarPara($(location.hash));
  });
})();
