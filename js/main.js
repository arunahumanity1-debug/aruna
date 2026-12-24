/**
 * ============================================================================
 * ARUNA • Full-Screen Slide Deck Engine (100vw × 100dvh, 1 Screen = 1 Page)
 * 1. Hydrate official public links from js/config.js
 * 2. 5-Phase Cinematic Preloader (@template-loading)
 * 3. Full-Screen 6-Slide Engine (Wheel, Touch Swipe, Keyboard, Nav & Rail)
 *    - Anti-skip isAnimating lock + trackpad momentum cooldown
 *    - Smart internal-scroll boundary detection for shorter/mobile screens
 *    - Exact @transisi-web GPU transform/opacity choreography + Cloud Descent
 * 4. Interactive 5-Program Split Selector (Page 3)
 * 5. Mobile Drawer & Accessible LPJ Audit Modal
 * ============================================================================
 */

(function () {
  'use strict';

  // Strictly prevent browser from restoring previous scroll position on reload
  if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
  }
  window.scrollTo(0, 0);

  const cfg = window.ARUNA_CONFIG || {};
  let preloaderActive = false;
  let activeSlidePage = 1;

  /* ------------------------------------------------------------------------
     1. Hydrate Official Public Links
     ------------------------------------------------------------------------ */
  function hydrateFromConfig() {
    if (!cfg) return;

    document.querySelectorAll('[data-transparency-link]').forEach((el) => {
      if (cfg.transparency?.portalUrl) el.href = cfg.transparency.portalUrl;
    });

    if (cfg.contact) {
      const subject = encodeURIComponent('Pengajuan Kemitraan Strategis / CSR • ARUNA Yogyakarta');
      const body = encodeURIComponent(
        'Halo Tim Humas & Fundraising ARUNA Yogyakarta,\n\nKami tertarik menjajaki kemitraan strategis / CSR bersama ARUNA.\n\nNama Instansi/Perusahaan:\nTier Kemitraan yang Diminati (Platinum / Gold / Silver / In-Kind):\n\nTerima kasih.'
      );
      const templateHref = `mailto:${cfg.contact.email}?subject=${subject}&body=${body}`;

      document.querySelectorAll('[data-email-link]').forEach((el) => {
        el.href = el.hasAttribute('data-email-template') ? templateHref : `mailto:${cfg.contact.email}`;
      });
      document.querySelectorAll('[data-email-text]').forEach((el) => {
        el.textContent = cfg.contact.email;
      });
      document.querySelectorAll('[data-ig-link]').forEach((el) => {
        el.href = cfg.contact.instagramUrl;
      });
      document.querySelectorAll('[data-ig-text]').forEach((el) => {
        el.textContent = cfg.contact.instagramHandle;
      });
    }
  }

  /* ------------------------------------------------------------------------
     2. Cinematic 5-Phase Preloader (@template-loading)
     ------------------------------------------------------------------------ */
  function initPreloader() {
    const preloader = document.getElementById('aruna-preloader');
    if (!preloader) return;

    const STORAGE_KEY = 'aruna_preloader_seen';
    let timers = [];

    const clearTimers = () => {
      timers.forEach((id) => clearTimeout(id));
      timers = [];
    };

    const isReload = (() => {
      try {
        const nav = performance.getEntriesByType('navigation')[0];
        return nav && nav.type === 'reload';
      } catch {
        return false;
      }
    })();

    const forceIntro = new URLSearchParams(window.location.search).get('intro') === '1';
    let alreadySeen = false;
    try {
      alreadySeen = sessionStorage.getItem(STORAGE_KEY) === '1';
    } catch {
      alreadySeen = false;
    }

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const skyEl = document.getElementById('atmo-sky');
    const watermarkEl = document.getElementById('hero-watermark');
    const heroSlideEl = document.getElementById('beranda');
    const heroCueEl = heroSlideEl ? heroSlideEl.querySelector('.hero-scroll-cue') : null;
    const getHeroRevealEls = () =>
      heroSlideEl ? Array.from(heroSlideEl.querySelectorAll('[data-stagger]')) : [];

    const prepHeroHidden = () => {
      const heroEls = getHeroRevealEls();
      if (prefersReduced || !window.gsap) {
        if (skyEl) skyEl.style.transform = 'translate3d(0, 0, 0) scale(1)';
        return;
      }
      if (skyEl) {
        window.gsap.set(skyEl, { scale: 1.06, x: 0, y: 0, transformOrigin: 'center center', force3D: true });
      }
      if (watermarkEl) {
        window.gsap.set(watermarkEl, { xPercent: -50, yPercent: -50, x: 0, y: 18, opacity: 0, force3D: true });
      }
      if (heroEls.length) {
        window.gsap.set(heroEls, { x: 0, y: 18, opacity: 0, force3D: true });
      }
      if (heroCueEl) {
        window.gsap.set(heroCueEl, { xPercent: -50, x: 0, y: 14, opacity: 0, force3D: true });
      }
    };

    const animateHeroEntrance = () => {
      const heroEls = getHeroRevealEls();
      if (prefersReduced || !window.gsap) {
        if (skyEl) skyEl.style.transform = 'translate3d(0, 0, 0) scale(1)';
        if (watermarkEl) {
          watermarkEl.style.opacity = '1';
          watermarkEl.style.transform = 'translate3d(-50%, -50%, 0)';
        }
        heroEls.forEach((el) => {
          el.style.opacity = '1';
          el.style.transform = '';
        });
        if (heroCueEl) {
          heroCueEl.style.opacity = '1';
          heroCueEl.style.transform = 'translateX(-50%)';
        }
        return;
      }

      if (skyEl) {
        window.gsap.fromTo(
          skyEl,
          { scale: 1.06, x: 0, y: 0, transformOrigin: 'center center', force3D: true },
          { scale: 1, x: 0, y: 0, transformOrigin: 'center center', duration: 1.65, ease: 'power2.out', force3D: true, overwrite: 'auto' }
        );
      }
      if (watermarkEl) {
        window.gsap.fromTo(
          watermarkEl,
          { xPercent: -50, yPercent: -50, x: 0, y: 18, opacity: 0, force3D: true },
          { xPercent: -50, yPercent: -50, x: 0, y: 0, opacity: 1, duration: 0.78, ease: 'power3.out', force3D: true, overwrite: 'auto' }
        );
      }
      if (heroEls.length) {
        window.gsap.fromTo(
          heroEls,
          { x: 0, y: 18, opacity: 0, force3D: true },
          {
            x: 0,
            y: 0,
            opacity: 1,
            duration: 0.75,
            stagger: 0.06,
            ease: 'power3.out',
            force3D: true,
            clearProps: 'transform,opacity',
            overwrite: 'auto',
          }
        );
      }
      if (heroCueEl) {
        window.gsap.fromTo(
          heroCueEl,
          { xPercent: -50, x: 0, y: 14, opacity: 0, force3D: true },
          {
            xPercent: -50,
            x: 0,
            y: 0,
            opacity: 1,
            duration: 0.75,
            delay: 0.16,
            ease: 'power3.out',
            force3D: true,
            clearProps: 'transform,opacity',
            overwrite: 'auto',
          }
        );
      }
    };

    const unmountPreloader = () => {
      clearTimers();
      preloader.classList.add('is-exiting');
      preloaderActive = false;
      window.dispatchEvent(new Event('aruna:statechange'));

      // Start the straight-up vertical Hero reveal 200ms into the pure opacity preloader fade
      timers.push(setTimeout(animateHeroEntrance, prefersReduced ? 0 : 200));

      try {
        sessionStorage.setItem(STORAGE_KEY, '1');
      } catch {
        // Ignore storage errors
      }
      timers.push(
        setTimeout(() => {
          preloader.style.display = 'none';
          preloader.setAttribute('aria-hidden', 'true');
        }, prefersReduced ? 280 : 560)
      );
    };

    const playSequence = () => {
      clearTimers();
      preloaderActive = true;
      window.dispatchEvent(new Event('aruna:statechange'));
      preloader.style.display = 'flex';
      preloader.setAttribute('aria-hidden', 'false');
      preloader.className = 'preloader';
      prepHeroHidden();
      void preloader.offsetWidth;

      if (prefersReduced) {
        timers.push(setTimeout(unmountPreloader, 340));
        return;
      }

      timers.push(setTimeout(() => preloader.classList.add('phase-1-collapse'), 420));
      timers.push(setTimeout(() => preloader.classList.add('is-dark', 'phase-2'), 960));
      timers.push(setTimeout(() => preloader.classList.add('phase-3'), 1580));
      timers.push(
        setTimeout(() => {
          preloader.classList.remove('phase-2', 'phase-3', 'phase-1-collapse');
          preloader.classList.add('phase-4');
        }, 3220)
      );
      timers.push(setTimeout(unmountPreloader, 4180));
    };

    if (!alreadySeen || isReload || forceIntro) {
      playSequence();
    } else {
      preloader.style.display = 'none';
      preloader.setAttribute('aria-hidden', 'true');
      preloaderActive = false;
    }
  }

  /* ------------------------------------------------------------------------
     2a. Slide 1 Dual-Video Seamless Crossfade Loop (Zero Jump on Restart)
     - GPU-only opacity crossfade over the final 1.2s between videoA and videoB
     - Respects prefers-reduced-motion & pauses automatically on Slides 2-6
     ------------------------------------------------------------------------ */
  function initHeroSkyVideo() {
    const videoA = document.getElementById('atmo-sky-video-a');
    const videoB = document.getElementById('atmo-sky-video-b');
    if (!videoA || !videoB) return;

    const FADE_SEC = 1.2;
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    let activeVid = videoA;
    let standbyVid = videoB;
    let isCrossfading = false;
    let fadeFinishTimer = null;

    const safePlay = (vid) => {
      vid.muted = true;
      const p = vid.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          // Gracefully fall back to bg-aruna.jpg poster if autoplay is restricted
        });
      }
    };

    const clearFadeTimer = () => {
      if (fadeFinishTimer) {
        clearTimeout(fadeFinishTimer);
        fadeFinishTimer = null;
      }
    };

    const triggerCrossfade = () => {
      if (isCrossfading || motionQuery.matches || document.hidden || activeSlidePage !== 1) return;
      isCrossfading = true;

      const outgoing = activeVid;
      const incoming = standbyVid;

      try {
        incoming.currentTime = 0;
      } catch {
        // Ignore seek errors before metadata is ready
      }

      // Keep outgoing visible underneath (z-index: 1) while incoming fades 0 -> 1 on top (z-index: 2)
      outgoing.classList.remove('is-active');
      outgoing.classList.add('is-under');

      incoming.classList.remove('is-under', 'is-active');
      void incoming.offsetWidth;
      safePlay(incoming);
      incoming.classList.add('is-active');

      const fadeMs = Math.round(
        Math.min(FADE_SEC, outgoing.duration ? outgoing.duration * 0.45 : FADE_SEC) * 1000
      );

      clearFadeTimer();
      fadeFinishTimer = setTimeout(() => {
        outgoing.pause();
        outgoing.classList.remove('is-under', 'is-active');
        try {
          outgoing.currentTime = 0;
        } catch {
          // Ignore
        }
        activeVid = incoming;
        standbyVid = outgoing;
        isCrossfading = false;
        fadeFinishTimer = null;
      }, Math.max(400, fadeMs));
    };

    const onTimeUpdate = (e) => {
      const vid = e.currentTarget;
      if (vid !== activeVid || isCrossfading) return;
      const dur = vid.duration;
      if (!dur || !Number.isFinite(dur) || dur <= 0.6) return;
      const fadeWindow = Math.min(FADE_SEC, dur * 0.45);
      if (vid.currentTime >= dur - fadeWindow) {
        triggerCrossfade();
      }
    };

    const onEnded = (e) => {
      if (e.currentTarget === activeVid && !isCrossfading) {
        triggerCrossfade();
      }
    };

    [videoA, videoB].forEach((vid) => {
      vid.muted = true;
      vid.addEventListener('timeupdate', onTimeUpdate);
      vid.addEventListener('ended', onEnded);
    });

    const syncPlayback = () => {
      if (motionQuery.matches) {
        clearFadeTimer();
        isCrossfading = false;
        videoA.pause();
        videoB.pause();
        videoA.removeAttribute('autoplay');
        videoB.removeAttribute('autoplay');
        return;
      }

      if (!document.hidden && activeSlidePage === 1) {
        safePlay(activeVid);
      } else {
        clearFadeTimer();
        isCrossfading = false;
        videoA.pause();
        videoB.pause();
        standbyVid.classList.remove('is-active', 'is-under');
        activeVid.classList.remove('is-under');
        activeVid.classList.add('is-active');
      }
    };

    document.addEventListener('visibilitychange', syncPlayback);
    window.addEventListener('aruna:statechange', syncPlayback);
    if (typeof motionQuery.addEventListener === 'function') {
      motionQuery.addEventListener('change', syncPlayback);
    }
    syncPlayback();
  }

  /* ------------------------------------------------------------------------
     2b. Slide 1 Automatic Rotating Hero Quote Headline (10 Official Quotes)
     - Rotates every 5000ms (0 -> 9 -> 0) with zero manual controls
     - Smooth 450ms fade/drift up -> swap -> 550ms fade/rise in
     - Automatically pauses when tab is hidden or user is not on Slide 1
     - Respects prefers-reduced-motion (simple cross-fade, no vertical shift)
     ------------------------------------------------------------------------ */
  function initHeroQuoteRotator() {
    const quoteEl = document.getElementById('hero-quote');
    if (!quoteEl) return;

    const QUOTES_DEFAULT = [
      'Kebaikan tidak berhenti karena <em>keterbatasan.</em> Ia tumbuh karena <em>kepedulian.</em>',
    ];

    const getHeroConfig = () => {
      const data = window.ARUNA_CMS?.getData?.();
      const quotes = Array.isArray(data?.hero?.quotes) && data.hero.quotes.length
        ? data.hero.quotes
        : QUOTES_DEFAULT;
      const interval = Math.max(2000, Number(data?.hero?.rotationIntervalMs) || 5000);
      return { quotes, interval };
    };

    const FADE_OUT_MS = 450;
    const FADE_IN_MS = 550;

    let currentIdx = 0;
    let loopTimer = null;
    let swapTimer = null;
    let settleTimer = null;
    let isSwapping = false;

    const clearSwapTimers = () => {
      if (swapTimer) { clearTimeout(swapTimer); swapTimer = null; }
      if (settleTimer) { clearTimeout(settleTimer); settleTimer = null; }
      isSwapping = false;
    };

    const isCmsBlocking = () =>
      Boolean(
        document.getElementById('cms-panel')?.classList.contains('is-open') ||
        document.getElementById('cms-login-modal')?.classList.contains('is-open')
      );

    const canRun = () => !document.hidden && activeSlidePage === 1 && !preloaderActive && !isCmsBlocking();

    const advanceQuote = () => {
      const { quotes } = getHeroConfig();
      if (isSwapping || !canRun() || quotes.length <= 1) return;
      isSwapping = true;

      quoteEl.classList.remove('is-quote-in', 'is-quote-enter-prep');
      quoteEl.classList.add('is-quote-out');

      swapTimer = setTimeout(() => {
        currentIdx = (currentIdx + 1) % quotes.length;
        quoteEl.innerHTML = quotes[currentIdx];

        quoteEl.classList.remove('is-quote-out');
        quoteEl.classList.add('is-quote-enter-prep');
        void quoteEl.offsetWidth;

        quoteEl.classList.remove('is-quote-enter-prep');
        quoteEl.classList.add('is-quote-in');

        settleTimer = setTimeout(() => {
          quoteEl.classList.remove('is-quote-in');
          isSwapping = false;
        }, FADE_IN_MS);
      }, FADE_OUT_MS);
    };

    const startTimer = () => {
      if (loopTimer) return;
      const { interval } = getHeroConfig();
      loopTimer = setInterval(advanceQuote, interval);
    };

    const stopTimer = () => {
      if (loopTimer) {
        clearInterval(loopTimer);
        loopTimer = null;
      }
      clearSwapTimers();
      quoteEl.classList.remove('is-quote-out', 'is-quote-enter-prep', 'is-quote-in');
    };

    const syncState = () => {
      if (canRun()) startTimer();
      else stopTimer();
    };

    document.addEventListener('visibilitychange', syncState);
    window.addEventListener('aruna:statechange', syncState);
    window.addEventListener('aruna:cms-updated', () => {
      currentIdx = 0;
      stopTimer();
      syncState();
    });
    syncState();
  }

  /* ------------------------------------------------------------------------
     2c. Interactive Clickable Philosophy Card -> Staggered Visi & Misi (Page 2)
     ------------------------------------------------------------------------ */
  function initAboutExpandable() {
    const slide2 = document.getElementById('tentang');
    const card = document.getElementById('about-philosophy-card');
    const expandable = document.getElementById('about-expandable');
    const toggleLabel = document.getElementById('about-toggle-label');
    if (!card || !expandable) return;

    let isOpen = false;
    let pulseTimer = null;

    const triggerClickPulse = () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      clearTimeout(pulseTimer);
      card.classList.add('is-pressing');
      pulseTimer = setTimeout(() => {
        card.classList.remove('is-pressing');
      }, 150);
    };

    const setExpanded = (nextOpen, withPulse = false) => {
      isOpen = Boolean(nextOpen);
      if (withPulse) triggerClickPulse();
      slide2?.classList.toggle('is-about-expanded', isOpen);
      card.classList.toggle('is-expanded', isOpen);
      expandable.classList.toggle('is-expanded', isOpen);
      card.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      expandable.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
      if (toggleLabel) {
        toggleLabel.textContent = isOpen ? 'Tutup Visi & Misi' : 'Klik untuk lihat Visi & Misi';
      }
      if (!isOpen && slide2 && window.innerWidth <= 860 && slide2.scrollTop > 0) {
        const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        slide2.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
      }
    };

    card.addEventListener('click', () => setExpanded(!isOpen, true));

    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        e.stopPropagation();
        setExpanded(!isOpen, true);
      }
    });

    setExpanded(false, false);
  }

  /* ------------------------------------------------------------------------
     3. Interactive Program Progressive Disclosure (Page 3 • Cards -> Modal)
     ------------------------------------------------------------------------ */
  function initProgramSelector() {
    const cardsContainer = document.getElementById('cms-program-cards');
    const modal = document.getElementById('program-modal');
    const iconEl = document.getElementById('prog-modal-icon');
    const numEl = document.getElementById('prog-modal-num');
    const catEl = document.getElementById('prog-cat');
    const timeEl = document.getElementById('prog-time');
    const titleEl = document.getElementById('prog-title');
    const descEl = document.getElementById('prog-desc');
    const highlightsEl = document.getElementById('prog-highlights');
    const ctaBtn = document.getElementById('prog-cta-btn');
    const ctaLabelEl = document.getElementById('cms-programs-cta');
    const prevBtn = document.getElementById('prog-prev-btn');
    const nextBtn = document.getElementById('prog-next-btn');
    if (!cardsContainer || !modal || !titleEl) return;

    let activeIdx = 0;
    const fallbackIcons = ['moon', 'package', 'shield', 'sparkles', 'mic'];

    const getSiteData = () => window.ARUNA_CMS?.getData?.() || window.DEFAULT_SITE_DATA || {};

    const buildVolunteerWaHref = (data) => {
      const volDefault = window.DEFAULT_SITE_DATA?.partnership?.actions?.volunteer || {};
      const vol = data.partnership?.actions?.volunteer || volDefault;
      let digits = String(vol.whatsappNumber || volDefault.whatsappNumber || '6285645366974').replace(/[^\d]/g, '');
      if (digits.startsWith('0')) digits = `62${digits.slice(1)}`;
      const msg = vol.whatsappMessage ?? volDefault.whatsappMessage ?? '';
      return `https://wa.me/${digits || '6285645366974'}?text=${encodeURIComponent(msg)}`;
    };

    const renderHighlights = (p) => {
      if (!highlightsEl) return;
      highlightsEl.innerHTML = '';
      const list = Array.isArray(p.highlights) && p.highlights.length
        ? p.highlights
        : p.focus
          ? [{ label: 'Fokus Dampak', value: p.focus }]
          : [];

      list.forEach((item) => {
        const li = document.createElement('li');
        li.className = 'program-highlight-item';

        const dot = document.createElement('span');
        dot.className = 'program-highlight-dot';
        dot.setAttribute('aria-hidden', 'true');

        const copy = document.createElement('span');
        copy.className = 'program-highlight-copy';

        if (item.label) {
          const lbl = document.createElement('span');
          lbl.className = 'program-highlight-label';
          lbl.textContent = `${item.label}: `;
          copy.appendChild(lbl);
        }

        const val = document.createElement('strong');
        val.className = 'program-highlight-val';
        val.textContent = item.value || '';
        copy.appendChild(val);

        li.appendChild(dot);
        li.appendChild(copy);
        highlightsEl.appendChild(li);
      });
    };

    const updateCta = (p, data) => {
      if (!ctaBtn) return;
      const action = p.ctaAction || 'donate';
      const label = p.ctaLabel || data.programs?.ctaLabel || 'Dukung Program Ini';
      if (ctaLabelEl) ctaLabelEl.textContent = label;
      ctaBtn.dataset.progAction = action;

      if (action === 'volunteer') {
        ctaBtn.href = buildVolunteerWaHref(data);
        ctaBtn.target = '_blank';
        ctaBtn.rel = 'noopener noreferrer';
      } else if (action === 'social') {
        const rawUrl = String(p.ctaUrl || 'https://instagram.com/arunaforhumanity').trim();
        ctaBtn.href = /^https?:\/\//i.test(rawUrl) ? rawUrl : 'https://instagram.com/arunaforhumanity';
        ctaBtn.target = '_blank';
        ctaBtn.rel = 'noopener noreferrer';
      } else {
        ctaBtn.href = '#donasi';
        ctaBtn.removeAttribute('target');
        ctaBtn.removeAttribute('rel');
      }
    };

    const populateProgramModal = (idx) => {
      const data = getSiteData();
      const items = data.programs?.items || [];
      if (!items.length) return;
      activeIdx = ((idx % items.length) + items.length) % items.length;
      const p = items[activeIdx];

      if (iconEl && window.ARUNA_ICONS?.get) {
        iconEl.innerHTML = window.ARUNA_ICONS.get(p.icon || fallbackIcons[activeIdx % fallbackIcons.length], 18);
      }
      if (numEl) numEl.textContent = `${String(activeIdx + 1).padStart(2, '0')} / PROGRAM`;
      if (catEl) catEl.textContent = p.category || '';
      if (timeEl) timeEl.textContent = p.period || '';
      if (titleEl) titleEl.textContent = p.title || '';
      if (descEl) descEl.textContent = p.desc || '';
      renderHighlights(p);
      updateCta(p, data);
    };

    const openProgramModal = (idx) => {
      populateProgramModal(idx);
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      modal.querySelector('[data-modal-close]')?.focus();
    };

    const closeProgramModal = () => {
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
    };

    if (ctaBtn) {
      ctaBtn.addEventListener('click', (e) => {
        if (ctaBtn.dataset.progAction !== 'donate') return;
        e.preventDefault();
        closeProgramModal();
        const donateModal = document.getElementById('donate-modal');
        if (donateModal) {
          donateModal.classList.add('is-open');
          donateModal.setAttribute('aria-hidden', 'false');
          donateModal.querySelector('[data-modal-close]')?.focus();
        }
      });
    }

    // Event delegation keeps card clicks working seamlessly after CMS re-renders
    cardsContainer.addEventListener('click', (e) => {
      const card = e.target.closest('.program-card');
      if (!card) return;
      openProgramModal(Number(card.dataset.progIdx || 0));
    });
    prevBtn?.addEventListener('click', () => populateProgramModal(activeIdx - 1));
    nextBtn?.addEventListener('click', () => populateProgramModal(activeIdx + 1));

    window.addEventListener('aruna:cms-updated', () => populateProgramModal(activeIdx));
    populateProgramModal(0);
  }

  /* ------------------------------------------------------------------------
     3b. Interactive Roadmap Stepper Focus-Scale (Page 4)
     - Default (outside grid): balanced neutral scale (1), Fase 1 gently highlighted.
     - Hover / Keyboard Focus / Mobile Tap: focused phase scales up (1.04) with
       solid gold node & crisp gold border while siblings shrink (0.95) & dim (0.58).
     ------------------------------------------------------------------------ */
  function initRoadmapInteractive() {
    const timeline = document.getElementById('cms-roadmap-timeline');
    if (!timeline) return;

    const setHighlightedStep = (targetStep) => {
      if (!targetStep) return;
      timeline.querySelectorAll('.roadmap-step').forEach((step) => {
        step.classList.toggle('is-highlighted', step === targetStep);
      });
    };

    const activateFocus = (targetStep) => {
      if (!targetStep) return;
      timeline.classList.add('has-focus');
      setHighlightedStep(targetStep);
    };

    const resetToNeutral = () => {
      timeline.classList.remove('has-focus');
      const firstStep = timeline.querySelector('.roadmap-step');
      if (firstStep) setHighlightedStep(firstStep);
    };

    // Desktop hover: enter any phase -> expand & dim siblings; leave grid -> neutral
    timeline.addEventListener('pointerover', (e) => {
      if (e.pointerType === 'touch') return;
      const step = e.target.closest('.roadmap-step');
      if (step) activateFocus(step);
    });

    timeline.addEventListener('pointerleave', (e) => {
      if (e.pointerType === 'touch') return;
      if (!timeline.contains(document.activeElement)) {
        resetToNeutral();
      }
    });

    // Keyboard focus accessibility
    timeline.addEventListener('focusin', (e) => {
      const step = e.target.closest('.roadmap-step');
      if (step) activateFocus(step);
    });

    timeline.addEventListener('focusout', () => {
      requestAnimationFrame(() => {
        if (!timeline.contains(document.activeElement) && !timeline.matches(':hover')) {
          resetToNeutral();
        }
      });
    });

    // Mobile / Touch tap & desktop click
    timeline.addEventListener('click', (e) => {
      const step = e.target.closest('.roadmap-step');
      if (!step) return;
      if (timeline.classList.contains('has-focus') && step.classList.contains('is-highlighted') && window.matchMedia('(hover: none)').matches) {
        resetToNeutral();
      } else {
        activateFocus(step);
      }
    });

    // Tap outside the grid on touch/mobile smoothly returns cards to neutral scale
    document.addEventListener('click', (e) => {
      if (!timeline.classList.contains('has-focus')) return;
      if (!timeline.contains(e.target)) {
        resetToNeutral();
      }
    });

    // Progressive Disclosure Modal for Roadmap Phases (#roadmap-modal)
    const rmModal = document.getElementById('roadmap-modal');
    const rmIcon = document.getElementById('rm-modal-icon');
    const rmBadge = document.getElementById('rm-modal-badge');
    const rmPeriod = document.getElementById('rm-modal-period');
    const rmTitle = document.getElementById('rm-modal-title');
    const rmDesc = document.getElementById('rm-modal-desc');
    const rmBullets = document.getElementById('rm-modal-bullets');
    const rmPrev = document.getElementById('rm-prev-btn');
    const rmNext = document.getElementById('rm-next-btn');
    const rmDonateBtn = document.getElementById('rm-modal-donate-btn');
    const rmFallbackIcons = ['layers', 'map-pin', 'sparkles'];
    let activePhaseIdx = 0;

    const sanitizeInline = (str) =>
      String(str ?? '')
        .replace(/&amp;/gi, '&')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/&lt;em&gt;/gi, '<em>')
        .replace(/&lt;\/em&gt;/gi, '</em>');

    const populateRoadmapModal = (idx) => {
      const data = window.ARUNA_CMS?.getData?.() || window.DEFAULT_SITE_DATA || {};
      const phases = data.roadmap?.phases || [];
      if (!phases.length || !rmTitle) return;
      activePhaseIdx = ((idx % phases.length) + phases.length) % phases.length;
      const ph = phases[activePhaseIdx];
      if (rmIcon && window.ARUNA_ICONS?.get) {
        rmIcon.innerHTML = window.ARUNA_ICONS.get(ph.icon || rmFallbackIcons[activePhaseIdx % rmFallbackIcons.length], 18);
      }
      if (rmBadge) rmBadge.textContent = ph.badge || `FASE ${activePhaseIdx + 1}`;
      if (rmPeriod) rmPeriod.textContent = ph.period || '';
      rmTitle.textContent = ph.title || '';
      if (rmDesc) rmDesc.innerHTML = sanitizeInline(ph.desc || '');
      if (rmBullets) {
        rmBullets.innerHTML = (ph.bullets || []).map((b) => `<li>${sanitizeInline(b)}</li>`).join('');
      }
    };

    if (rmModal) {
      timeline.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-roadmap-detail]');
        if (!btn) return;
        e.stopPropagation();
        populateRoadmapModal(Number(btn.dataset.roadmapDetail || 0));
        rmModal.classList.add('is-open');
        rmModal.setAttribute('aria-hidden', 'false');
        rmModal.querySelector('[data-modal-close]')?.focus();
      });
      rmPrev?.addEventListener('click', () => populateRoadmapModal(activePhaseIdx - 1));
      rmNext?.addEventListener('click', () => populateRoadmapModal(activePhaseIdx + 1));
      rmDonateBtn?.addEventListener('click', () => {
        rmModal.classList.remove('is-open');
        rmModal.setAttribute('aria-hidden', 'true');
        const donateModal = document.getElementById('donate-modal');
        if (donateModal) {
          donateModal.classList.add('is-open');
          donateModal.setAttribute('aria-hidden', 'false');
          donateModal.querySelector('[data-modal-close]')?.focus();
        }
      });
    }

    window.addEventListener('aruna:cms-updated', () => {
      resetToNeutral();
      populateRoadmapModal(activePhaseIdx);
    });
    resetToNeutral();
    populateRoadmapModal(0);
  }

  /* ------------------------------------------------------------------------
     3c. Synchronized Hover Highlight for Slide 5 Unified 100% Split Bar
     ------------------------------------------------------------------------ */
  function initAllocationSyncHover() {
    const wrap = document.getElementById('allocation-split-wrap');
    if (!wrap) return;

    const setActiveIdx = (idx) => {
      wrap.classList.add('has-alloc-hover');
      wrap.querySelectorAll('[data-alloc-idx]').forEach((el) => {
        el.classList.toggle('is-active', el.dataset.allocIdx === String(idx));
      });
    };

    const clearHover = () => {
      wrap.classList.remove('has-alloc-hover');
      wrap.querySelectorAll('[data-alloc-idx].is-active').forEach((el) => el.classList.remove('is-active'));
    };

    wrap.addEventListener('pointerover', (e) => {
      const target = e.target.closest('[data-alloc-idx]');
      if (target) setActiveIdx(target.dataset.allocIdx);
    });

    wrap.addEventListener('pointerleave', clearHover);
  }

  /* ------------------------------------------------------------------------
     4. Full-Screen 6-Slide Presentation Engine
     - Strict 100vw × 100dvh viewport lock
     - Wheel/Trackpad, Touch Swipe, Keyboard, Navbar & Right-Edge Page Rail
     - Anti-skip isAnimating lock + momentum cooldown
     - Smart internal scroll boundary detection on shorter/mobile viewports
     ------------------------------------------------------------------------ */
  function initSlideDeck() {
    const slides = Array.from(document.querySelectorAll('.slide'));
    if (!slides.length) return;

    const header = document.getElementById('site-header');
    const stage = document.getElementById('atmosphere-stage');
    const sky = document.getElementById('atmo-sky');
    const mist = document.getElementById('atmo-mist');
    const depth = document.getElementById('atmo-depth');
    const counterEl = document.getElementById('page-rail-current');

    let currentPage = 1;
    let isAnimating = false;
    let barsAnimated = false;

    const isOverlayOpen = () => {
      if (preloaderActive) return true;
      const drawer = document.getElementById('mobile-drawer');
      if (drawer && drawer.classList.contains('is-open')) return true;
      if (document.querySelector('.modal-backdrop.is-open')) return true;
      if (document.getElementById('cms-login-modal')?.classList.contains('is-open')) return true;
      if (document.getElementById('cms-panel')?.classList.contains('is-open')) return true;
      return false;
    };

    const syncPageIndicators = (pageNum) => {
      activeSlidePage = pageNum;
      window.dispatchEvent(new Event('aruna:statechange'));
      if (counterEl) counterEl.textContent = String(pageNum).padStart(2, '0');
      if (header) header.classList.toggle('is-deep', pageNum > 1);
      if (stage) {
        stage.setAttribute('data-active-page', String(pageNum));
        stage.className = `atmosphere-stage atmo-page-${pageNum}`;
      }

      document.querySelectorAll('.page-rail__dot').forEach((dot) => {
        const active = Number(dot.dataset.gotoPage) === pageNum;
        dot.classList.toggle('is-active', active);
        if (active) dot.setAttribute('aria-current', 'page');
        else dot.removeAttribute('aria-current');
      });

      document.querySelectorAll('.nav-links .nav-link').forEach((link) => {
        link.classList.toggle('is-active', Number(link.dataset.gotoPage) === pageNum);
      });

      if (pageNum === 5 && !barsAnimated) {
        barsAnimated = true;
        setTimeout(() => {
          document.querySelectorAll('[data-alloc-width]').forEach((bar) => {
            bar.style.width = bar.dataset.allocWidth || '0%';
          });
        }, 240);
      }
    };

    const animateAtmosphere = (fromPage, toPage, reduced) => {
      if (!sky || !mist || !depth) return;
      const goingDeep = fromPage === 1 && toPage > 1;
      const returningToClouds = fromPage > 1 && toPage === 1;

      if (!goingDeep && !returningToClouds) return;

      if (window.gsap && !reduced) {
        const atmoTl = window.gsap.timeline();
        if (goingDeep) {
          atmoTl
            .to(sky, { y: '-8vh', scale: 1.06, opacity: 0.14, force3D: true, duration: 0.76, ease: 'power2.inOut' }, 0)
            .fromTo(
              mist,
              { y: '12vh', opacity: 0, force3D: true },
              { y: '-2vh', opacity: 0.65, force3D: true, duration: 0.36, ease: 'power1.inOut' },
              0
            )
            .to(mist, { y: '-12vh', opacity: 0, force3D: true, duration: 0.42, ease: 'power1.out' }, 0.36)
            .to(depth, { opacity: 0.94, duration: 0.68, ease: 'power2.inOut' }, 0.06);
        } else {
          atmoTl
            .to(depth, { opacity: 0, duration: 0.68, ease: 'power2.inOut' }, 0)
            .fromTo(
              mist,
              { y: '-12vh', opacity: 0, force3D: true },
              { y: '2vh', opacity: 0.58, force3D: true, duration: 0.34, ease: 'power1.inOut' },
              0
            )
            .to(mist, { y: '14vh', opacity: 0, force3D: true, duration: 0.42, ease: 'power1.out' }, 0.34)
            .to(sky, { y: '0vh', scale: 1, opacity: 1, force3D: true, duration: 0.76, ease: 'power2.inOut' }, 0.04);
        }
      } else {
        sky.style.transform = toPage === 1 ? 'translate3d(0, 0, 0)' : 'translate3d(0, -10%, 0)';
        sky.style.opacity = toPage === 1 ? '1' : '0.14';
        depth.style.opacity = toPage === 1 ? '0' : '0.94';
      }
    };

    const goToPage = (targetPage) => {
      const next = Math.max(1, Math.min(slides.length, Number(targetPage)));
      if (isAnimating || next === currentPage) return;

      isAnimating = true;
      const prev = currentPage;
      const dir = next > prev ? 1 : -1;
      const outSlide = slides[prev - 1];
      const inSlide = slides[next - 1];
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      // Always reset incoming slide internal scroll to top
      inSlide.scrollTop = 0;
      currentPage = next;
      syncPageIndicators(next);
      animateAtmosphere(prev, next, prefersReduced);

      const finish = () => {
        outSlide.classList.remove('is-active', 'is-transitioning');
        outSlide.style.transform = '';
        outSlide.style.opacity = '';
        inSlide.classList.remove('is-transitioning');
        inSlide.classList.add('is-active');
        inSlide.style.transform = '';
        inSlide.style.opacity = '';
        // Short cooldown prevents precision trackpad inertia from double-triggering
        setTimeout(() => {
          isAnimating = false;
        }, 120);
      };

      outSlide.classList.add('is-transitioning');
      inSlide.classList.add('is-active', 'is-transitioning');

      if (window.gsap) {
        const staggerEls = inSlide.querySelectorAll('[data-stagger]');
        const tl = window.gsap.timeline({ onComplete: finish });

        if (prefersReduced) {
          tl.set(inSlide, { opacity: 0, y: 0, scale: 1 })
            .to(outSlide, { opacity: 0, duration: 0.2, ease: 'power1.out' }, 0)
            .to(inSlide, { opacity: 1, duration: 0.24, ease: 'power1.out' }, 0.08);
        } else {
          // Seamless Cross-Dissolve + Gentle Vertical Drift (ZERO hard curtain or seam)
          tl.set(inSlide, { y: dir * 32, scale: 1, opacity: 0, force3D: true })
            .set(staggerEls, { y: dir * 14, opacity: 0, force3D: true })
            .to(
              outSlide,
              {
                y: -dir * 28,
                scale: 0.985,
                opacity: 0,
                force3D: true,
                duration: 0.45,
                ease: 'power2.inOut',
              },
              0
            )
            .to(
              inSlide,
              {
                y: 0,
                opacity: 1,
                force3D: true,
                duration: 0.52,
                ease: 'power3.out',
              },
              0.16
            )
            .to(
              staggerEls,
              {
                y: 0,
                opacity: 1,
                force3D: true,
                duration: 0.44,
                stagger: 0.032,
                ease: 'power3.out',
                clearProps: 'transform,opacity',
              },
              0.20
            );
        }
      } else {
        // Offline CSS seamless cross-dissolve fallback
        outSlide.style.transition = 'opacity 420ms cubic-bezier(0.22,1,0.36,1), transform 420ms cubic-bezier(0.22,1,0.36,1)';
        inSlide.style.transition = 'opacity 480ms cubic-bezier(0.22,1,0.36,1), transform 480ms cubic-bezier(0.22,1,0.36,1)';
        inSlide.style.opacity = '0';
        inSlide.style.transform = prefersReduced ? 'none' : `translate3d(0, ${dir * 32}px, 0)`;
        void inSlide.offsetWidth;
        outSlide.style.opacity = '0';
        outSlide.style.transform = prefersReduced ? 'none' : `translate3d(0, ${-dir * 28}px, 0) scale(0.985)`;
        inSlide.style.opacity = '1';
        inSlide.style.transform = 'translate3d(0, 0, 0)';
        setTimeout(() => {
          outSlide.style.transition = '';
          inSlide.style.transition = '';
          finish();
        }, 500);
      }
    };

    // Helper: check whether active slide can still scroll internally in direction `dir`
    const canSlideScrollInternally = (slide, dir) => {
      const overflow = slide.scrollHeight - slide.clientHeight;
      if (overflow <= 6) return false;
      if (dir > 0) return slide.scrollTop + slide.clientHeight < slide.scrollHeight - 6;
      return slide.scrollTop > 6;
    };

    // 1. Mouse Wheel / Trackpad
    window.addEventListener(
      'wheel',
      (e) => {
        if (isOverlayOpen()) return;
        if (Math.abs(e.deltaY) < 16) return;

        const dir = e.deltaY > 0 ? 1 : -1;
        const activeSlide = slides[currentPage - 1];
        if (canSlideScrollInternally(activeSlide, dir)) return;

        e.preventDefault();
        if (isAnimating) return;
        goToPage(currentPage + dir);
      },
      { passive: false }
    );

    // 2. Touch Swipe (Mobile)
    let touchStartY = 0;
    let touchStartX = 0;
    window.addEventListener(
      'touchstart',
      (e) => {
        if (e.touches.length !== 1) return;
        touchStartY = e.touches[0].clientY;
        touchStartX = e.touches[0].clientX;
      },
      { passive: true }
    );

    window.addEventListener(
      'touchend',
      (e) => {
        if (isOverlayOpen() || isAnimating || !e.changedTouches.length) return;
        const dy = touchStartY - e.changedTouches[0].clientY;
        const dx = Math.abs(touchStartX - e.changedTouches[0].clientX);
        if (Math.abs(dy) < 42 || Math.abs(dy) < dx) return;

        const dir = dy > 0 ? 1 : -1;
        const activeSlide = slides[currentPage - 1];
        if (canSlideScrollInternally(activeSlide, dir)) return;

        goToPage(currentPage + dir);
      },
      { passive: true }
    );

    // 3. Keyboard Navigation
    window.addEventListener('keydown', (e) => {
      if (isOverlayOpen() || isAnimating) return;
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.key === 'ArrowDown' || e.key === 'PageDown' || (e.key === ' ' && tag !== 'BUTTON' && tag !== 'A')) {
        const activeSlide = slides[currentPage - 1];
        if (canSlideScrollInternally(activeSlide, 1)) return;
        e.preventDefault();
        goToPage(currentPage + 1);
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        const activeSlide = slides[currentPage - 1];
        if (canSlideScrollInternally(activeSlide, -1)) return;
        e.preventDefault();
        goToPage(currentPage - 1);
      } else if (e.key === 'Home') {
        e.preventDefault();
        goToPage(1);
      } else if (e.key === 'End') {
        e.preventDefault();
        goToPage(slides.length);
      }
    });

    // 4. Navbar, Page Rail, Hero CTAs, Drawer & Footer Click Triggers
    let navLogoClickTimer = null;
    document.querySelectorAll('[data-goto-page]').forEach((trigger) => {
      trigger.addEventListener('click', (e) => {
        const target = Number(trigger.dataset.gotoPage);
        if (!target) return;
        e.preventDefault();

        // For the navbar logo (which also hosts the hidden 5-tap admin trigger),
        // briefly defer single-click navigation so rapid 5-taps on Slides 2-6 stay clickable.
        if (trigger.id === 'nav-brand-trigger') {
          if (navLogoClickTimer) {
            clearTimeout(navLogoClickTimer);
            navLogoClickTimer = null;
          }
          navLogoClickTimer = setTimeout(() => {
            navLogoClickTimer = null;
            if (!isOverlayOpen()) goToPage(target);
          }, 260);
          return;
        }

        goToPage(target);
      });
    });

    // Strictly force Slide 1 (index 0) on every load / refresh, ignoring any leftover hash
    if (window.location.hash && history.replaceState) {
      history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    window.scrollTo(0, 0);

    slides.forEach((slide, idx) => {
      slide.scrollTop = 0;
      slide.style.transform = '';
      slide.style.opacity = '';
      slide.classList.remove('is-transitioning');
      slide.classList.toggle('is-active', idx === 0);
    });

    if (sky) {
      if (!preloaderActive) sky.style.transform = 'translate3d(0, 0, 0)';
      sky.style.opacity = '1';
    }
    if (mist) {
      mist.style.transform = 'translate3d(0, 14vh, 0)';
      mist.style.opacity = '0';
    }
    if (depth) {
      depth.style.opacity = '0';
    }

    currentPage = 1;
    syncPageIndicators(1);
  }

  /* ------------------------------------------------------------------------
     5. Mobile Drawer & Accessible LPJ Audit Modal
     ------------------------------------------------------------------------ */
  function initDrawerAndModals() {
    const openBtn = document.getElementById('mobile-menu-open');
    const closeBtn = document.getElementById('mobile-menu-close');
    const drawer = document.getElementById('mobile-drawer');
    const backdrop = document.getElementById('mobile-drawer-backdrop');

    if (openBtn && drawer && backdrop) {
      const openDrawer = () => {
        drawer.classList.add('is-open');
        backdrop.classList.add('is-open');
        drawer.setAttribute('aria-hidden', 'false');
        openBtn.setAttribute('aria-expanded', 'true');
        closeBtn?.focus();
      };
      const closeDrawer = () => {
        drawer.classList.remove('is-open');
        backdrop.classList.remove('is-open');
        drawer.setAttribute('aria-hidden', 'true');
        openBtn.setAttribute('aria-expanded', 'false');
      };

      openBtn.addEventListener('click', openDrawer);
      closeBtn?.addEventListener('click', closeDrawer);
      backdrop.addEventListener('click', closeDrawer);
      drawer.querySelectorAll('[data-goto-page], [data-modal-open]').forEach((a) => a.addEventListener('click', closeDrawer));
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && drawer.classList.contains('is-open')) closeDrawer();
      });
    }

    const openModal = (el) => {
      if (!el) return;
      el.classList.add('is-open');
      el.setAttribute('aria-hidden', 'false');
      el.querySelector('[data-modal-close]')?.focus();
    };
    const closeModal = (el) => {
      if (!el) return;
      el.classList.remove('is-open');
      el.setAttribute('aria-hidden', 'true');
    };

    document.querySelectorAll('[data-modal-open]').forEach((btn) => {
      btn.addEventListener('click', () => openModal(document.getElementById(btn.getAttribute('data-modal-open'))));
    });

    document.querySelectorAll('.modal-backdrop').forEach((modalBackdrop) => {
      modalBackdrop.addEventListener('click', (e) => {
        if (e.target === modalBackdrop) closeModal(modalBackdrop);
      });
      modalBackdrop.querySelectorAll('[data-modal-close]').forEach((btn) => {
        btn.addEventListener('click', () => closeModal(modalBackdrop));
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        document.querySelectorAll('.modal-backdrop.is-open').forEach(closeModal);
      }
    });
  }

  /* ------------------------------------------------------------------------
     5b. Interactive Donation Modal Flow (Presets, Custom Rp, Warm Human Impact
         Calculator, Itemized Chips, Friendly Partner Tiers, Copy & WA Sync)
     ------------------------------------------------------------------------ */
  function initDonationModal() {
    const modal = document.getElementById('donate-modal');
    const customInput = document.getElementById('donate-custom-input');
    const impactEl = document.getElementById('donate-impact-text');
    const impactChipsEl = document.getElementById('donate-impact-chips');
    const impactAltEl = document.getElementById('donate-impact-alt');
    const csrBadgeEl = document.getElementById('donate-csr-badge');
    const copyBtn = document.getElementById('donate-copy-btn');
    const waBtn = document.getElementById('donate-wa-btn');
    if (!modal || !customInput || !impactEl || !waBtn) return;

    const presetBtns = Array.from(modal.querySelectorAll('[data-donate-amount]'));
    const focusBtns = Array.from(modal.querySelectorAll('[data-donate-focus]'));
    let selectedAmount = 50000;
    let activeFocus = 'auto';

    const FOCUS_LABELS = {
      auto: 'Pilihan Terbaik',
      berbuka: 'Buka Puasa',
      sembako: 'Sembako',
      belajar: 'Belajar & Jumat',
    };

    const DEFAULT_UNITS = {
      sembako: 100000,
      berbuka: 25000,
      paketBelajar: 35000,
      jumatBerkah: 15000,
      alatTulisDasar: 12000,
      santunan: 100000,
    };

    const formatRupiahNumber = (num) => {
      const n = Math.max(0, Math.floor(Number(num) || 0));
      return n > 0 ? n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.') : '';
    };

    const fmtRp = (num) => `Rp ${formatRupiahNumber(num)}`;

    const joinIndoList = (parts) => {
      if (parts.length <= 1) return parts[0] || '';
      if (parts.length === 2) return `${parts[0]} dan ${parts[1]}`;
      return `${parts.slice(0, -1).join(', ')}, dan ${parts[parts.length - 1]}`;
    };

    const getDonationConfig = () => {
      const cmsData = window.ARUNA_CMS?.getData?.();
      const base =
        cmsData?.partnership?.donation ||
        window.DEFAULT_SITE_DATA?.partnership?.donation || {
          methodLabel: 'DANA',
          accountNumberCopy: '085645366974',
          whatsappNumber: '6285645366974',
        };
      const rawUnits = base.impactUnits || window.DEFAULT_SITE_DATA?.partnership?.donation?.impactUnits || DEFAULT_UNITS;
      return {
        ...base,
        impactUnits: {
          sembako: Math.max(1000, Number(rawUnits.sembako) || DEFAULT_UNITS.sembako),
          berbuka: Math.max(1000, Number(rawUnits.berbuka) || DEFAULT_UNITS.berbuka),
          paketBelajar: Math.max(1000, Number(rawUnits.paketBelajar) || DEFAULT_UNITS.paketBelajar),
          jumatBerkah: Math.max(1000, Number(rawUnits.jumatBerkah) || DEFAULT_UNITS.jumatBerkah),
          alatTulisDasar: Math.max(1000, Number(rawUnits.alatTulisDasar) || DEFAULT_UNITS.alatTulisDasar),
          santunan: Math.max(1000, Number(rawUnits.santunan) || DEFAULT_UNITS.santunan),
        },
      };
    };

    const getFriendlyPartnerBadge = (amount, u) => {
      if (amount >= 15000000) return 'Setara Mitra Platinum (600 Paket Buka Puasa penuh)';
      if (amount >= 7500000) return 'Setara Mitra Gold (minimal 300 Paket Buka Puasa)';
      if (amount >= 3500000) return 'Setara Mitra Silver (minimal 140 Paket Buka Puasa)';
      if (amount >= 1000000) {
        const eqBerbuka = Math.floor(amount / u.berbuka);
        return `Dukungan besar: setara sekitar ${eqBerbuka} Paket Buka Puasa`;
      }
      return '';
    };

    const calculateImpact = (amount, focus, u) => {
      if (!amount || amount <= 0) {
        return {
          headline: 'Tulis nominal di atas untuk melihat bantuan apa yang bisa diwujudkan.',
          chips: [],
          alt: '',
          waSummary: 'dukungan bantuan sosial ARUNA',
        };
      }

      const minUnit = Math.min(u.sembako, u.berbuka, u.paketBelajar, u.jumatBerkah, u.alatTulisDasar);

      // Small pooled collective donations below smallest unit (< Rp 12.000 by default)
      if (amount < minUnit) {
        const pctBerbuka = Math.max(1, Math.round((amount / u.berbuka) * 100));
        return {
          headline: `Ikut patungan ${pctBerbuka}% untuk 1 Paket Buka Puasa bersama donatur lain.`,
          chips: [{ text: `Patungan ${pctBerbuka}% Paket Buka Puasa`, soft: false }],
          alt: 'Nominal kecil digabung bersama donatur lain sampai terkumpul menjadi paket bantuan utuh.',
          waSummary: `patungan ${pctBerbuka}% untuk 1 Paket Buka Puasa`,
        };
      }

      // Tab 2: Buka Puasa
      if (focus === 'berbuka') {
        const count = Math.floor(amount / u.berbuka);
        const rem = amount - count * u.berbuka;
        if (count === 0) {
          const pct = Math.max(1, Math.round((amount / u.berbuka) * 100));
          return {
            headline: `Ikut patungan ${pct}% untuk 1 Paket Buka Puasa bersama donatur lain.`,
            chips: [{ text: `Patungan ${pct}% Paket Buka Puasa`, soft: false }],
            alt: 'Nominal kecil digabung bersama donatur lain sampai terkumpul menjadi paket buka puasa utuh.',
            waSummary: `patungan ${pct}% untuk 1 Paket Buka Puasa`,
          };
        }
        const remText = rem > 0 ? ` Sisa ${fmtRp(rem)} ikut digabung ke patungan paket berikutnya.` : '';
        const chips = [{ text: `${count} Paket Buka Puasa`, soft: false }];
        if (rem > 0) chips.push({ text: `Sisa ${fmtRp(rem)} patungan`, soft: true });
        const eqSembako = Math.floor(amount / u.sembako);
        const alt =
          eqSembako >= 1
            ? `Atau bisa juga jadi ${eqSembako} Paket Sembako Keluarga untuk warga yang membutuhkan.`
            : 'Makanan bergizi siap santap untuk membantu warga berbuka puasa di Yogyakarta.';
        return {
          headline: `Bisa membantu ${count} orang berbuka puasa dengan makanan bergizi.${remText}`,
          chips,
          alt,
          waSummary: rem > 0 ? `${count} Paket Buka Puasa + sisa patungan ${fmtRp(rem)}` : `${count} Paket Buka Puasa`,
        };
      }

      // Tab 3: Sembako
      if (focus === 'sembako') {
        const count = Math.floor(amount / u.sembako);
        const rem = amount - count * u.sembako;
        if (count === 0) {
          const pct = Math.max(1, Math.round((amount / u.sembako) * 100));
          const eqBerbuka = Math.floor(amount / u.berbuka);
          return {
            headline: `Ikut patungan ${pct}% untuk 1 Paket Sembako Keluarga bersama donatur lain.`,
            chips: [{ text: `Patungan ${pct}% Sembako Keluarga`, soft: false }],
            alt:
              eqBerbuka >= 1
                ? `Atau bisa juga langsung jadi ${eqBerbuka} Paket Buka Puasa untuk warga sekitar.`
                : 'Semua patungan digabung penuh hingga menjadi Paket Sembako Keluarga utuh.',
            waSummary: `patungan ${pct}% untuk 1 Paket Sembako Keluarga`,
          };
        }
        const remText = rem > 0 ? ` Sisa ${fmtRp(rem)} ikut digabung ke patungan paket berikutnya.` : '';
        const chips = [{ text: `${count} Sembako Keluarga`, soft: false }];
        if (rem > 0) chips.push({ text: `Sisa ${fmtRp(rem)} patungan`, soft: true });
        const eqBerbuka = Math.floor(amount / u.berbuka);
        return {
          headline: `Bisa berbagi ${count} Paket Sembako untuk keluarga atau lansia.${remText}`,
          chips,
          alt: `Atau bisa juga jadi ${eqBerbuka} Paket Buka Puasa sekaligus.`,
          waSummary: rem > 0 ? `${count} Paket Sembako Keluarga + sisa patungan ${fmtRp(rem)}` : `${count} Paket Sembako Keluarga`,
        };
      }

      // Tab 4: Belajar & Jumat (paketBelajar -> jumatBerkah -> alatTulisDasar)
      if (focus === 'belajar') {
        let rem = amount;
        const nBelajar = Math.floor(rem / u.paketBelajar);
        rem -= nBelajar * u.paketBelajar;
        const nJumat = Math.floor(rem / u.jumatBerkah);
        rem -= nJumat * u.jumatBerkah;
        const nAlat = Math.floor(rem / u.alatTulisDasar);
        rem -= nAlat * u.alatTulisDasar;

        const sentenceParts = [];
        const chips = [];
        const waParts = [];
        if (nBelajar > 0) {
          sentenceParts.push(`${nBelajar} Paket Buku & Alat Tulis`);
          chips.push({ text: `~${nBelajar} Paket Buku & Alat Tulis`, soft: false });
          waParts.push(`~${nBelajar} Paket Buku & Alat Tulis`);
        }
        if (nJumat > 0) {
          sentenceParts.push(`${nJumat} Nasi Kotak Jumat Berkah`);
          chips.push({ text: `~${nJumat} Nasi Kotak Jumat Berkah`, soft: false });
          waParts.push(`~${nJumat} Nasi Kotak Jumat Berkah`);
        }
        if (nAlat > 0) {
          sentenceParts.push(`${nAlat} Set Alat Tulis Dasar`);
          chips.push({ text: `~${nAlat} Set Alat Tulis Dasar`, soft: false });
          waParts.push(`~${nAlat} Set Alat Tulis Dasar`);
        }
        if (rem > 0) {
          chips.push({ text: `Sisa ${fmtRp(rem)} patungan`, soft: true });
        }

        const remText = rem > 0 ? ` Sisa ${fmtRp(rem)} ikut digabung ke patungan paket berikutnya.` : '';
        const eqBerbuka = Math.floor(amount / u.berbuka);
        const alt =
          eqBerbuka >= 1
            ? `Atau bisa juga jadi ${eqBerbuka} Paket Buka Puasa bergizi untuk warga sekitar.`
            : 'Perlengkapan belajar untuk anak panti asuhan dan makanan siap santap untuk warga sekitar.';

        return {
          headline: `Bisa berbagi sekitar ${joinIndoList(sentenceParts)}.${remText}`,
          chips,
          alt,
          waSummary: rem > 0 ? `${waParts.join(' + ')} + sisa patungan ${fmtRp(rem)}` : waParts.join(' + '),
        };
      }

      // Tab 1 (Default): Pilihan Terbaik (sembako -> berbuka -> jumatBerkah -> alatTulisDasar)
      let rem = amount;
      const nSembako = Math.floor(rem / u.sembako);
      rem -= nSembako * u.sembako;
      const nBerbuka = Math.floor(rem / u.berbuka);
      rem -= nBerbuka * u.berbuka;
      const nJumat = Math.floor(rem / u.jumatBerkah);
      rem -= nJumat * u.jumatBerkah;
      const nAlat = Math.floor(rem / u.alatTulisDasar);
      rem -= nAlat * u.alatTulisDasar;

      const chips = [];
      const sentenceParts = [];
      const waParts = [];

      if (nSembako > 0) {
        chips.push({ text: `${nSembako} Sembako Keluarga`, soft: false });
        sentenceParts.push(`${nSembako} Paket Sembako`);
        waParts.push(`${nSembako} Sembako Keluarga`);
      }
      if (nBerbuka > 0) {
        chips.push({ text: `${nBerbuka} Paket Buka Puasa`, soft: false });
        sentenceParts.push(`${nBerbuka} Paket Buka Puasa`);
        waParts.push(`${nBerbuka} Paket Buka Puasa`);
      }
      if (nJumat > 0) {
        chips.push({ text: `~${nJumat} Nasi Kotak Jumat Berkah`, soft: false });
        sentenceParts.push(`${nJumat} porsi nasi kotak Jumat Berkah`);
        waParts.push(`~${nJumat} Nasi Kotak Jumat Berkah`);
      }
      if (nAlat > 0) {
        chips.push({ text: `~${nAlat} Set Alat Tulis Dasar`, soft: false });
        sentenceParts.push(`${nAlat} Set Alat Tulis Dasar`);
        waParts.push(`~${nAlat} Set Alat Tulis Dasar`);
      }
      if (rem > 0) {
        chips.push({ text: `Sisa ${fmtRp(rem)} patungan`, soft: true });
      }

      const singleType = [nSembako > 0, nBerbuka > 0, nJumat > 0, nAlat > 0].filter(Boolean).length === 1;
      const remText = rem > 0 ? ` Sisa ${fmtRp(rem)} ikut digabung ke patungan paket berikutnya.` : '';

      // Warm, human headline for key everyday nominals + dynamic fluent sentence for custom amounts
      let headline = '';
      if (rem === 0 && singleType && nJumat === 1) {
        headline = 'Bisa membelikan 1 porsi nasi kotak Jumat Berkah.';
      } else if (rem === 0 && singleType && nBerbuka === 1) {
        headline = 'Bisa membantu 1 orang berbuka puasa dengan makanan bergizi.';
      } else if (rem === 0 && singleType && nBerbuka === 2) {
        headline = 'Bisa membantu 2 orang berbuka puasa.';
      } else if (rem === 0 && singleType && nSembako === 1) {
        headline = 'Bisa memenuhi 1 Paket Sembako untuk keluarga atau lansia.';
      } else if (rem === 0 && nSembako === 1 && nBerbuka === 2 && nJumat === 0 && nAlat === 0) {
        headline = 'Bisa membantu 1 keluarga dengan sembako dan 2 orang berbuka puasa.';
      } else if (rem === 0 && singleType && nSembako === 3) {
        headline = 'Bisa berbagi 3 Paket Sembako untuk keluarga yang membutuhkan di Yogyakarta.';
      } else {
        headline = `Bisa berbagi ${joinIndoList(sentenceParts)}.${remText}`;
      }

      // One short relatable "Atau" comparison line
      let alt = '';
      if (amount === u.berbuka * 2 && u.paketBelajar + u.jumatBerkah === amount) {
        alt = 'Atau bisa juga jadi sekitar 1 paket buku & alat tulis ditambah 1 nasi kotak Jumat Berkah.';
      } else if (amount === u.sembako) {
        const eqBerbuka = Math.floor(amount / u.berbuka);
        alt = `Atau bisa juga jadi ${eqBerbuka} Paket Buka Puasa, maupun 1 santunan anak yatim atau lansia.`;
      } else if (amount === u.sembako + u.berbuka * 2) {
        const eqBelajar = Math.floor(amount / u.paketBelajar);
        const remBelajar = amount - eqBelajar * u.paketBelajar;
        alt =
          remBelajar > 0
            ? `Atau bisa juga jadi sekitar ${eqBelajar} paket buku & alat tulis dengan sisa ${fmtRp(remBelajar)} untuk patungan.`
            : `Atau bisa juga jadi sekitar ${eqBelajar} paket buku & alat tulis.`;
      } else if (amount === u.sembako * 3) {
        const eqBerbuka = Math.floor(amount / u.berbuka);
        alt = `Atau bisa juga jadi ${eqBerbuka} Paket Buka Puasa sekaligus.`;
      } else if (amount >= u.sembako) {
        const eqBerbuka = Math.floor(amount / u.berbuka);
        const eqSantunan = Math.floor(amount / u.santunan);
        alt = `Atau bisa juga jadi ${eqBerbuka} Paket Buka Puasa, maupun sekitar ${eqSantunan} santunan anak yatim atau lansia.`;
      } else if (amount >= u.berbuka) {
        const eqJumat = Math.floor(amount / u.jumatBerkah);
        const remJumat = amount - eqJumat * u.jumatBerkah;
        alt =
          remJumat > 0
            ? `Atau bisa juga jadi sekitar ${eqJumat} nasi kotak Jumat Berkah dengan sisa ${fmtRp(remJumat)} untuk patungan.`
            : `Atau bisa juga jadi sekitar ${eqJumat} nasi kotak Jumat Berkah untuk warga sekitar.`;
      } else {
        alt = 'Membantu menyediakan makanan siap santap atau perlengkapan belajar bagi warga yang membutuhkan.';
      }

      const waRem = rem > 0 ? ` + sisa patungan ${fmtRp(rem)}` : '';
      return {
        headline,
        chips,
        alt,
        waSummary: `${waParts.join(' + ')}${waRem}`,
      };
    };

    const syncUI = (fromInput = false) => {
      const pay = getDonationConfig();
      const method = pay.methodLabel || 'DANA';
      const waDigits = String(pay.whatsappNumber || '6285645366974').replace(/[^\d]/g, '') || '6285645366974';

      if (!fromInput) {
        customInput.value = formatRupiahNumber(selectedAmount);
      }

      presetBtns.forEach((btn) => {
        const val = Number(btn.dataset.donateAmount);
        const isMatch = val === selectedAmount;
        btn.classList.toggle('is-selected', isMatch);
        btn.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
      });

      focusBtns.forEach((btn) => {
        const isMatch = btn.dataset.donateFocus === activeFocus;
        btn.classList.toggle('is-active', isMatch);
        btn.setAttribute('aria-selected', isMatch ? 'true' : 'false');
      });

      const impact = calculateImpact(selectedAmount, activeFocus, pay.impactUnits);
      impactEl.textContent = impact.headline;

      if (impactChipsEl) {
        if (impact.chips.length) {
          impactChipsEl.innerHTML = impact.chips
            .map(
              (c) => `<span class="donate-item-chip${c.soft ? ' donate-item-chip--soft' : ''}">${c.text}</span>`
            )
            .join('');
          impactChipsEl.hidden = false;
        } else {
          impactChipsEl.innerHTML = '';
          impactChipsEl.hidden = true;
        }
      }

      if (impactAltEl) {
        if (impact.alt) {
          impactAltEl.textContent = impact.alt;
          impactAltEl.hidden = false;
        } else {
          impactAltEl.textContent = '';
          impactAltEl.hidden = true;
        }
      }

      if (csrBadgeEl) {
        const partnerTag = getFriendlyPartnerBadge(selectedAmount, pay.impactUnits);
        if (partnerTag) {
          csrBadgeEl.textContent = partnerTag;
          csrBadgeEl.hidden = false;
        } else {
          csrBadgeEl.textContent = '';
          csrBadgeEl.hidden = true;
        }
      }

      const effectiveAmount = selectedAmount > 0 ? selectedAmount : 50000;
      const formatted = formatRupiahNumber(effectiveAmount);
      const tabLabel = FOCUS_LABELS[activeFocus] || 'Pilihan Terbaik';
      const waSummary =
        selectedAmount > 0
          ? impact.waSummary
          : calculateImpact(effectiveAmount, activeFocus, pay.impactUnits).waSummary;
      const waMessage = `Halo Pengurus ARUNA, saya ingin mengonfirmasi donasi sebesar Rp ${formatted} lewat ${method} (pilihan bantuan: ${tabLabel}, estimasi: ${waSummary}). Berikut bukti transfernya.`;
      waBtn.href = `https://wa.me/${waDigits}?text=${encodeURIComponent(waMessage)}`;
    };

    presetBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedAmount = Number(btn.dataset.donateAmount) || 50000;
        syncUI(false);
      });
    });

    focusBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeFocus = btn.dataset.donateFocus || 'auto';
        syncUI(true);
      });
    });

    customInput.addEventListener('input', () => {
      const digitsOnly = customInput.value.replace(/[^\d]/g, '').slice(0, 11);
      selectedAmount = digitsOnly ? Number(digitsOnly) : 0;
      customInput.value = formatRupiahNumber(selectedAmount);
      syncUI(true);
    });

    copyBtn?.addEventListener('click', async () => {
      const pay = getDonationConfig();
      const method = pay.methodLabel || 'DANA';
      const copyVal = String(pay.accountNumberCopy || '085645366974').trim();

      let copied = false;
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(copyVal);
          copied = true;
        }
      } catch {
        copied = false;
      }

      if (!copied) {
        const ta = document.createElement('textarea');
        ta.value = copyVal;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try {
          document.execCommand('copy');
          copied = true;
        } catch {
          copied = false;
        }
        document.body.removeChild(ta);
      }

      if (copied) {
        window.ARUNA_CMS?.showToast?.(`Nomor ${method} berhasil disalin.`);
      }
    });

    window.addEventListener('aruna:cms-updated', () => syncUI(false));
    syncUI(false);
  }

  /* ------------------------------------------------------------------------
     Single Clean Boot
     ------------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', () => {
    hydrateFromConfig();
    initPreloader();
    initHeroSkyVideo();
    initHeroQuoteRotator();
    initAboutExpandable();
    initProgramSelector();
    initRoadmapInteractive();
    initAllocationSyncHover();
    initSlideDeck();
    initDrawerAndModals();
    initDonationModal();

    const yearEl = document.getElementById('current-year');
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());
  });
})();
