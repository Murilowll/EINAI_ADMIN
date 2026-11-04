/* Formulário (validação, estado de envio, confirmação) e botão fixo do celular. */
(function () {
  var root = document.documentElement;
  var reduce = function () { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; };
  var animated = function () { return root.classList.contains('gx') && window.gsap; };

  function maskPhone(v) {
    v = v.replace(/\D/g, '').slice(0, 11);
    if (v.length > 6) return '(' + v.slice(0, 2) + ') ' + v.slice(2, v.length - 4) + '-' + v.slice(-4);
    if (v.length > 2) return '(' + v.slice(0, 2) + ') ' + v.slice(2);
    return v;
  }

  // Envia a inscrição ao CRM ADM da EINAI (assets/crm.js, coleção workshop_inscricoes).
  // A tela de carregamento e a de erro estão ligadas a esta promessa.
  function sendSignup(data) {
    if (!window.EINAI_CRM) return Promise.reject(new Error('crm indisponível'));
    return window.EINAI_CRM.enviar(data);
  }

  // erro: tremida curta no campo (só com movimento permitido)
  function shake(el) {
    if (animated() && !reduce()) {
      gsap.fromTo(el, { x: -7 }, { x: 0, duration: .5, ease: 'elastic.out(1,.4)', clearProps: 'transform' });
    }
  }

  document.querySelectorAll('[data-signup]').forEach(function (form) {
    var box = form.closest('.signup'), err = box.querySelector('.err'), done = box.querySelector('.done');
    var nome = form.querySelector('[name=nome]'), zap = form.querySelector('[name=whatsapp]');
    var btn = form.querySelector('.btn'), label = btn.querySelector('.t'), original = label.textContent;

    zap.addEventListener('input', function () { zap.value = maskPhone(zap.value); });
    [nome, zap].forEach(function (i) {
      i.addEventListener('input', function () { i.removeAttribute('aria-invalid'); err.textContent = ''; });
    });

    function finish() {
      var show = function () {
        document.querySelectorAll('.signup').forEach(function (s) { s.classList.add('is-done'); });
        if (animated()) {
          // opacity (e não autoAlpha): o elemento precisa seguir focável enquanto aparece
          gsap.fromTo(done, { opacity: 0, y: reduce() ? 0 : 20 }, { opacity: 1, y: 0, duration: reduce() ? .2 : .6, ease: 'expo.out', clearProps: 'transform' });
        }
        done.focus();
      };
      // sai o formulário (ease-in, curto), depois entra a confirmação (ease-out)
      if (animated()) {
        gsap.to(box.querySelectorAll('.formbar,.micro,.err'), { autoAlpha: 0, y: reduce() ? 0 : -8, duration: .2, ease: 'power2.in', onComplete: show });
      } else { show(); }
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      nome.removeAttribute('aria-invalid'); zap.removeAttribute('aria-invalid'); err.textContent = '';
      var digits = zap.value.replace(/\D/g, '');
      if (nome.value.trim().length < 2) {
        nome.setAttribute('aria-invalid', 'true'); err.textContent = 'Escreve seu nome pra gente te encontrar na lista.';
        shake(nome.parentNode); nome.focus(); return;
      }
      if (digits.length < 10) {
        zap.setAttribute('aria-invalid', 'true'); err.textContent = 'Confere o WhatsApp: precisa do DDD e do número.';
        shake(zap.parentNode); zap.focus(); return;
      }
      // carregando: o botão vira spinner no lugar, sem trocar de objeto
      btn.setAttribute('aria-busy', 'true'); btn.disabled = true; label.textContent = 'Enviando…';
      sendSignup({ nome: nome.value.trim(), whatsapp: digits }).then(finish, function () {
        btn.disabled = false; btn.removeAttribute('aria-busy'); label.textContent = original;
        err.textContent = 'Não deu pra enviar agora. Tenta de novo em instantes.';
      });
    });
  });

  // botão fixo no celular: aparece depois do hero, some perto do formulário final
  var sticky = document.getElementById('sticky'), hero = document.getElementById('topo'), fin = document.getElementById('inscricao-final');
  if (sticky && hero && fin) {
    var link = sticky.querySelector('a');
    var toggle = function () {
      var on = hero.getBoundingClientRect().bottom < 0 && fin.getBoundingClientRect().top > window.innerHeight * 0.6;
      sticky.classList.toggle('on', on); link.tabIndex = on ? 0 : -1;
    };
    window.addEventListener('scroll', toggle, { passive: true }); toggle();
  }
})();

// desktop: o topo da cabeça do Anderson fica na altura do topo do bloco de texto (o nome do workshop).
// A altura do texto muda com o tamanho da tela, então o enquadramento da foto é calculado, não fixo.
(function () {
  var fig = document.querySelector('.hero-figure');
  var img = fig && fig.querySelector('img');
  var h1 = document.querySelector('.hero .hero-name') || document.querySelector('.hero h1');
  if (!img || !h1) return;
  var HEAD = 0.1356;   // topo da cabeça na foto, como fração da altura dela
  function alinhaCabeca() {
    if (window.innerWidth <= 860) { img.style.objectPosition = ''; fig.style.transform = ''; return; }
    var nw = img.naturalWidth, nh = img.naturalHeight;
    if (!nw) return;
    fig.style.transform = '';   // mede sem o deslocamento da rodada anterior
    var fr = fig.getBoundingClientRect();
    var rh = nh * Math.max(fr.width / nw, fr.height / nh);   // altura da foto renderizada (object-fit: cover)
    var folga = rh - fr.height;
    if (folga <= 0) return;
    var fs = parseFloat(getComputedStyle(h1).fontSize);
    var alvo = h1.getBoundingClientRect().top + fs * 0.16 - fr.top;   // topo das maiúsculas da 1ª linha
    var bruto = (HEAD * rh - alvo) / folga;
    var p = Math.max(0, Math.min(1, bruto));
    img.style.objectPosition = '50% ' + (p * 100).toFixed(2) + '%';
    // quando a foto já está no limite (de cima ou de baixo) e a cabeça ainda não alcança o topo do texto,
    // desloca a figura inteira: desce se a cabeça sobra acima, sobe se ficou abaixo
    var sobra = bruto < 0 ? -bruto * folga : bruto > 1 ? -(bruto - 1) * folga : 0;
    fig.style.transform = sobra ? 'translateY(' + Math.round(sobra) + 'px)' : '';
  }
  window.alinhaCabeca = alinhaCabeca;
  if (img.complete) alinhaCabeca(); else img.addEventListener('load', alinhaCabeca);
  window.addEventListener('resize', alinhaCabeca);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(alinhaCabeca);
  window.addEventListener('load', alinhaCabeca);
})();
