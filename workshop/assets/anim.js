/* Camada de movimento (GSAP + ScrollTrigger).

   LINGUAGEM DE MOVIMENTO (uma só, vale pra página inteira)
   - Personalidade: Premium/Corporate. Sem overshoot, sem quique.
   - Curva: expo.out para entrar (desacelera e assenta). Saídas: power2.in e curtas.
   - Unidade de tempo: 0,4s. Entradas de 0,6 a 0,9s; só a abertura do hero passa disso.
   - Cascata: 50 a 70ms entre irmãos. Deslocamento: até 24px (o hero, até 28px).
   - Só transform e opacity animam. Nada de layout, clip-path nem letter-spacing por quadro.
   - Um momento de destaque: a ABERTURA DO HERO. O resto é entrada discreta.
   - prefers-reduced-motion: em CAMADAS. Some deslocamento, máscara de palavras e paralaxe;
     ficam fades curtos (até 0,2s). Muda ao vivo, sem recarregar. */
(function () {
  var root = document.documentElement;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  // ---------- sem GSAP: tudo visível, entradas simples por CSS ----------
  if (!window.gsap || !window.ScrollTrigger) {
    root.classList.add('anim-off');
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var els = $$('.rv');
    if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } });
    }, { threshold: .12, rootMargin: '0px 0px -6% 0px' });
    els.forEach(function (el) { io.observe(el); });
    return;
  }

  root.classList.add('gx');
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });   // barra de endereço do celular não recalcula tudo
  gsap.defaults({ ease: 'expo.out' });

  // ---------- separa título em palavras (cada uma numa máscara) ----------
  var PUNCT = /^[.,;:!?…”"')]+$/;
  function mk(node, text) {
    var o = document.createElement('span'); o.className = 'w';
    var i = document.createElement('span'); i.className = 'wi';
    if (node) i.appendChild(node); else i.textContent = text;
    o.appendChild(i); return o;
  }
  function splitWords(el) {
    var frag = document.createDocumentFragment(), last = null;
    Array.prototype.slice.call(el.childNodes).forEach(function (n) {
      if (n.nodeType === 3) {
        n.textContent.split(/([ \t\n]+)/).forEach(function (t) {
          if (!t) return;
          if (/^[ \t\n]+$/.test(t)) { frag.appendChild(document.createTextNode(' ')); last = null; return; }
          if (last && PUNCT.test(t)) { last.querySelector('.wi').appendChild(document.createTextNode(t)); return; }
          last = mk(null, t); frag.appendChild(last);
        });
      } else if (n.nodeType === 1) {
        // elemento (ex.: <em>) com várias palavras: cada palavra ganha a própria máscara, mantendo o elemento
        var words = n.textContent.split(/([ \t\n]+)/);
        if (words.filter(function (w) { return w && !/^[ \t\n]+$/.test(w); }).length > 1) {
          words.forEach(function (t) {
            if (!t) return;
            if (/^[ \t\n]+$/.test(t)) { frag.appendChild(document.createTextNode(' ')); last = null; return; }
            var clone = n.cloneNode(false); clone.textContent = t;
            last = mk(clone); frag.appendChild(last);
          });
        } else { last = mk(n); frag.appendChild(last); }
      }
    });
    el.textContent = ''; el.appendChild(frag);
    return $$('.wi', el);
  }
  var HEADS = '.hero h1, .expo h2, .real h2, .topics h2, .fit h2, .who h2, .faqs h2, .final h2';
  $$(HEADS).forEach(function (h) { h._w = splitWords(h); });

  // fontes carregadas antes de abrir o hero (evita troca de fonte no meio da animação)
  var fontsReady = Promise.race([
    (document.fonts && document.fonts.ready) || Promise.resolve(),
    new Promise(function (r) { setTimeout(r, 1200); })
  ]);

  var mm = gsap.matchMedia();
  mm.add({
    move: '(prefers-reduced-motion: no-preference)',
    calm: '(prefers-reduced-motion: reduce)',
    wide: '(min-width: 861px)'
  }, function (ctx) {
    var move = ctx.conditions.move, wide = ctx.conditions.wide;
    var dur = function (n) { return move ? n : .2; };         // calm: tudo vira fade curto
    var gap = function (n) { return move ? n : .03; };
    var off = function (n) { return move ? n : 0; };          // calm: sem deslocamento

    // =========== ABERTURA DO HERO (o momento de destaque) ===========
    var h1 = $('.hero h1'), words = h1._w;
    var heroParts = ['.hero-figure img', '.topbar .wrap', '.hero .hero-name', '.hero h1', '.hero .hero-lead', '.hero .chip', '#inscricao'];
    var intro = gsap.timeline({ paused: true, defaults: { ease: 'expo.out' } });

    if (move) {
      gsap.set(h1, { autoAlpha: 1 });
      gsap.set(words, { yPercent: 118 });
      intro
        .fromTo('.hero-figure img', { autoAlpha: 0, xPercent: 2.5 }, { autoAlpha: 1, xPercent: 0, duration: 1.2 }, 0)
        .fromTo('.topbar .wrap', { autoAlpha: 0, y: -12 }, { autoAlpha: 1, y: 0, duration: .6 }, .05)
        .fromTo('.hero .hero-name', { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: .6 }, .15)
        .to(words, { yPercent: 0, duration: .9, stagger: .045 }, .3)
        .fromTo('.hero .hero-lead', { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: .6 }, .7)
        .fromTo('.hero .chip', { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: .6, stagger: .06 }, .85)
        .fromTo('#inscricao', { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: .7 }, 1)
        .add(function () {   // libera as camadas depois da entrada (60fps: nada de transform sobrando)
          gsap.set(words, { clearProps: 'transform' });
          gsap.set(['.topbar .wrap', '.hero .hero-name', '.hero .hero-lead', '.hero .chip', '#inscricao'], { clearProps: 'transform' });
        });
    } else {
      intro.fromTo(heroParts, { autoAlpha: 0 }, { autoAlpha: 1, duration: .2, stagger: .04 }, 0);
    }
    fontsReady.then(function () { intro.play(); });

    // paralaxe leve na foto: só desktop e só com movimento permitido (nível 1 de vestibular)
    if (move && wide) {
      gsap.to('.hero-figure img', { yPercent: 5, ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: .5 } });
    }

    // =========== helpers de entrada por scroll ===========
    function onceAt(trigger, fn, start) {
      ScrollTrigger.create({ trigger: trigger, start: start || 'top 86%', once: true, onEnter: fn });
    }
    function headline(sel) {
      $$(sel).forEach(function (h) {
        var w = h._w;
        if (move) {
          gsap.set(w, { yPercent: 118 });
          onceAt(h, function () {
            gsap.to(w, { yPercent: 0, duration: .9, stagger: .04, onComplete: function () { gsap.set(w, { clearProps: 'transform' }); } });
          });
        } else {
          gsap.set(h, { autoAlpha: 0 });
          onceAt(h, function () { gsap.to(h, { autoAlpha: 1, duration: .2 }); });
        }
      });
    }
    function rise(sel, d) {
      $$(sel).forEach(function (el) {
        gsap.set(el, { autoAlpha: 0, y: off(d || 24) });
        onceAt(el, function () { gsap.to(el, { autoAlpha: 1, y: 0, duration: dur(.8), clearProps: 'transform' }); }, 'top 90%');
      });
    }
    function batch(sel, d, s) {
      var els = $$(sel); if (!els.length) return;
      gsap.set(els, { autoAlpha: 0, y: off(d || 24) });
      ScrollTrigger.batch(els, {
        start: 'top 90%', once: true,
        onEnter: function (b) { gsap.to(b, { autoAlpha: 1, y: 0, duration: dur(.7), stagger: gap(s || .06), overwrite: true, clearProps: 'transform' }); }
      });
    }

    // =========== SEÇÕES (entradas discretas) ===========
    headline('.expo h2, .real h2, .topics h2, .fit h2, .who h2, .faqs h2, .final h2');
    rise('.expo p');
    rise('.real p');
    batch('.fit li', 24, .07);
    rise('.topics .head p', 16);
    batch('.topics .card', 28, .07);
    rise('.who .stage', 28);
    batch('.who .bio .name, .who .bio .roles, .who .bio .years', 18, .08);
    batch('details', 16, .06);
    rise('.final .lead', 16);
    rise('.final .signup', 24);
  });

  // fontes e imagens mudam as medidas: recalcula os gatilhos
  var refresh = function () { ScrollTrigger.refresh(); };
  window.addEventListener('load', refresh);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(refresh);
})();
