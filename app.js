(() => {
  const header = document.getElementById('site-header');
  const hero = document.getElementById('top');
  const heroPhone = document.getElementById('hero-phone-stage');
  const heroLayers = Array.from(document.querySelectorAll('.hero-layer'));
  const revealCards = Array.from(document.querySelectorAll('.reveal-card'));
  const phoneFrames = Array.from(document.querySelectorAll('.phone-visual-frame'));

  const midBand = document.querySelector('.world-mid-band');
  const midBgImg = document.querySelector('.world-mid-img');
  const footerBand = document.querySelector('.world-footer-band');
  const footerBgImg = document.querySelector('.world-footer-bg img');

  const faqItems = Array.from(document.querySelectorAll('.faq-item'));

  // Smooth fade-in reveal for crisp full-res Hero layers (no ugly strip decoding)
  document.querySelectorAll('.hero-layer img').forEach((img) => {
    const show = () => img.classList.add('is-ready');
    if (img.complete && img.naturalWidth > 0) {
      show();
    } else {
      img.addEventListener('load', show, { once: true });
      img.addEventListener('error', show, { once: true });
    }
  });

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  let pointerTargetX = 0;
  let pointerTargetY = 0;
  let pointerX = 0;
  let pointerY = 0;

  // True frame-rate-independent smooth wheel scroll (identical silk feel on 60Hz, 120Hz, 144Hz)
  let targetScrollY = window.scrollY;
  let smoothScrollY = window.scrollY;
  let wheelActive = false;
  let lastFrameTime = 0;
  let rafLoop = null;

  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const clamp01 = (v) => clamp(v, 0, 1);
  const lerp = (a, b, t) => a + (b - a) * t;
  const maxScroll = () => Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

  // Smooth interruptible FAQ accordion
  faqItems.forEach((item) => {
    const btn = item.querySelector('.faq-trigger');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const willOpen = !item.classList.contains('is-open');
      item.classList.toggle('is-open', willOpen);
      btn.setAttribute('aria-expanded', String(willOpen));
    });
  });

  // Smooth card reveal on scroll
  if (reducedMotion) {
    revealCards.forEach((c) => c.classList.add('is-in'));
  } else {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 }
    );
    revealCards.forEach((c) => io.observe(c));
  }

  // Gentle, refined multi-layer parallax (~2.5x softer than before)
  function applySceneTransforms(y) {
    const heroH = Math.max(hero.offsetHeight, 1);
    const p = clamp01(y / heroH);
    const mob = window.innerWidth <= 768 ? 0.5 : 1;

    heroLayers.forEach((layer) => {
      if (layer.classList.contains('hero-layer--sky')) {
        layer.style.transform = `translate3d(0, ${(p * 46 * mob).toFixed(1)}px, 0) scale(${(1.02 + p * 0.025 * mob).toFixed(4)})`;
      } else if (layer.classList.contains('hero-layer--clouds')) {
        layer.style.transform = `translate3d(0, ${(-p * 24 * mob).toFixed(1)}px, 0)`;
      } else if (layer.classList.contains('hero-layer--bot-left')) {
        layer.style.transform = `translate3d(${(-p * 46 * mob).toFixed(1)}px, ${(p * 22 * mob).toFixed(1)}px, 0)`;
      } else if (layer.classList.contains('hero-layer--bot-right')) {
        layer.style.transform = `translate3d(${(p * 46 * mob).toFixed(1)}px, ${(p * 22 * mob).toFixed(1)}px, 0)`;
      } else if (layer.classList.contains('hero-layer--top-left')) {
        layer.style.transform = `translate3d(${(-p * 30 * mob).toFixed(1)}px, ${(-p * 18 * mob).toFixed(1)}px, 0)`;
      } else if (layer.classList.contains('hero-layer--top-right')) {
        layer.style.transform = `translate3d(${(p * 30 * mob).toFixed(1)}px, ${(-p * 18 * mob).toFixed(1)}px, 0)`;
      }
    });

    if (heroPhone) {
      heroPhone.style.transform = `translate3d(0, ${(p * 18 * mob).toFixed(1)}px, 0)`;
    }

    if (midBand && midBgImg) {
      const rect = midBand.getBoundingClientRect();
      const midProgress = clamp01(-rect.top / Math.max(midBand.offsetHeight - window.innerHeight, 1));
      const midShift = (midProgress - 0.5) * -56 * mob;
      midBgImg.style.transform = `translate3d(0, ${midShift.toFixed(1)}px, 0) scale(1.1)`;
    }

    const vh = window.innerHeight;
    phoneFrames.forEach((frame) => {
      const r = frame.getBoundingClientRect();
      if (r.bottom < -120 || r.top > vh + 120) return;
      const centerRatio = (r.top + r.height * 0.5 - vh * 0.5) / vh;
      const drift = centerRatio * -10 * mob;
      frame.style.transform = `translate3d(0, ${drift.toFixed(1)}px, 0)`;
    });

    if (footerBand && footerBgImg) {
      const fRect = footerBand.getBoundingClientRect();
      const fProgress = clamp01((vh - fRect.top) / Math.max(fRect.height + vh, 1));
      const fShift = (fProgress - 0.5) * -44 * mob;
      footerBgImg.style.transform = `translate3d(0, ${fShift.toFixed(1)}px, 0) scale(1.08)`;
    }
  }

  function tick(now) {
    if (reducedMotion) {
      header.classList.toggle('is-scrolled', window.scrollY > 28);
      rafLoop = null;
      return;
    }

    const dt = lastFrameTime ? Math.min((now - lastFrameTime) / 1000, 0.05) : 1 / 60;
    lastFrameTime = now;
    // Frame-rate-independent silky damping (feels luxurious on 60Hz, 120Hz, 144Hz alike)
    const scrollAlpha = 1 - Math.exp(-dt * 5.2);
    const pointerAlpha = 1 - Math.exp(-dt * 4.2);

    if (wheelActive) {
      targetScrollY = clamp(targetScrollY, 0, maxScroll());
      smoothScrollY = lerp(smoothScrollY, targetScrollY, scrollAlpha);
      if (Math.abs(targetScrollY - smoothScrollY) < 0.35) {
        smoothScrollY = targetScrollY;
        wheelActive = false;
      }
      window.scrollTo(0, smoothScrollY);
    } else {
      smoothScrollY = lerp(smoothScrollY, window.scrollY, Math.min(1, scrollAlpha * 1.6));
      targetScrollY = window.scrollY;
    }

    header.classList.toggle('is-scrolled', window.scrollY > 28);
    if (finePointer && window.innerWidth > 900) {
      applySceneTransforms(smoothScrollY);
    }

    pointerX = lerp(pointerX, pointerTargetX, pointerAlpha);
    pointerY = lerp(pointerY, pointerTargetY, pointerAlpha);

    if (finePointer && smoothScrollY < hero.offsetHeight * 0.95) {
      heroLayers.forEach((layer) => {
        const depth = parseFloat(layer.dataset.depth || '0.5');
        const img = layer.querySelector('img');
        if (img) {
          img.style.transform = `translate3d(${(pointerX * 6 * depth).toFixed(1)}px, ${(pointerY * 4 * depth).toFixed(1)}px, 0)`;
        }
      });
    }

    const scrollSettled = !wheelActive && Math.abs(window.scrollY - smoothScrollY) < 0.35;
    const pointerSettled = Math.abs(pointerTargetX - pointerX) < 0.002 && Math.abs(pointerTargetY - pointerY) < 0.002;

    if (!scrollSettled || !pointerSettled) {
      rafLoop = requestAnimationFrame(tick);
    } else {
      smoothScrollY = window.scrollY;
      lastFrameTime = 0;
      rafLoop = null;
    }
  }

  function requestTick() {
    if (!rafLoop) {
      lastFrameTime = 0;
      rafLoop = requestAnimationFrame(tick);
    }
  }

  // Soft mouse-wheel inertia (desktop only)
  if (finePointer && !reducedMotion) {
    window.addEventListener(
      'wheel',
      (e) => {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        const delta = e.deltaMode === 1 ? e.deltaY * 32 : e.deltaMode === 2 ? e.deltaY * window.innerHeight : e.deltaY;
        if (!wheelActive) {
          smoothScrollY = window.scrollY;
          targetScrollY = window.scrollY;
        }
        targetScrollY = clamp(targetScrollY + delta * 0.95, 0, maxScroll());
        wheelActive = true;
        e.preventDefault();
        requestTick();
      },
      { passive: false }
    );

    window.addEventListener(
      'pointermove',
      (e) => {
        pointerTargetX = (e.clientX / window.innerWidth - 0.5) * 2;
        pointerTargetY = (e.clientY / window.innerHeight - 0.5) * 2;
        requestTick();
      },
      { passive: true }
    );
  }

  // Use the same silky inertia for in-page anchor links
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const id = link.getAttribute('href');
      if (!id || id.length <= 1) return;
      const target = document.querySelector(id);
      if (!target) return;
      if (finePointer && !reducedMotion) {
        e.preventDefault();
        const top = target.getBoundingClientRect().top + window.scrollY - 64;
        smoothScrollY = window.scrollY;
        targetScrollY = clamp(top, 0, maxScroll());
        wheelActive = true;
        requestTick();
      }
    });
  });

  window.addEventListener(
    'keydown',
    (e) => {
      if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', 'Space'].includes(e.code)) {
        wheelActive = false;
      }
    },
    { passive: true }
  );

  window.addEventListener(
    'scroll',
    () => {
      if (!wheelActive) {
        targetScrollY = window.scrollY;
      }
      requestTick();
    },
    { passive: true }
  );

  window.addEventListener('resize', requestTick, { passive: true });

  header.classList.toggle('is-scrolled', window.scrollY > 28);
  if (!reducedMotion) applySceneTransforms(smoothScrollY);

  // Clean RU / EN language switcher
  const langBtn = document.getElementById('lang-toggle');
  if (langBtn) {
    const I18N = {
      en: {
        page_title: 'Unico — Offline Cosmetic INCI Scanner for Android',
        nav_features: 'Features',
        nav_faq: 'FAQ',
        nav_download: 'Download',
        nav_privacy: 'Privacy',
        hero_title: 'Decode cosmetic labels in a second',
        hero_sub: 'Point your camera at the back of any bottle, check ingredients for your skin type, and catch routine conflicts. Works 100% offline.',
        btn_rustore: 'Get on RuStore',
        btn_gp: 'Google Play · Soon',
        btn_apk: 'Download .apk',
        hero_cam_badge: 'Detected: 9 ingredients',
        hero_cam_cta: 'Analyze formula',
        manifesto_title: 'Understand every formula<br />before you buy',
        manifesto_sub: 'Local database of 30,000+ <span translate="no">INCI</span> ingredients, routine conflict check, and personal stop-list with zero accounts.',
        c1_title: 'Clear <span translate="no">INCI</span> breakdown',
        c1_desc: 'Unico reads the ingredient list straight off the bottle and explains each role in plain words. Helpful actives, potential irritants, and your personal stop-list stand out immediately.',
        c1_meta: '30,000+ ingredients stored locally so it works even with no signal in stores',
        c2_title: 'Routine conflict protection',
        c2_desc: 'The app checks every new product against your current shelf and suggests which actives to split between morning and evening or alternate by day.',
        c2_meta: 'Protects your skin barrier from overlapping acids, drying alcohols, and retinoids',
        c3_title: 'Side-by-side comparison',
        c3_desc: 'Scan two bottles back-to-back to see only the real differences on one calm screen and pick the gentler option for your skin.',
        c3_meta: 'Save only the products that actually fit your routine',
        closing_title: 'Check your skincare with <span translate="no">Unico</span>',
        closing_sub: 'Free offline ingredient scanner with zero sign-ups and no ads. Download the app and build a calm, compatible routine.',
        faq_title: 'Frequently asked questions',
        faq1_q: 'Does Unico work without an internet connection?',
        faq1_a: 'Yes. Camera text recognition and the entire 30,000+ <span translate="no">INCI</span> database live right on your phone. It works reliably even in stores with poor signal or in airplane mode.',
        faq2_q: 'Are photos or ingredient lists uploaded to a server?',
        faq2_a: 'No. Unico has no accounts, no cloud servers, and no third-party analytics. Camera text is processed locally on your device, and your shelf stays strictly on your phone.',
        faq3_q: 'How does routine conflict checking work?',
        faq3_a: 'Unico compares the actives in a new product against your saved shelf and flags clashing combinations, such as strong acids with retinol, so you can space them out safely.',
        faq4_q: 'Can I paste an ingredient list from an online store?',
        faq4_a: 'Yes. Copy the INCI list from any product page and paste it into Unico to get the exact same breakdown before ordering.',
        footer_tag: 'Offline cosmetic ingredient scanner and routine compatibility checker. Calm choices with no internet and no accounts.',
        f_col1: 'Sections',
        f_breakdown: 'Breakdown & conflicts',
        f_faq: 'FAQ',
        f_download: 'Download app',
        f_col2: 'Download & legal',
        f_apk: 'Direct .apk file',
        f_privacy: 'Privacy Policy',
        footer_copy: '© 2026 <span translate="no">Unico</span>. Informational reference tool, not medical advice.'
      }
    };

    // Snapshot original Russian text from DOM
    const ruText = {};
    const ruHtml = {};
    const ruTitle = document.title;
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      ruText[el.dataset.i18n] = el.textContent;
    });
    document.querySelectorAll('[data-i18n-html]').forEach((el) => {
      ruHtml[el.dataset.i18nHtml] = el.innerHTML;
    });

    function applyLang(lang) {
      const isEn = lang === 'en';
      document.documentElement.lang = isEn ? 'en' : 'ru';
      document.title = isEn ? I18N.en.page_title : ruTitle;
      langBtn.textContent = isEn ? 'RU' : 'EN';
      langBtn.setAttribute('aria-label', isEn ? 'Switch language to Russian' : 'Переключить язык на английский');

      document.querySelectorAll('[data-i18n]').forEach((el) => {
        const key = el.dataset.i18n;
        if (isEn && I18N.en[key]) el.textContent = I18N.en[key];
        else if (!isEn && ruText[key]) el.textContent = ruText[key];
      });
      document.querySelectorAll('[data-i18n-html]').forEach((el) => {
        const key = el.dataset.i18nHtml;
        if (isEn && I18N.en[key]) el.innerHTML = I18N.en[key];
        else if (!isEn && ruHtml[key]) el.innerHTML = ruHtml[key];
      });
      try { localStorage.setItem('unico_lang', lang); } catch (_) {}
    }

    let currentLang = 'ru';
    try {
      const saved = localStorage.getItem('unico_lang');
      if (saved === 'en' || saved === 'ru') currentLang = saved;
    } catch (_) {}
    if (currentLang === 'en') applyLang('en');

    langBtn.addEventListener('click', () => {
      currentLang = currentLang === 'ru' ? 'en' : 'ru';
      applyLang(currentLang);
    });
  }
})();
