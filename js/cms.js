/**
 * ============================================================================
 * ARUNA • Hidden Built-In Admin CMS Panel
 * - Hidden 5-click / 5-tap trigger on #nav-brand-trigger within 2500ms
 * - Password gate with sessionStorage persistence (no public hints/UI)
 * - Centralized localStorage persistence (`aruna_site_cms_v1`)
 * - Full 6-slide live editor with CRUD for Quotes & Programs + Export/Import/Reset
 * ============================================================================
 */

(function () {
  'use strict';

  const STORAGE_KEY = 'aruna_site_cms_v1';
  const SESSION_KEY = 'aruna_admin_unlocked';
  const SESSION_PASS_KEY = 'aruna_admin_session_pass';
  const SHEETS_URL_KEY = 'aruna_sheets_sync_url';
  // FNV-1a + length verification of authorized access key (no plaintext displayed in UI)
  const AUTH_SIG = '2344156353:11';

  const sheetsState = {
    connected: false,
    statusCode: 'unconfigured', // 'unconfigured' | 'connected' | 'error'
    statusLabel: 'Belum Dikonfigurasi',
    lastSync: '',
    summary: null,
    transactions: [],
  };

  function formatRupiah(num) {
    const n = Math.max(0, Math.round(Number(num) || 0));
    return `Rp ${n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;
  }

  function getSavedSheetsUrl() {
    try {
      const saved = localStorage.getItem(SHEETS_URL_KEY);
      if (saved && saved.trim()) return saved.trim();
    } catch {
      // Ignore storage error
    }
    return String(window.APPS_SCRIPT_URL || '').trim();
  }

  function setSavedSheetsUrl(url) {
    const clean = String(url || '').trim();
    try {
      if (clean) localStorage.setItem(SHEETS_URL_KEY, clean);
      else localStorage.removeItem(SHEETS_URL_KEY);
    } catch {
      // Ignore storage error
    }
    return clean;
  }

  function verifyKey(input) {
    if (typeof input !== 'string') return false;
    let h = 2166136261;
    for (let i = 0; i < input.length; i++) {
      h ^= input.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return `${h}:${input.length}` === AUTH_SIG;
  }

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /**
   * Allows only safe inline editorial tags (<em>, <em class="ed-serif--gold">, <code>, <br>)
   * so quotes & display headlines keep Italic Serif styling without arbitrary HTML injection.
   */
  function sanitizeEditorialHtml(str) {
    // Normalize already-escaped ampersands so '&amp;' never double-escapes into literal '&amp;'
    const normalized = String(str ?? '').replace(/&amp;/gi, '&');
    const escaped = escapeHtml(normalized);
    return escaped
      .replace(/&lt;em&gt;/gi, '<em>')
      .replace(/&lt;em class=&quot;ed-serif--gold&quot;&gt;/gi, '<em class="ed-serif--gold">')
      .replace(/&lt;\/em&gt;/gi, '</em>')
      .replace(/&lt;code&gt;/gi, '<code>')
      .replace(/&lt;\/code&gt;/gi, '</code>')
      .replace(/&lt;br\s*\/?&gt;/gi, '<br />');
  }

  function formatPctIndo(num) {
    const n = Number(num);
    if (Number.isNaN(n)) return '0%';
    return `${String(Math.round(n * 10) / 10).replace('.', ',')}%`;
  }

  /* Minimalist Duotone/Line 1.5px Stroke SVG Icons (Gold Accent Anchors for Slides 2–6) */
  const ICON_PATHS = {
    heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" fill="currentColor" fill-opacity="0.14"/>',
    compass: '<circle cx="12" cy="12" r="9" fill="currentColor" fill-opacity="0.10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" fill="currentColor" fill-opacity="0.24"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4" fill="currentColor" fill-opacity="0.16"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    sunrise: '<path d="M12 2v4"/><path d="m4.93 10.93 1.41 1.41"/><path d="M2 18h20"/><path d="m17.66 12.34 1.41-1.41"/><path d="M16 18a4 4 0 0 0-8 0" fill="currentColor" fill-opacity="0.22"/>',
    moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" fill="currentColor" fill-opacity="0.15"/><path d="M19 3v4"/><path d="M21 5h-4"/>',
    package: '<path d="M16.5 9.4 7.55 4.24"/><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" fill="currentColor" fill-opacity="0.12"/><polyline points="3.29 7 12 12 20.71 7"/><line x1="12" y1="22" x2="12" y2="12"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" fill="currentColor" fill-opacity="0.13"/><path d="M12 8v4"/><path d="M12 16h.01"/>',
    sparkles: '<path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3L12 3Z" fill="currentColor" fill-opacity="0.16"/>',
    mic: '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" fill="currentColor" fill-opacity="0.18"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="22"/>',
    'lock-shield': '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" fill="currentColor" fill-opacity="0.12"/><rect x="9.5" y="11" width="5" height="4" rx="1" fill="currentColor" fill-opacity="0.22"/><path d="M10.5 11V9.5a1.5 1.5 0 0 1 3 0V11"/>',
    eye: '<path d="M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12Z" fill="currentColor" fill-opacity="0.10"/><circle cx="12" cy="12" r="2.8" fill="currentColor" fill-opacity="0.24"/>',
    'file-check': '<path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" fill="currentColor" fill-opacity="0.12"/><polyline points="14 2 14 8 20 8"/><path d="m9 15 2 2 4-4"/>',
    landmark: '<line x1="3" y1="22" x2="21" y2="22"/><line x1="6" y1="18" x2="6" y2="11"/><line x1="10" y1="18" x2="10" y2="11"/><line x1="14" y1="18" x2="14" y2="11"/><line x1="18" y1="18" x2="18" y2="11"/><polygon points="12 2 20 7 4 7" fill="currentColor" fill-opacity="0.20"/>',
    'map-pin': '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" fill="currentColor" fill-opacity="0.14"/><circle cx="12" cy="10" r="3" fill="currentColor" fill-opacity="0.24"/>',
    aperture: '<circle cx="12" cy="12" r="9" fill="currentColor" fill-opacity="0.10"/><path d="m14.31 8 5.74 9.94"/><path d="M9.69 8h11.48"/><path d="m7.38 12 5.74-9.94"/><path d="M9.69 16 3.95 6.06"/><path d="M14.31 16H2.83"/><path d="m16.62 12-5.74 9.94"/>',
    layers: '<polygon points="12 2 2 7 12 12 22 7 12 2" fill="currentColor" fill-opacity="0.18"/><polyline points="2 12 12 17 22 12"/><polyline points="2 17 12 22 22 17"/>',
    globe: '<circle cx="12" cy="12" r="9" fill="currentColor" fill-opacity="0.10"/><path d="M3.6 9h16.8"/><path d="M3.6 15h16.8"/><path d="M11.5 3a17 17 0 0 0 0 18"/><path d="M12.5 3a17 17 0 0 1 0 18"/>',
  };

  function getArunaIcon(name, size = 16) {
    const inner = ICON_PATHS[name] || ICON_PATHS.sparkles;
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
  }

  window.ARUNA_ICONS = { get: getArunaIcon };

  /* ------------------------------------------------------------------------
     1. Data Store (Load, Merge, Save, Reset)
     ------------------------------------------------------------------------ */
  function mergeWithDefault(saved) {
    const def = clone(window.DEFAULT_SITE_DATA || {});
    if (!saved || typeof saved !== 'object' || saved.schemaVersion !== def.schemaVersion) {
      return def;
    }

    return {
      schemaVersion: def.schemaVersion,
      hero: saved.hero?.version === 2
        ? {
            ...def.hero,
            ...(saved.hero || {}),
            quotes: Array.isArray(saved.hero?.quotes) && saved.hero.quotes.length
              ? saved.hero.quotes
              : def.hero.quotes,
          }
        : {
            ...def.hero,
            quotes: Array.isArray(saved.hero?.quotes) && saved.hero.quotes.length
              ? saved.hero.quotes
              : def.hero.quotes,
            rotationIntervalMs: saved.hero?.rotationIntervalMs || def.hero.rotationIntervalMs,
          },
      about: saved.about?.version === 3
        ? {
            ...def.about,
            ...(saved.about || {}),
            missions: Array.isArray(saved.about?.missions) && saved.about.missions.length
              ? saved.about.missions
              : def.about.missions,
          }
        : {
            ...def.about,
            editorialPhotoUrl: saved.about?.editorialPhotoUrl || def.about.editorialPhotoUrl,
            editorialPhotoCaption: saved.about?.editorialPhotoCaption || def.about.editorialPhotoCaption,
          },
      programs: saved.programs?.version === 3
        ? {
            ...def.programs,
            ...(saved.programs || {}),
            items: Array.isArray(saved.programs?.items) && saved.programs.items.length
              ? saved.programs.items
              : def.programs.items,
          }
        : def.programs,
      roadmap: saved.roadmap?.version === 3
        ? {
            ...def.roadmap,
            ...(saved.roadmap || {}),
            phases: Array.isArray(saved.roadmap?.phases) && saved.roadmap.phases.length
              ? saved.roadmap.phases
              : def.roadmap.phases,
          }
        : def.roadmap,
      transparency: {
        ...def.transparency,
        ...(saved.transparency || {}),
        version: def.transparency.version,
        portalUrl:
          saved.transparency?.portalUrl &&
          !String(saved.transparency.portalUrl).includes('GANTI-ID-SHEET-TRANSPARANSI-ARUNA')
            ? saved.transparency.portalUrl
            : def.transparency.portalUrl,
        pillars:
          saved.transparency?.version === 3 && Array.isArray(saved.transparency?.pillars) && saved.transparency.pillars.length
            ? saved.transparency.pillars
            : def.transparency.pillars,
        allocations: Array.isArray(saved.transparency?.allocations) && saved.transparency.allocations.length
          ? saved.transparency.allocations
          : def.transparency.allocations,
      },
      partnership: (() => {
        const hasV2Plus =
          (saved.partnership?.version === 2 || saved.partnership?.version === 3) &&
          Boolean(saved.partnership?.actions?.volunteer && saved.partnership?.actions?.donate);
        if (!hasV2Plus) {
          return {
            ...def.partnership,
            footer: {
              ...def.partnership.footer,
              ...(saved.partnership?.footer || {}),
            },
          };
        }
        return {
          ...def.partnership,
          ...(saved.partnership || {}),
          version: def.partnership.version,
          divisions:
            saved.partnership?.version === 3 && Array.isArray(saved.partnership?.divisions) && saved.partnership.divisions.length
              ? saved.partnership.divisions
              : def.partnership.divisions,
          actions: {
            volunteer: {
              ...def.partnership.actions.volunteer,
              ...(saved.partnership.actions.volunteer || {}),
            },
            donate: {
              ...def.partnership.actions.donate,
              ...(saved.partnership.actions.donate || {}),
            },
          },
          donation: {
            ...def.partnership.donation,
            ...(saved.partnership?.donation || {}),
            impactUnits: {
              ...def.partnership.donation.impactUnits,
              ...(saved.partnership?.donation?.impactUnits || {}),
            },
          },
          footer: {
            ...def.partnership.footer,
            ...(saved.partnership?.footer || {}),
          },
        };
      })(),
    };
  }

  let siteData = (() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return mergeWithDefault(raw ? JSON.parse(raw) : null);
    } catch {
      return mergeWithDefault(null);
    }
  })();

  let draftData = clone(siteData);

  /* ------------------------------------------------------------------------
     2. Live DOM Renderer (Re-renders All 6 Slides Cleanly)
     ------------------------------------------------------------------------ */
  function setText(id, val) {
    const el = document.getElementById(id);
    if (el) el.textContent = val ?? '';
  }

  function setHtml(id, val) {
    const el = document.getElementById(id);
    if (el) el.innerHTML = sanitizeEditorialHtml(val ?? '');
  }

  function renderAllSlides(data) {
    if (!data) return;

    // --- Slide 1: Hero ---
    setText('cms-hero-subheadline', data.hero.subheadline);
    const heroQuoteEl = document.getElementById('hero-quote');
    if (heroQuoteEl && data.hero.quotes.length) {
      heroQuoteEl.innerHTML = sanitizeEditorialHtml(data.hero.quotes[0]);
    }

    // --- Slide 2: Filosofi, Visi, Editorial Photo Slot & 4 Misi ---
    setText('cms-about-label', data.about.chapterLabel);
    setHtml('cms-about-philosophy', data.about.philosophyHtml);
    setText('cms-about-attrib', data.about.philosophyAttrib);
    setText('cms-about-vision-label', data.about.visionLabel);
    setHtml('cms-about-vision', data.about.visionHtml);
    setText('cms-about-photo-caption', data.about.editorialPhotoCaption || 'Aksi Lapangan • D.I. Yogyakarta');

    const aboutPhotoSlot = document.getElementById('cms-about-photo-slot');
    const aboutPhotoImg = document.getElementById('cms-about-photo-img');
    if (aboutPhotoSlot && aboutPhotoImg) {
      const rawPhoto = String(data.about.editorialPhotoUrl || '').trim();
      const isValidPhoto = /^(https?:\/\/|assets\/|\/|\.\/)/i.test(rawPhoto);
      if (isValidPhoto) {
        aboutPhotoImg.onerror = () => {
          aboutPhotoImg.hidden = true;
          aboutPhotoImg.removeAttribute('src');
          aboutPhotoSlot.classList.remove('has-custom-photo');
        };
        aboutPhotoImg.src = rawPhoto;
        aboutPhotoImg.hidden = false;
        aboutPhotoSlot.classList.add('has-custom-photo');
      } else {
        aboutPhotoImg.onerror = null;
        aboutPhotoImg.removeAttribute('src');
        aboutPhotoImg.hidden = true;
        aboutPhotoSlot.classList.remove('has-custom-photo');
      }
    }

    const missionIcons = ['heart', 'compass', 'users', 'sunrise'];
    const missionsGrid = document.getElementById('cms-missions-grid');
    if (missionsGrid) {
      missionsGrid.innerHTML = data.about.missions
        .map(
          (m, idx) => `
          <article class="mission-col">
            <div class="card-icon-row">
              <span class="ed-icon-badge">${getArunaIcon(m.icon || missionIcons[idx % missionIcons.length], 16)}</span>
              <span class="mission-num">${escapeHtml(m.code)}</span>
            </div>
            <h3>${escapeHtml(m.title)}</h3>
            <p>${escapeHtml(m.desc)}</p>
          </article>`
        )
        .join('');
    }

    // --- Slide 3: Programs (Progressive Disclosure: 5 Scannable Cards) ---
    setText('cms-programs-label', data.programs.chapterLabel);
    setHtml('cms-programs-heading', data.programs.headingHtml);
    setText('cms-programs-aside', data.programs.aside);

    const progIcons = ['moon', 'package', 'shield', 'sparkles', 'mic'];
    const progGrid = document.getElementById('cms-program-cards');
    if (progGrid) {
      progGrid.innerHTML = data.programs.items
        .map(
          (item, i) => `
          <button type="button" class="program-card" data-prog-idx="${i}" data-stagger aria-haspopup="dialog" aria-controls="program-modal">
            <div class="program-card__head">
              <span class="ed-icon-badge ed-icon-badge--lg">${getArunaIcon(item.icon || progIcons[i % progIcons.length], 18)}</span>
              <span class="program-card__num">${String(i + 1).padStart(2, '0')}</span>
            </div>
            <div class="program-card__body">
              <h3 class="program-card__title">${escapeHtml(item.title)}</h3>
              <p class="program-card__tagline">${escapeHtml(item.tagline || item.desc || '')}</p>
            </div>
            <span class="program-card__cue">Lihat Detail <span aria-hidden="true">→</span></span>
          </button>`
        )
        .join('');
    }

    // --- Slide 4: Roadmap (Visual Stepper Timeline) ---
    setText('cms-roadmap-label', data.roadmap.chapterLabel);
    setHtml('cms-roadmap-heading', data.roadmap.headingHtml);
    setText('cms-roadmap-aside', data.roadmap.aside);

    const roadmapIcons = ['layers', 'map-pin', 'sparkles'];
    const roadmapEl = document.getElementById('cms-roadmap-timeline');
    if (roadmapEl) {
      const totalPhases = data.roadmap.phases.length;
      roadmapEl.innerHTML = data.roadmap.phases
        .map((ph, idx) => {
          const isFirst = idx === 0;
          const isLast = idx === totalPhases - 1;
          const pointsHtml =
            Array.isArray(ph.shortPoints) && ph.shortPoints.length
              ? ph.shortPoints
                  .map(
                    (pt) =>
                      `<li><strong>${escapeHtml(pt.label)}:</strong> ${escapeHtml(pt.text)}</li>`
                  )
                  .join('')
              : (ph.bullets || []).map((b) => `<li>${sanitizeEditorialHtml(b)}</li>`).join('');
          return `
          <article class="roadmap-step${isFirst ? ' is-highlighted' : ''}" tabindex="0" data-stagger>
            <div class="roadmap-step__track" aria-hidden="true">
              <span class="roadmap-node">${idx + 1}</span>
              <span class="roadmap-connector${isLast ? ' roadmap-connector--end' : ''}"></span>
            </div>
            <div class="roadmap-card">
              <div class="roadmap-card__top">
                <div class="roadmap-card__meta">
                  <span class="phase-badge">${escapeHtml(ph.badge)}</span>
                  <span class="phase-dot" aria-hidden="true">•</span>
                  <span class="phase-period">${escapeHtml(ph.period)}</span>
                </div>
                <span class="ed-icon-badge ed-icon-badge--sm">${getArunaIcon(ph.icon || roadmapIcons[idx % roadmapIcons.length], 15)}</span>
              </div>
              <h3>${escapeHtml(ph.title)}</h3>
              <p class="roadmap-card__core">${sanitizeEditorialHtml(ph.desc)}</p>
              <ul class="roadmap-deliverables">
                ${pointsHtml}
              </ul>
              <button type="button" class="roadmap-detail-cue" data-roadmap-detail="${idx}" aria-haspopup="dialog" aria-controls="roadmap-modal">
                Lihat detail <span aria-hidden="true">→</span>
              </button>
            </div>
          </article>`;
        })
        .join('');
    }

    // --- Slide 5: Transparansi & Alokasi ---
    setText('cms-trans-label', data.transparency.chapterLabel);
    setHtml('cms-trans-heading', data.transparency.headingHtml);
    setText('cms-alloc-eyebrow', data.transparency.allocationEyebrow);
    setHtml('cms-alloc-heading', data.transparency.allocationHeadingHtml);
    setText('cms-portal-label', data.transparency.portalLabel);
    setText('cms-lpj-label', data.transparency.lpjBtnLabel);

    const resolvedPortalUrl =
      String(data.transparency.portalUrl || '').trim() ||
      window.DEFAULT_SITE_DATA.transparency.portalUrl;
    document.querySelectorAll('[data-transparency-link]').forEach((a) => {
      if (resolvedPortalUrl) a.href = resolvedPortalUrl;
    });

    const pillarIcons = ['lock-shield', 'eye', 'file-check'];
    const pillarsEl = document.getElementById('cms-trans-pillars');
    if (pillarsEl) {
      pillarsEl.innerHTML = data.transparency.pillars
        .map(
          (p, idx) => `
          <article class="gov-pillar" data-stagger>
            <div class="card-icon-row card-icon-row--sm">
              <span class="ed-icon-badge ed-icon-badge--sm">${getArunaIcon(p.icon || pillarIcons[idx % pillarIcons.length], 14)}</span>
              <span class="mission-num">${escapeHtml(p.code)}</span>
            </div>
            <h3>${escapeHtml(p.title)}</h3>
            <p>${escapeHtml(p.desc)}</p>
          </article>`
        )
        .join('');
    }

    const slide5Active = document.getElementById('transparansi')?.classList.contains('is-active');
    const colors = ['gold', 'ivory', 'forest', 'terracotta'];
    const defaultTargets = [15000000, 7000000, 2500000, 2500000];
    const totalPct = data.transparency.allocations.reduce((sum, a) => sum + (Math.max(0, Number(a.pct) || 0)), 0) || 100;

    const stackedBar = document.getElementById('cms-alloc-stacked-bar');
    if (stackedBar) {
      stackedBar.innerHTML = data.transparency.allocations
        .map((a, idx) => {
          const pct = Math.max(0, Math.min(100, Number(a.pct) || 0));
          const normWidth = Math.round((pct / totalPct) * 1000) / 10;
          const tone = a.color || colors[idx % colors.length];
          return `<div class="alloc-seg alloc-seg--${escapeHtml(tone)}" data-alloc-idx="${idx}" data-alloc-width="${normWidth}%" style="width: ${slide5Active ? `${normWidth}%` : '0%'};" title="${escapeHtml(a.label)}: ${formatPctIndo(pct)}"></div>`;
        })
        .join('');
    }

    const allocList = document.getElementById('cms-alloc-list');
    if (allocList) {
      allocList.innerHTML = data.transparency.allocations
        .map((a, idx) => {
          const pct = Math.max(0, Math.min(100, Number(a.pct) || 0));
          const tone = a.color || colors[idx % colors.length];
          const targetVal = Number(a.target) > 0 ? Number(a.target) : defaultTargets[idx] || 0;
          const realVal = Number(a.realisasi) || 0;
          const targetSpan = targetVal > 0 ? `<span class="alloc-card__target">• Target ${formatRupiah(targetVal)}</span>` : '';
          const realBadge = realVal > 0 ? `<span class="alloc-card__realisasi">Tersalurkan: ${formatRupiah(realVal)}</span>` : '';
          return `
            <article class="alloc-card" data-alloc-idx="${idx}">
              <div class="alloc-card__head">
                <div class="alloc-card__title-wrap">
                  <span class="alloc-dot alloc-dot--${escapeHtml(tone)}" aria-hidden="true"></span>
                  <span class="alloc-item__title">${escapeHtml(a.label)}</span>
                </div>
                <div class="alloc-card__share">
                  <span class="alloc-item__pct">Porsi ${formatPctIndo(pct)}</span>
                  ${targetSpan}
                </div>
              </div>
              <p class="alloc-item__note">${escapeHtml(a.note)}</p>
              ${realBadge}
            </article>`;
        })
        .join('');
    }

    const modalTable = document.getElementById('cms-modal-alloc-table');
    if (modalTable) {
      modalTable.innerHTML = data.transparency.allocations
        .map(
          (a) => `<div class="modal-table__row"><span>${escapeHtml(a.label)}</span><strong>${formatPctIndo(a.pct)}</strong></div>`
        )
        .join('');
    }

    // --- Slide 6: Struktur 4 Divisi, Dual Action (Relawan & Donasi) & Footer ---
    setText('cms-p6-label', data.partnership.chapterLabel);
    setHtml('cms-p6-heading', data.partnership.headingHtml);
    setText('cms-div-suffix', data.partnership.totalSuffix);

    const totalCore = data.partnership.divisions.reduce((sum, d) => sum + (Number(d.count) || 0), 0);
    setText('cms-div-total', String(totalCore));

    const divIcons = ['landmark', 'map-pin', 'aperture', 'globe'];
    const divGrid = document.getElementById('cms-divisions-grid');
    if (divGrid) {
      divGrid.innerHTML = data.partnership.divisions
        .map(
          (d, idx) => `
          <article class="division-mini">
            <div class="division-mini__top">
              <div class="division-mini__count">${String(Number(d.count) || 0)} <span>Personel</span></div>
              <span class="ed-icon-badge ed-icon-badge--sm">${getArunaIcon(d.icon || divIcons[idx % divIcons.length], 14)}</span>
            </div>
            <h4>${escapeHtml(d.name)}</h4>
            <p>${sanitizeEditorialHtml(d.desc)}</p>
          </article>`
        )
        .join('');
    }

    const safeHref = (rawUrl, fallback) => {
      const trimmed = String(rawUrl || '').trim();
      if (/^(https?:\/\/|mailto:|#)/i.test(trimmed)) return trimmed;
      return fallback;
    };

    const normalizeWaNumber = (raw, fallback = '6285645366974') => {
      let digits = String(raw || '').replace(/[^\d]/g, '');
      if (digits.startsWith('0')) digits = `62${digits.slice(1)}`;
      return digits || fallback;
    };

    const volDefault = window.DEFAULT_SITE_DATA.partnership.actions.volunteer;
    const vol = data.partnership.actions?.volunteer || volDefault;
    const don = data.partnership.actions?.donate || window.DEFAULT_SITE_DATA.partnership.actions.donate;

    setText('cms-vol-eyebrow', vol.eyebrow);
    setText('cms-vol-title', vol.title);
    setText('cms-vol-desc', vol.desc);
    setText('cms-vol-cta', vol.ctaLabel);
    const volBtn = document.getElementById('cms-volunteer-btn');
    if (volBtn) {
      const volunteerWaNumber = normalizeWaNumber(vol.whatsappNumber || volDefault.whatsappNumber);
      const volunteerWaMessage = vol.whatsappMessage ?? volDefault.whatsappMessage;
      volBtn.href = `https://wa.me/${volunteerWaNumber}?text=${encodeURIComponent(volunteerWaMessage)}`;
    }

    setText('cms-don-eyebrow', don.eyebrow);
    setText('cms-don-title', don.title);
    setText('cms-don-desc', don.desc);
    setText('cms-don-cta', don.ctaLabel);

    // Donation Modal Payment Config
    const pay = data.partnership.donation || window.DEFAULT_SITE_DATA.partnership.donation;
    setText('cms-donate-method', pay.methodLabel || 'DANA');
    setText('cms-donate-method-sub', pay.methodSublabel || 'E-Wallet Resmi');
    setText('cms-donate-display-num', pay.accountNumberDisplay || '+62 856-4536-6974');
    setText('cms-donate-holder', pay.accountHolder || 'a.n. Kas ARUNA / Bendahara Adam Nafis');
    setText('cms-donate-qris-note', `Untuk sementara gunakan kanal ${pay.methodLabel || 'DANA'} resmi di samping.`);

    const qrisPlaceholder = document.getElementById('donate-qris-placeholder');
    const qrisMedia = document.getElementById('donate-qris-media');
    const qrisImg = document.getElementById('donate-qris-img');
    const qrisUrl = String(pay.qrisImageUrl || '').trim();
    if (qrisPlaceholder && qrisMedia && qrisImg) {
      if (/^(https?:\/\/|assets\/|data:image\/)/i.test(qrisUrl)) {
        qrisImg.src = qrisUrl;
        qrisPlaceholder.hidden = true;
        qrisMedia.hidden = false;
      } else {
        qrisImg.removeAttribute('src');
        qrisPlaceholder.hidden = false;
        qrisMedia.hidden = true;
      }
    }

    // Footer
    const email = data.partnership.footer.email || 'kemitraan@arunaforhumanity.org';
    setText('cms-footer-org', data.partnership.footer.orgName);
    setText('cms-footer-loc', data.partnership.footer.location);

    document.querySelectorAll('[data-ig-link]').forEach((a) => {
      if (data.partnership.footer.instagramUrl) {
        a.href = safeHref(data.partnership.footer.instagramUrl, 'https://www.instagram.com/arunaforhumanity');
      }
    });
    document.querySelectorAll('[data-ig-text]').forEach((el) => {
      el.textContent = data.partnership.footer.instagramHandle || '@arunaforhumanity';
    });
    document.querySelectorAll('[data-email-link]').forEach((a) => {
      a.href = `mailto:${email}`;
    });
    document.querySelectorAll('[data-email-text]').forEach((el) => {
      el.textContent = email;
    });

    renderSheetsLiveUI();

    // Notify main.js so Slide 1 quote rotator & Slide 3 program selector re-sync seamlessly
    window.dispatchEvent(new CustomEvent('aruna:cms-updated', { detail: data }));
  }

  /* ------------------------------------------------------------------------
     2b. Google Sheets Live Sync Renderer (Slide 5 + Mutasi Donasi Publik)
     ------------------------------------------------------------------------ */
  function renderSheetsLiveUI() {
    const liveBadge = document.getElementById('sheets-live-badge');
    const liveTimeEl = document.getElementById('sheets-live-time');
    const masukEl = document.getElementById('sheets-total-masuk');
    const keluarEl = document.getElementById('sheets-total-keluar');
    const targetEl = document.getElementById('sheets-target-dana');
    const fundingLabelEl = document.getElementById('sheets-funding-label');
    const fundingBarEl = document.getElementById('sheets-funding-bar');
    const fundingFillEl = document.getElementById('sheets-funding-fill');

    const modalMasuk = document.getElementById('mutasi-modal-masuk');
    const modalKeluar = document.getElementById('mutasi-modal-keluar');
    const modalStatus = document.getElementById('mutasi-modal-status');
    const mutasiList = document.getElementById('mutasi-list');

    const defaultSumTarget = (siteData.transparency?.allocations || []).reduce((acc, a) => acc + (Number(a.target) || 0), 0) || 27000000;
    const totalMasuk = sheetsState.connected && sheetsState.summary ? Number(sheetsState.summary.totalDonasiMasuk) || 0 : 0;
    const totalKeluar = sheetsState.connected && sheetsState.summary ? Number(sheetsState.summary.totalTersalurkan) || 0 : 0;
    const targetDana =
      sheetsState.connected && sheetsState.summary && Number(sheetsState.summary.targetDana) > 0
        ? Number(sheetsState.summary.targetDana)
        : defaultSumTarget;

    const rawPct = targetDana > 0 ? Math.min(100, Math.max(0, (totalMasuk / targetDana) * 100)) : 0;
    const displayPct = rawPct === 0 ? '0%' : formatPctIndo(rawPct);
    const slide5Active = document.getElementById('transparansi')?.classList.contains('is-active');

    if (masukEl) {
      const isZeroIn = totalMasuk <= 0;
      masukEl.textContent = isZeroIn ? 'Segera Dibuka' : formatRupiah(totalMasuk);
      masukEl.classList.toggle('is-status-label', isZeroIn);
    }
    if (keluarEl) {
      const isZeroOut = totalKeluar <= 0;
      keluarEl.textContent = isZeroOut ? 'Tahap Persiapan' : formatRupiah(totalKeluar);
      keluarEl.classList.toggle('is-status-label', isZeroOut);
    }
    if (targetEl) targetEl.textContent = formatRupiah(targetDana);
    if (fundingLabelEl) {
      if (totalMasuk <= 0) {
        fundingLabelEl.innerHTML = `Status Program: <strong class="is-prelaunch">Persiapan &amp; Finalisasi Sistem</strong> (Target ${formatRupiah(targetDana)})`;
      } else {
        fundingLabelEl.innerHTML = `Progres Dana Terkumpul Saat Ini: <strong>${displayPct}</strong> dari target ${formatRupiah(targetDana)}`;
      }
    }
    if (fundingBarEl) fundingBarEl.setAttribute('aria-valuenow', String(Math.round(rawPct)));
    if (fundingFillEl) {
      fundingFillEl.dataset.allocWidth = `${Math.round(rawPct * 10) / 10}%`;
      fundingFillEl.style.width = slide5Active ? `${Math.round(rawPct * 10) / 10}%` : '0%';
    }

    if (sheetsState.connected && sheetsState.summary) {
      if (liveBadge && liveTimeEl) {
        liveTimeEl.textContent = `Terakhir diperbarui: ${sheetsState.lastSync || 'Baru saja'}`;
        liveBadge.hidden = false;
      }

      if (modalMasuk) modalMasuk.textContent = formatRupiah(totalMasuk);
      if (modalKeluar) modalKeluar.textContent = formatRupiah(totalKeluar);
      if (modalStatus) {
        modalStatus.textContent = `Terhubung • ${sheetsState.lastSync || 'Live'}`;
        modalStatus.classList.add('is-live');
      }
    } else {
      if (liveBadge) liveBadge.hidden = true;
      if (modalMasuk) modalMasuk.textContent = formatRupiah(0);
      if (modalKeluar) modalKeluar.textContent = formatRupiah(0);
      if (modalStatus) {
        modalStatus.textContent = 'Mode Data Default';
        modalStatus.classList.remove('is-live');
      }
    }

    if (mutasiList) {
      const publicTx = (sheetsState.transactions || []).filter((tx) => {
        const cat = String(tx?.kategori || '').trim().toLowerCase();
        return cat === 'donasi' || cat === 'santunan';
      });

      if (!publicTx.length) {
        mutasiList.innerHTML = `
          <div class="mutasi-empty">
            <p class="mutasi-empty__title">${sheetsState.connected ? 'Belum ada transaksi Donasi atau Santunan yang tercatat.' : 'Belum ada mutasi publik yang tersinkronisasi saat ini.'}</p>
            <p class="mutasi-empty__sub">Setelah terhubung ke Google Sheets resmi ARUNA, seluruh catatan Donasi masuk dan penyaluran Santunan beserta tautan nota akan tampil otomatis di sini.</p>
          </div>`;
      } else {
        mutasiList.innerHTML = publicTx
          .map((tx) => {
            const jenisLower = String(tx.jenis || 'Masuk').trim().toLowerCase();
            const isOut = jenisLower === 'keluar' || jenisLower === 'pengeluaran' || jenisLower === 'penyaluran';
            const sign = isOut ? '-' : '+';
            const amtClass = isOut ? 'mutasi-row__amount--out' : 'mutasi-row__amount--in';
            const buktiSafe = /^https?:\/\//i.test(String(tx.buktiUrl || '').trim()) ? String(tx.buktiUrl).trim() : '';
            const notaBtn = buktiSafe
              ? `<a href="${escapeHtml(buktiSafe)}" target="_blank" rel="noopener noreferrer" class="mutasi-nota-btn">Lihat Nota <span aria-hidden="true">↗</span></a>`
              : '';
            return `
              <div class="mutasi-row">
                <div class="mutasi-row__left">
                  <div class="mutasi-row__meta">
                    <span class="mutasi-cat-pill">${escapeHtml(tx.kategori || 'Donasi')}</span>
                    <span>${escapeHtml(tx.tanggal || '')}</span>
                    <span>•</span>
                    <span>${escapeHtml(isOut ? 'Penyaluran' : 'Pemasukan')}</span>
                  </div>
                  <div class="mutasi-row__desc">${escapeHtml(tx.keterangan || 'Transaksi publik ARUNA')}</div>
                </div>
                <div class="mutasi-row__right">
                  <span class="mutasi-row__amount ${amtClass}">${sign} ${formatRupiah(tx.nominal)}</span>
                  ${notaBtn}
                </div>
              </div>`;
          })
          .join('');
      }
    }
  }

  function applySheetsPayload(payload) {
    if (!payload || payload.ok === false) return false;

    const colors = ['gold', 'ivory', 'forest', 'terracotta'];
    let updatedData = clone(siteData);

    // 1. Optional CMS overrides from CMS_Konten tab
    if (payload.cms && typeof payload.cms === 'object') {
      updatedData = mergeWithDefault(payload.cms);
    }

    // 2. Live Allocations from Transparansi_Publik tab (supports allocations or Transparansi_Publik key)
    const rawAlloc = Array.isArray(payload.allocations)
      ? payload.allocations
      : Array.isArray(payload.Transparansi_Publik)
        ? payload.Transparansi_Publik
        : null;
    if (rawAlloc && rawAlloc.length) {
      const prevDefaults = window.DEFAULT_SITE_DATA?.transparency?.allocations || [];
      updatedData.transparency.allocations = rawAlloc.map((row, idx) => ({
        label: String(row.label || row.Kategori || prevDefaults[idx]?.label || `Pos Alokasi ${idx + 1}`),
        pct: Math.max(0, Math.min(100, Number(row.pct ?? row.Persentase) || 0)),
        target: Number(row.target ?? row.Nominal_Target) || prevDefaults[idx]?.target || 0,
        realisasi: Number(row.realisasi ?? row.Nominal_Realisasi) || 0,
        note: String(row.note || row.Keterangan || prevDefaults[idx]?.note || ''),
        color: row.color || colors[idx % colors.length],
      }));
    }

    // 3. Live Summary & Public Transactions (strictly filtered Donasi / Santunan only)
    const summary = payload.summary || {};
    const nowFallback = new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date()) + ' WIB';

    const rawTx = Array.isArray(payload.transactions)
      ? payload.transactions
      : Array.isArray(payload.TRANSAKSI)
        ? payload.TRANSAKSI
        : [];
    const normalizedTx = rawTx
      .map((tx, i) => ({
        id: String(tx.id || tx.ID || `TX-${i + 1}`),
        tanggal: String(tx.tanggal || tx.Tanggal || ''),
        jenis: String(tx.jenis || tx.Jenis || 'Masuk'),
        kategori: String(tx.kategori || tx.Kategori || ''),
        keterangan: String(tx.keterangan || tx.Keterangan || ''),
        nominal: Number(tx.nominal ?? tx.Nominal) || 0,
        buktiUrl: String(tx.buktiUrl || tx.Bukti_URL || ''),
      }))
      .filter((tx) => {
        const c = tx.kategori.trim().toLowerCase();
        return c === 'donasi' || c === 'santunan';
      });

    sheetsState.connected = true;
    sheetsState.statusCode = 'connected';
    sheetsState.lastSync = String(summary.updateTerakhir || payload.updatedAt || nowFallback);
    sheetsState.statusLabel = 'Terhubung';
    sheetsState.summary = {
      totalDonasiMasuk: Number(summary.totalDonasiMasuk ?? summary.Total_Donasi_Masuk) || 0,
      totalTersalurkan: Number(summary.totalTersalurkan ?? summary.Total_Tersalurkan) || 0,
      targetDana: Number(summary.targetDana ?? summary.Target_Dana) || 27000000,
    };
    sheetsState.transactions = normalizedTx;

    siteData = updatedData;
    draftData = clone(siteData);
    renderAllSlides(siteData);
    renderSheetsLiveUI();

    // Update Slide 5 progress bar widths smoothly if Slide 5 is currently visible
    if (document.getElementById('transparansi')?.classList.contains('is-active')) {
      requestAnimationFrame(() => {
        document.querySelectorAll('[data-alloc-width]').forEach((bar) => {
          bar.style.width = bar.dataset.allocWidth || '0%';
        });
      });
    }

    return true;
  }

  async function pullFromGoogleSheets({ silent = true, customUrl } = {}) {
    const targetUrl = String(customUrl !== undefined ? customUrl : getSavedSheetsUrl()).trim();
    if (!targetUrl || !/^https?:\/\//i.test(targetUrl)) {
      sheetsState.connected = false;
      sheetsState.statusCode = 'unconfigured';
      sheetsState.statusLabel = 'Belum Dikonfigurasi';
      renderSheetsLiveUI();
      if (!silent) showToast('Masukkan URL Web App Google Apps Script (.../exec) terlebih dahulu.');
      return { ok: false, reason: 'missing_url' };
    }

    try {
      const res = await fetch(targetUrl, { method: 'GET', cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      if (!json || json.ok === false) {
        throw new Error(json?.error || 'Respons tidak valid');
      }

      applySheetsPayload(json);
      if (!silent) {
        rebuildAllEditorPanes();
        showToast('Sinkronisasi berhasil! Data live Google Sheets telah diterapkan.');
      }
      return { ok: true, data: json };
    } catch {
      sheetsState.connected = false;
      sheetsState.statusCode = 'error';
      sheetsState.statusLabel = 'Gagal Terhubung';
      renderSheetsLiveUI();
      if (!silent) {
        buildSheetsSyncEditor();
        showToast('Gagal menarik data. Periksa URL Web App & izin akses "Anyone".');
      }
      return { ok: false, reason: 'network_error' };
    }
  }

  async function pushToGoogleSheets() {
    const targetUrl = getSavedSheetsUrl();
    if (!targetUrl || !/^https?:\/\//i.test(targetUrl)) {
      showToast('Isi & simpan URL Web App Google Apps Script (.../exec) terlebih dahulu.');
      return { ok: false };
    }

    let adminPassword = '';
    try {
      adminPassword = sessionStorage.getItem(SESSION_PASS_KEY) || '';
    } catch {
      adminPassword = '';
    }
    if (!adminPassword) {
      adminPassword = window.prompt('Konfirmasi ulang kata sandi admin untuk menyimpan ke Google Sheets:') || '';
      if (!adminPassword || !verifyKey(adminPassword)) {
        showToast('Kata sandi admin tidak valid.');
        return { ok: false };
      }
      try {
        sessionStorage.setItem(SESSION_PASS_KEY, adminPassword);
      } catch {
        // Ignore
      }
    }

    // Persist locally first
    siteData = mergeWithDefault(clone(draftData));
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(siteData));
    } catch {
      // Ignore
    }
    renderAllSlides(siteData);

    try {
      const payload = {
        password: adminPassword,
        action: 'save_cms',
        cms: siteData,
        allocations: siteData.transparency.allocations,
      };
      // Use text/plain to avoid CORS preflight failures with Google Apps Script Web Apps
      const res = await fetch(targetUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      if (!json || json.ok === false) {
        throw new Error(json?.error || 'Gagal menyimpan ke Google Sheets');
      }

      sheetsState.connected = true;
      sheetsState.statusCode = 'connected';
      sheetsState.statusLabel = 'Terhubung';
      sheetsState.lastSync = json.updatedAt || sheetsState.lastSync || 'Baru saja';
      renderSheetsLiveUI();
      buildSheetsSyncEditor();
      showToast('Berhasil disimpan lokal & didorong ke Google Sheets!');
      return { ok: true, data: json };
    } catch {
      sheetsState.statusCode = 'error';
      sheetsState.statusLabel = 'Gagal Terhubung';
      buildSheetsSyncEditor();
      showToast('Tersimpan lokal, tetapi gagal mendorong ke Google Sheets. Cek URL & Deploy Web App.');
      return { ok: false };
    }
  }

  /* ------------------------------------------------------------------------
     3. Toast Feedback
     ------------------------------------------------------------------------ */
  let toastTimer = null;
  function showToast(msg) {
    const toast = document.getElementById('cms-toast');
    const txt = document.getElementById('cms-toast-text');
    if (!toast || !txt) return;
    txt.textContent = msg;
    toast.classList.add('is-visible');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2800);
  }

  /* ------------------------------------------------------------------------
     4. Admin CMS Editor Form Builders (All 6 Slides)
     ------------------------------------------------------------------------ */
  function buildSlide1Editor() {
    const pane = document.querySelector('[data-cms-pane="slide1"]');
    if (!pane) return;
    const h = draftData.hero;

    pane.innerHTML = `
      <div class="cms-group">
        <div class="cms-group__head">
          <span class="cms-group__title">Slide 1 • Identitas Hero &amp; Pengaturan Rotasi</span>
        </div>
        <div class="cms-field" style="max-width: 340px;">
          <label class="cms-label" for="f-hero-interval">Interval Rotasi Kutipan (ms)</label>
          <input id="f-hero-interval" type="number" min="2000" max="20000" step="500" class="cms-input" value="${Number(h.rotationIntervalMs) || 5000}" />
        </div>
        <div class="cms-field">
          <label class="cms-label" for="f-hero-sub">Subheadline Hero</label>
          <textarea id="f-hero-sub" class="cms-textarea">${escapeHtml(h.subheadline)}</textarea>
        </div>
      </div>

      <div class="cms-group">
        <div class="cms-group__head">
          <div>
            <span class="cms-group__title">Daftar Kutipan Berotasi (${h.quotes.length})</span>
            <p class="cms-hint" style="margin-top: 2px;">Gunakan tag &lt;em&gt;kata&lt;/em&gt; untuk menampilkan aksen Italic Serif.</p>
          </div>
          <button type="button" class="cms-btn cms-btn--gold cms-btn--sm" id="cms-add-quote">+ Tambah Kutipan</button>
        </div>
        <div id="cms-quotes-list" style="display: flex; flex-direction: column; gap: 0.75rem;">
          ${h.quotes
            .map(
              (q, idx) => `
            <div class="cms-item-card">
              <div class="cms-item-card__head">
                <span class="cms-item-card__num">Kutipan #${idx + 1}</span>
                ${h.quotes.length > 1 ? `<button type="button" class="cms-btn cms-btn--danger cms-btn--sm" data-del-quote="${idx}">Hapus</button>` : ''}
              </div>
              <textarea class="cms-textarea" data-quote-idx="${idx}" style="min-height: 60px;">${escapeHtml(q)}</textarea>
            </div>`
            )
            .join('')}
        </div>
      </div>
    `;

    pane.querySelector('#f-hero-interval').addEventListener('input', (e) => {
      draftData.hero.rotationIntervalMs = Math.max(2000, Number(e.target.value) || 5000);
    });
    pane.querySelector('#f-hero-sub').addEventListener('input', (e) => { draftData.hero.subheadline = e.target.value; });

    pane.querySelectorAll('[data-quote-idx]').forEach((ta) => {
      ta.addEventListener('input', (e) => {
        draftData.hero.quotes[Number(ta.dataset.quoteIdx)] = e.target.value;
      });
    });

    pane.querySelector('#cms-add-quote').addEventListener('click', () => {
      draftData.hero.quotes.push('Kutipan baru ARUNA dengan <em>aksen serif.</em>');
      buildSlide1Editor();
    });

    pane.querySelectorAll('[data-del-quote]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (draftData.hero.quotes.length <= 1) return;
        draftData.hero.quotes.splice(Number(btn.dataset.delQuote), 1);
        buildSlide1Editor();
      });
    });
  }

  function buildSlide2Editor() {
    const pane = document.querySelector('[data-cms-pane="slide2"]');
    if (!pane) return;
    const a = draftData.about;

    pane.innerHTML = `
      <div class="cms-group">
        <div class="cms-group__head"><span class="cms-group__title">Slide 2 • Filosofi &amp; Visi Resmi</span></div>
        <div class="cms-grid-2">
          <div class="cms-field">
            <label class="cms-label" for="f-about-label">Label Seksi</label>
            <input id="f-about-label" class="cms-input" value="${escapeHtml(a.chapterLabel)}" />
          </div>
          <div class="cms-field">
            <label class="cms-label" for="f-about-attrib">Atribusi Filosofi</label>
            <input id="f-about-attrib" class="cms-input" value="${escapeHtml(a.philosophyAttrib)}" />
          </div>
        </div>
        <div class="cms-field">
          <label class="cms-label" for="f-about-phil">Narasi Filosofi (mendukung &lt;em&gt;...&lt;/em&gt;)</label>
          <textarea id="f-about-phil" class="cms-textarea">${escapeHtml(a.philosophyHtml)}</textarea>
        </div>
        <div class="cms-grid-2">
          <div class="cms-field">
            <label class="cms-label" for="f-about-vlabel">Label Visi</label>
            <input id="f-about-vlabel" class="cms-input" value="${escapeHtml(a.visionLabel)}" />
          </div>
          <div class="cms-field">
            <label class="cms-label" for="f-about-vision">Pernyataan Visi (mendukung &lt;em&gt;...&lt;/em&gt;)</label>
            <textarea id="f-about-vision" class="cms-textarea" style="min-height: 62px;">${escapeHtml(a.visionHtml)}</textarea>
          </div>
        </div>
        <div class="cms-grid-2">
          <div class="cms-field">
            <label class="cms-label" for="f-about-photo">Foto Editorial Lapangan / Tim (URL atau path lokal, opsional)</label>
            <input id="f-about-photo" class="cms-input" placeholder="Kosongkan untuk visual fajar ambient" value="${escapeHtml(a.editorialPhotoUrl || '')}" />
          </div>
          <div class="cms-field">
            <label class="cms-label" for="f-about-photo-cap">Keterangan Bingkai Foto</label>
            <input id="f-about-photo-cap" class="cms-input" placeholder="Aksi Lapangan • D.I. Yogyakarta" value="${escapeHtml(a.editorialPhotoCaption || '')}" />
          </div>
        </div>
      </div>

      <div class="cms-group">
        <div class="cms-group__head"><span class="cms-group__title">Empat Pilar Misi Utama</span></div>
        <div class="cms-grid-2">
          ${a.missions
            .map(
              (m, idx) => `
            <div class="cms-item-card">
              <span class="cms-item-card__num">${escapeHtml(m.code)}</span>
              <div class="cms-field">
                <label class="cms-label">Judul Misi #${idx + 1}</label>
                <input class="cms-input" data-m-title="${idx}" value="${escapeHtml(m.title)}" />
              </div>
              <div class="cms-field">
                <label class="cms-label">Deskripsi</label>
                <textarea class="cms-textarea" data-m-desc="${idx}">${escapeHtml(m.desc)}</textarea>
              </div>
            </div>`
            )
            .join('')}
        </div>
      </div>
    `;

    pane.querySelector('#f-about-label').addEventListener('input', (e) => { draftData.about.chapterLabel = e.target.value; });
    pane.querySelector('#f-about-attrib').addEventListener('input', (e) => { draftData.about.philosophyAttrib = e.target.value; });
    pane.querySelector('#f-about-phil').addEventListener('input', (e) => { draftData.about.philosophyHtml = e.target.value; });
    pane.querySelector('#f-about-vlabel').addEventListener('input', (e) => { draftData.about.visionLabel = e.target.value; });
    pane.querySelector('#f-about-vision').addEventListener('input', (e) => { draftData.about.visionHtml = e.target.value; });
    pane.querySelector('#f-about-photo').addEventListener('input', (e) => { draftData.about.editorialPhotoUrl = e.target.value; });
    pane.querySelector('#f-about-photo-cap').addEventListener('input', (e) => { draftData.about.editorialPhotoCaption = e.target.value; });

    pane.querySelectorAll('[data-m-title]').forEach((inp) => {
      inp.addEventListener('input', (e) => { draftData.about.missions[Number(inp.dataset.mTitle)].title = e.target.value; });
    });
    pane.querySelectorAll('[data-m-desc]').forEach((ta) => {
      ta.addEventListener('input', (e) => { draftData.about.missions[Number(ta.dataset.mDesc)].desc = e.target.value; });
    });
  }

  function buildSlide3Editor() {
    const pane = document.querySelector('[data-cms-pane="slide3"]');
    if (!pane) return;
    const p = draftData.programs;

    pane.innerHTML = `
      <div class="cms-group">
        <div class="cms-group__head"><span class="cms-group__title">Slide 3 • Header Program &amp; Bidang Aksi</span></div>
        <div class="cms-grid-2">
          <div class="cms-field">
            <label class="cms-label" for="f-prog-label">Label Seksi</label>
            <input id="f-prog-label" class="cms-input" value="${escapeHtml(p.chapterLabel)}" />
          </div>
          <div class="cms-field">
            <label class="cms-label" for="f-prog-cta">Label Tombol CTA</label>
            <input id="f-prog-cta" class="cms-input" value="${escapeHtml(p.ctaLabel)}" />
          </div>
        </div>
        <div class="cms-field">
          <label class="cms-label" for="f-prog-heading">Tajuk Seksi (mendukung &lt;em&gt;...&lt;/em&gt;)</label>
          <input id="f-prog-heading" class="cms-input" value="${escapeHtml(p.headingHtml)}" />
        </div>
        <div class="cms-field">
          <label class="cms-label" for="f-prog-aside">Pengantar Singkat</label>
          <textarea id="f-prog-aside" class="cms-textarea" style="min-height: 60px;">${escapeHtml(p.aside)}</textarea>
        </div>
      </div>

      <div class="cms-group">
        <div class="cms-group__head">
          <span class="cms-group__title">Daftar Program Utama (${p.items.length})</span>
          <button type="button" class="cms-btn cms-btn--gold cms-btn--sm" id="cms-add-prog">+ Tambah Program</button>
        </div>
        ${p.items
          .map(
            (item, idx) => `
          <div class="cms-item-card">
            <div class="cms-item-card__head">
              <span class="cms-item-card__num">Program #${idx + 1}</span>
              ${p.items.length > 1 ? `<button type="button" class="cms-btn cms-btn--danger cms-btn--sm" data-del-prog="${idx}">Hapus</button>` : ''}
            </div>
            <div class="cms-grid-3">
              <div class="cms-field">
                <label class="cms-label">Tag Ringkas (Tab)</label>
                <input class="cms-input" data-p-field="shortTag" data-p-idx="${idx}" value="${escapeHtml(item.shortTag)}" />
              </div>
              <div class="cms-field">
                <label class="cms-label">Kategori</label>
                <input class="cms-input" data-p-field="category" data-p-idx="${idx}" value="${escapeHtml(item.category)}" />
              </div>
              <div class="cms-field">
                <label class="cms-label">Periode / Status</label>
                <input class="cms-input" data-p-field="period" data-p-idx="${idx}" value="${escapeHtml(item.period)}" />
              </div>
            </div>
            <div class="cms-grid-3">
              <div class="cms-field">
                <label class="cms-label">Judul Program</label>
                <input class="cms-input" data-p-field="title" data-p-idx="${idx}" value="${escapeHtml(item.title)}" />
              </div>
              <div class="cms-field">
                <label class="cms-label">Label Tombol CTA</label>
                <input class="cms-input" data-p-field="ctaLabel" data-p-idx="${idx}" value="${escapeHtml(item.ctaLabel || p.ctaLabel || 'Dukung Program Ini')}" />
              </div>
              <div class="cms-field">
                <label class="cms-label">Aksi Tombol CTA</label>
                <select class="cms-input" data-p-field="ctaAction" data-p-idx="${idx}">
                  <option value="donate"${(item.ctaAction || 'donate') === 'donate' ? ' selected' : ''}>Buka Modal Donasi</option>
                  <option value="volunteer"${item.ctaAction === 'volunteer' ? ' selected' : ''}>WhatsApp Daftar Relawan</option>
                  <option value="social"${item.ctaAction === 'social' ? ' selected' : ''}>Instagram ARUNA</option>
                </select>
              </div>
            </div>
            <div class="cms-field">
              <label class="cms-label">Tagline Singkat Kartu (maks. 8–12 kata)</label>
              <input class="cms-input" data-p-field="tagline" data-p-idx="${idx}" value="${escapeHtml(item.tagline || '')}" />
            </div>
            <div class="cms-field">
              <label class="cms-label">Deskripsi Lengkap (tampil saat kartu diklik)</label>
              <textarea class="cms-textarea" data-p-field="desc" data-p-idx="${idx}">${escapeHtml(item.desc)}</textarea>
            </div>
            <div class="cms-field">
              <label class="cms-label">Poin Ringkas (1 poin per baris, format: Label: Isi)</label>
              <textarea class="cms-textarea" data-p-highlights="${idx}" style="min-height: 76px;">${escapeHtml((item.highlights || []).map((h) => (h.label ? `${h.label}: ${h.value}` : h.value)).join('\n'))}</textarea>
            </div>
          </div>`
          )
          .join('')}
      </div>
    `;

    pane.querySelector('#f-prog-label').addEventListener('input', (e) => { draftData.programs.chapterLabel = e.target.value; });
    pane.querySelector('#f-prog-cta').addEventListener('input', (e) => { draftData.programs.ctaLabel = e.target.value; });
    pane.querySelector('#f-prog-heading').addEventListener('input', (e) => { draftData.programs.headingHtml = e.target.value; });
    pane.querySelector('#f-prog-aside').addEventListener('input', (e) => { draftData.programs.aside = e.target.value; });

    pane.querySelectorAll('[data-p-field]').forEach((el) => {
      const evtName = el.tagName === 'SELECT' ? 'change' : 'input';
      el.addEventListener(evtName, (e) => {
        draftData.programs.items[Number(el.dataset.pIdx)][el.dataset.pField] = e.target.value;
      });
    });

    pane.querySelectorAll('[data-p-highlights]').forEach((ta) => {
      ta.addEventListener('input', (e) => {
        const idx = Number(ta.dataset.pHighlights);
        draftData.programs.items[idx].highlights = e.target.value
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean)
          .map((line) => {
            const sep = line.indexOf(':');
            if (sep > 0) {
              return { label: line.slice(0, sep).trim(), value: line.slice(sep + 1).trim() };
            }
            return { label: '', value: line };
          });
      });
    });

    pane.querySelector('#cms-add-prog').addEventListener('click', () => {
      draftData.programs.items.push({
        shortTag: 'Baru',
        icon: 'sparkles',
        category: 'Inisiatif Sosial',
        period: 'Berkelanjutan',
        title: 'Program Baru ARUNA',
        tagline: 'Inisiatif kemanusiaan terukur untuk masyarakat Yogyakarta.',
        desc: 'Deskripsi lengkap program kemanusiaan ARUNA Yogyakarta.',
        highlights: [
          { label: 'Bentuk', value: 'Aksi bantuan langsung di lapangan' },
          { label: 'Cakupan', value: 'Wilayah Daerah Istimewa Yogyakarta' },
        ],
        ctaLabel: 'Dukung Program Ini',
        ctaAction: 'donate',
      });
      buildSlide3Editor();
    });

    pane.querySelectorAll('[data-del-prog]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (draftData.programs.items.length <= 1) return;
        draftData.programs.items.splice(Number(btn.dataset.delProg), 1);
        buildSlide3Editor();
      });
    });
  }

  function buildSlide4Editor() {
    const pane = document.querySelector('[data-cms-pane="slide4"]');
    if (!pane) return;
    const r = draftData.roadmap;

    pane.innerHTML = `
      <div class="cms-group">
        <div class="cms-group__head"><span class="cms-group__title">Slide 4 • Header Roadmap 3 Fase</span></div>
        <div class="cms-grid-2">
          <div class="cms-field">
            <label class="cms-label" for="f-rm-label">Label Seksi</label>
            <input id="f-rm-label" class="cms-input" value="${escapeHtml(r.chapterLabel)}" />
          </div>
          <div class="cms-field">
            <label class="cms-label" for="f-rm-heading">Tajuk Seksi (mendukung &lt;em&gt;...&lt;/em&gt;)</label>
            <input id="f-rm-heading" class="cms-input" value="${escapeHtml(r.headingHtml)}" />
          </div>
        </div>
        <div class="cms-field">
          <label class="cms-label" for="f-rm-aside">Pengantar Roadmap</label>
          <textarea id="f-rm-aside" class="cms-textarea" style="min-height: 60px;">${escapeHtml(r.aside)}</textarea>
        </div>
      </div>

      <div class="cms-group">
        <div class="cms-group__head"><span class="cms-group__title">Detail 3 Fase Strategis</span></div>
        ${r.phases
          .map(
            (ph, idx) => `
          <div class="cms-item-card">
            <span class="cms-item-card__num">${escapeHtml(ph.badge)}</span>
            <div class="cms-grid-3">
              <div class="cms-field">
                <label class="cms-label">Label Fase</label>
                <input class="cms-input" data-rm-field="badge" data-rm-idx="${idx}" value="${escapeHtml(ph.badge)}" />
              </div>
              <div class="cms-field">
                <label class="cms-label">Periode</label>
                <input class="cms-input" data-rm-field="period" data-rm-idx="${idx}" value="${escapeHtml(ph.period)}" />
              </div>
              <div class="cms-field">
                <label class="cms-label">Judul Fase</label>
                <input class="cms-input" data-rm-field="title" data-rm-idx="${idx}" value="${escapeHtml(ph.title)}" />
              </div>
            </div>
            <div class="cms-field">
              <label class="cms-label">Kalimat Inti Fase</label>
              <textarea class="cms-textarea" data-rm-field="desc" data-rm-idx="${idx}" style="min-height: 60px;">${escapeHtml(ph.desc)}</textarea>
            </div>
            <div class="cms-field">
              <label class="cms-label">Poin Aksi Konkret (1 baris = 1 poin, mendukung &lt;em&gt;...&lt;/em&gt;)</label>
              <textarea class="cms-textarea" data-rm-bullets="${idx}">${escapeHtml((ph.bullets || []).join('\n'))}</textarea>
            </div>
          </div>`
          )
          .join('')}
      </div>
    `;

    pane.querySelector('#f-rm-label').addEventListener('input', (e) => { draftData.roadmap.chapterLabel = e.target.value; });
    pane.querySelector('#f-rm-heading').addEventListener('input', (e) => { draftData.roadmap.headingHtml = e.target.value; });
    pane.querySelector('#f-rm-aside').addEventListener('input', (e) => { draftData.roadmap.aside = e.target.value; });

    pane.querySelectorAll('[data-rm-field]').forEach((el) => {
      el.addEventListener('input', (e) => {
        draftData.roadmap.phases[Number(el.dataset.rmIdx)][el.dataset.rmField] = e.target.value;
      });
    });

    pane.querySelectorAll('[data-rm-bullets]').forEach((ta) => {
      ta.addEventListener('input', (e) => {
        draftData.roadmap.phases[Number(ta.dataset.rmBullets)].bullets = e.target.value
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean);
      });
    });
  }

  function buildSlide5Editor() {
    const pane = document.querySelector('[data-cms-pane="slide5"]');
    if (!pane) return;
    const t = draftData.transparency;
    const sumPct = () =>
      Math.round(draftData.transparency.allocations.reduce((acc, a) => acc + (Number(a.pct) || 0), 0) * 10) / 10;

    pane.innerHTML = `
      <div class="cms-group">
        <div class="cms-group__head"><span class="cms-group__title">Slide 5 • Header &amp; Portal Transparansi</span></div>
        <div class="cms-grid-2">
          <div class="cms-field">
            <label class="cms-label" for="f-tr-label">Label Seksi</label>
            <input id="f-tr-label" class="cms-input" value="${escapeHtml(t.chapterLabel)}" />
          </div>
          <div class="cms-field">
            <label class="cms-label" for="f-tr-heading">Tajuk Seksi (mendukung &lt;em&gt;...&lt;/em&gt;)</label>
            <input id="f-tr-heading" class="cms-input" value="${escapeHtml(t.headingHtml)}" />
          </div>
        </div>
        <div class="cms-grid-3">
          <div class="cms-field">
            <label class="cms-label" for="f-tr-portal-url">URL Portal Transparansi Kas</label>
            <input id="f-tr-portal-url" class="cms-input" value="${escapeHtml(t.portalUrl)}" />
          </div>
          <div class="cms-field">
            <label class="cms-label" for="f-tr-portal-label">Label Tombol Portal</label>
            <input id="f-tr-portal-label" class="cms-input" value="${escapeHtml(t.portalLabel)}" />
          </div>
          <div class="cms-field">
            <label class="cms-label" for="f-tr-lpj-label">Label Tombol LPJ</label>
            <input id="f-tr-lpj-label" class="cms-input" value="${escapeHtml(t.lpjBtnLabel)}" />
          </div>
        </div>
      </div>

      <div class="cms-group">
        <div class="cms-group__head"><span class="cms-group__title">3 Prinsip Akuntabilitas Keuangan</span></div>
        <div class="cms-grid-3">
          ${t.pillars
            .map(
              (p, idx) => `
            <div class="cms-item-card">
              <span class="cms-item-card__num">${escapeHtml(p.code)}</span>
              <div class="cms-field">
                <label class="cms-label">Judul Prinsip</label>
                <input class="cms-input" data-pil-title="${idx}" value="${escapeHtml(p.title)}" />
              </div>
              <div class="cms-field">
                <label class="cms-label">Deskripsi</label>
                <textarea class="cms-textarea" data-pil-desc="${idx}">${escapeHtml(p.desc)}</textarea>
              </div>
            </div>`
            )
            .join('')}
        </div>
      </div>

      <div class="cms-group">
        <div class="cms-group__head">
          <span class="cms-group__title">Alokasi Dana Ramadan (Progress Bar Otomatis)</span>
          <span class="cms-topbar__badge" id="cms-alloc-sum-badge">Total: ${formatPctIndo(sumPct())}</span>
        </div>
        <div class="cms-grid-2">
          <div class="cms-field">
            <label class="cms-label" for="f-alloc-eye">Subjudul Panel Alokasi</label>
            <input id="f-alloc-eye" class="cms-input" value="${escapeHtml(t.allocationEyebrow)}" />
          </div>
          <div class="cms-field">
            <label class="cms-label" for="f-alloc-head">Tajuk Panel Alokasi (mendukung &lt;em&gt;...&lt;/em&gt;)</label>
            <input id="f-alloc-head" class="cms-input" value="${escapeHtml(t.allocationHeadingHtml)}" />
          </div>
        </div>
        <div class="cms-grid-2">
          ${t.allocations
            .map(
              (a, idx) => `
            <div class="cms-item-card">
              <div class="cms-field">
                <label class="cms-label">Pos Alokasi #${idx + 1}</label>
                <input class="cms-input" data-al-label="${idx}" value="${escapeHtml(a.label)}" />
              </div>
              <div class="cms-grid-2">
                <div class="cms-field">
                  <label class="cms-label">Porsi (%)</label>
                  <input type="number" step="0.1" min="0" max="100" class="cms-input" data-al-pct="${idx}" value="${Number(a.pct)}" />
                </div>
                <div class="cms-field">
                  <label class="cms-label">Target Nominal (Rp)</label>
                  <input type="number" step="100000" min="0" class="cms-input" data-al-target="${idx}" value="${Number(a.target) || 0}" />
                </div>
              </div>
              <div class="cms-field">
                <label class="cms-label">Keterangan Singkat</label>
                <input class="cms-input" data-al-note="${idx}" value="${escapeHtml(a.note)}" />
              </div>
            </div>`
            )
            .join('')}
        </div>
      </div>
    `;

    pane.querySelector('#f-tr-label').addEventListener('input', (e) => { draftData.transparency.chapterLabel = e.target.value; });
    pane.querySelector('#f-tr-heading').addEventListener('input', (e) => { draftData.transparency.headingHtml = e.target.value; });
    pane.querySelector('#f-tr-portal-url').addEventListener('input', (e) => { draftData.transparency.portalUrl = e.target.value; });
    pane.querySelector('#f-tr-portal-label').addEventListener('input', (e) => { draftData.transparency.portalLabel = e.target.value; });
    pane.querySelector('#f-tr-lpj-label').addEventListener('input', (e) => { draftData.transparency.lpjBtnLabel = e.target.value; });
    pane.querySelector('#f-alloc-eye').addEventListener('input', (e) => { draftData.transparency.allocationEyebrow = e.target.value; });
    pane.querySelector('#f-alloc-head').addEventListener('input', (e) => { draftData.transparency.allocationHeadingHtml = e.target.value; });

    pane.querySelectorAll('[data-pil-title]').forEach((inp) => {
      inp.addEventListener('input', (e) => { draftData.transparency.pillars[Number(inp.dataset.pilTitle)].title = e.target.value; });
    });
    pane.querySelectorAll('[data-pil-desc]').forEach((ta) => {
      ta.addEventListener('input', (e) => { draftData.transparency.pillars[Number(ta.dataset.pilDesc)].desc = e.target.value; });
    });
    pane.querySelectorAll('[data-al-label]').forEach((inp) => {
      inp.addEventListener('input', (e) => { draftData.transparency.allocations[Number(inp.dataset.alLabel)].label = e.target.value; });
    });
    pane.querySelectorAll('[data-al-pct]').forEach((inp) => {
      inp.addEventListener('input', (e) => {
        draftData.transparency.allocations[Number(inp.dataset.alPct)].pct = Math.max(0, Math.min(100, Number(e.target.value) || 0));
        const badge = pane.querySelector('#cms-alloc-sum-badge');
        if (badge) badge.textContent = `Total: ${formatPctIndo(sumPct())}`;
      });
    });
    pane.querySelectorAll('[data-al-target]').forEach((inp) => {
      inp.addEventListener('input', (e) => {
        draftData.transparency.allocations[Number(inp.dataset.alTarget)].target = Math.max(0, Number(e.target.value) || 0);
      });
    });
    pane.querySelectorAll('[data-al-note]').forEach((inp) => {
      inp.addEventListener('input', (e) => { draftData.transparency.allocations[Number(inp.dataset.alNote)].note = e.target.value; });
    });
  }

  function buildSlide6Editor() {
    const pane = document.querySelector('[data-cms-pane="slide6"]');
    if (!pane) return;
    const p = draftData.partnership;
    const vol = p.actions.volunteer;
    const don = p.actions.donate;
    const pay = p.donation || (p.donation = clone(window.DEFAULT_SITE_DATA.partnership.donation));
    const units = pay.impactUnits || (pay.impactUnits = clone(window.DEFAULT_SITE_DATA.partnership.donation.impactUnits));

    pane.innerHTML = `
      <div class="cms-group">
        <div class="cms-group__head"><span class="cms-group__title">Slide 6 • Struktur 4 Divisi ARUNA (Total Otomatis)</span></div>
        <div class="cms-grid-3">
          <div class="cms-field">
            <label class="cms-label" for="f-p6-label">Label Seksi</label>
            <input id="f-p6-label" class="cms-input" value="${escapeHtml(p.chapterLabel)}" />
          </div>
          <div class="cms-field">
            <label class="cms-label" for="f-p6-heading">Tajuk Seksi (mendukung &lt;em&gt;...&lt;/em&gt;)</label>
            <input id="f-p6-heading" class="cms-input" value="${escapeHtml(p.headingHtml)}" />
          </div>
          <div class="cms-field">
            <label class="cms-label" for="f-p6-suffix">Label Total Personel</label>
            <input id="f-p6-suffix" class="cms-input" value="${escapeHtml(p.totalSuffix)}" />
          </div>
        </div>
        <div class="cms-grid-2">
          ${p.divisions
            .map(
              (d, idx) => `
            <div class="cms-item-card">
              <div class="cms-grid-2">
                <div class="cms-field">
                  <label class="cms-label">Nama Divisi #${idx + 1}</label>
                  <input class="cms-input" data-div-name="${idx}" value="${escapeHtml(d.name)}" />
                </div>
                <div class="cms-field">
                  <label class="cms-label">Jumlah Personel</label>
                  <input type="number" min="1" max="999" class="cms-input" data-div-count="${idx}" value="${Number(d.count)}" />
                </div>
              </div>
              <div class="cms-field">
                <label class="cms-label">Deskripsi Peran (mendukung &lt;em&gt;...&lt;/em&gt;)</label>
                <textarea class="cms-textarea" data-div-desc="${idx}" style="min-height: 62px;">${escapeHtml(d.desc)}</textarea>
              </div>
            </div>`
            )
            .join('')}
        </div>
      </div>

      <div class="cms-group">
        <div class="cms-group__head"><span class="cms-group__title">Tautan Aksi • Gabung Relawan &amp; Donasi Resmi</span></div>
        <div class="cms-grid-2">
          <div class="cms-item-card">
            <span class="cms-item-card__num">Jalur 01 • Gabung Jadi Relawan (WhatsApp)</span>
            <div class="cms-field">
              <label class="cms-label" for="f-vol-wa">Nomor WhatsApp Pendaftaran (otomatis dinormalisasi ke 62...)</label>
              <input id="f-vol-wa" type="text" class="cms-input" placeholder="+62 856-4536-6974" value="${escapeHtml(vol.whatsappNumber || '6285645366974')}" />
            </div>
            <div class="cms-field">
              <label class="cms-label" for="f-vol-msg">Template Pesan WhatsApp Relawan</label>
              <textarea id="f-vol-msg" class="cms-textarea" style="min-height: 112px;">${escapeHtml(vol.whatsappMessage || '')}</textarea>
            </div>
            <div class="cms-grid-2">
              <div class="cms-field">
                <label class="cms-label" for="f-vol-cta">Label Tombol</label>
                <input id="f-vol-cta" class="cms-input" value="${escapeHtml(vol.ctaLabel)}" />
              </div>
              <div class="cms-field">
                <label class="cms-label" for="f-vol-eye">Eyebrow Kecil</label>
                <input id="f-vol-eye" class="cms-input" value="${escapeHtml(vol.eyebrow)}" />
              </div>
            </div>
            <div class="cms-field">
              <label class="cms-label" for="f-vol-title">Judul Panel Relawan</label>
              <input id="f-vol-title" class="cms-input" value="${escapeHtml(vol.title)}" />
            </div>
            <div class="cms-field">
              <label class="cms-label" for="f-vol-desc">Deskripsi Singkat</label>
              <textarea id="f-vol-desc" class="cms-textarea" style="min-height: 62px;">${escapeHtml(vol.desc)}</textarea>
            </div>
          </div>

          <div class="cms-item-card">
            <span class="cms-item-card__num">Jalur 02 • Dukung Melalui Donasi (Modal Donasi)</span>
            <div class="cms-grid-2">
              <div class="cms-field">
                <label class="cms-label" for="f-don-cta">Label Tombol</label>
                <input id="f-don-cta" class="cms-input" value="${escapeHtml(don.ctaLabel)}" />
              </div>
              <div class="cms-field">
                <label class="cms-label" for="f-don-eye">Eyebrow Kecil</label>
                <input id="f-don-eye" class="cms-input" value="${escapeHtml(don.eyebrow)}" />
              </div>
            </div>
            <div class="cms-field">
              <label class="cms-label" for="f-don-title">Judul Panel Donasi</label>
              <input id="f-don-title" class="cms-input" value="${escapeHtml(don.title)}" />
            </div>
            <div class="cms-field">
              <label class="cms-label" for="f-don-desc">Deskripsi Singkat</label>
              <textarea id="f-don-desc" class="cms-textarea" style="min-height: 62px;">${escapeHtml(don.desc)}</textarea>
            </div>
          </div>
        </div>
      </div>

      <div class="cms-group">
        <div class="cms-group__head"><span class="cms-group__title">Modal Donasi • Kanal Pembayaran &amp; WhatsApp Konfirmasi</span></div>
        <div class="cms-grid-3">
          <div class="cms-field">
            <label class="cms-label" for="f-pay-method">Label Metode (misal DANA / BSI)</label>
            <input id="f-pay-method" class="cms-input" value="${escapeHtml(pay.methodLabel)}" />
          </div>
          <div class="cms-field">
            <label class="cms-label" for="f-pay-sub">Sublabel Kanal</label>
            <input id="f-pay-sub" class="cms-input" value="${escapeHtml(pay.methodSublabel)}" />
          </div>
          <div class="cms-field">
            <label class="cms-label" for="f-pay-wa">Nomor WhatsApp (tanpa +, misal 62856...)</label>
            <input id="f-pay-wa" class="cms-input" value="${escapeHtml(pay.whatsappNumber)}" />
          </div>
        </div>
        <div class="cms-grid-2">
          <div class="cms-field">
            <label class="cms-label" for="f-pay-num">Nomor Rekening / E-Wallet (Tampilan)</label>
            <input id="f-pay-num" class="cms-input" value="${escapeHtml(pay.accountNumberDisplay)}" />
          </div>
          <div class="cms-field">
            <label class="cms-label" for="f-pay-copy">Nomor untuk Salin Cepat (angka bersih)</label>
            <input id="f-pay-copy" class="cms-input" value="${escapeHtml(pay.accountNumberCopy)}" />
          </div>
        </div>
        <div class="cms-grid-2">
          <div class="cms-field">
            <label class="cms-label" for="f-pay-holder">Atas Nama Rekening</label>
            <input id="f-pay-holder" class="cms-input" value="${escapeHtml(pay.accountHolder)}" />
          </div>
          <div class="cms-field">
            <label class="cms-label" for="f-pay-qris">URL Gambar QRIS (Opsional)</label>
            <input id="f-pay-qris" class="cms-input" placeholder="Kosongkan untuk tampilkan slot QRIS Segera Hadir" value="${escapeHtml(pay.qrisImageUrl || '')}" />
          </div>
        </div>
      </div>

      <div class="cms-group">
        <div class="cms-group__head">
          <div>
            <span class="cms-group__title">Kalkulator Dampak Donasi • Acuan Harga Satuan (Rp)</span>
            <p class="cms-hint" style="margin-top: 2px;">Perubahan harga satuan langsung memperbarui simulasi dampak di Modal Donasi.</p>
          </div>
        </div>
        <div class="cms-grid-3">
          <div class="cms-field">
            <label class="cms-label" for="f-unit-sembako">Paket Sembako (Fase 3)</label>
            <input id="f-unit-sembako" type="number" min="1000" step="1000" class="cms-input" value="${Number(units.sembako) || 100000}" />
          </div>
          <div class="cms-field">
            <label class="cms-label" for="f-unit-berbuka">Paket Berbuka (Fase 3)</label>
            <input id="f-unit-berbuka" type="number" min="1000" step="1000" class="cms-input" value="${Number(units.berbuka) || 25000}" />
          </div>
          <div class="cms-field">
            <label class="cms-label" for="f-unit-belajar">Paket Buku &amp; Alat Tulis (Est.)</label>
            <input id="f-unit-belajar" type="number" min="1000" step="1000" class="cms-input" value="${Number(units.paketBelajar) || 35000}" />
          </div>
          <div class="cms-field">
            <label class="cms-label" for="f-unit-jumat">Porsi Jumat Berkah (Est. Fase 2)</label>
            <input id="f-unit-jumat" type="number" min="1000" step="1000" class="cms-input" value="${Number(units.jumatBerkah) || 15000}" />
          </div>
          <div class="cms-field">
            <label class="cms-label" for="f-unit-alat">Set Alat Tulis Dasar (Est.)</label>
            <input id="f-unit-alat" type="number" min="1000" step="1000" class="cms-input" value="${Number(units.alatTulisDasar) || 12000}" />
          </div>
          <div class="cms-field">
            <label class="cms-label" for="f-unit-santunan">Amplop Santunan (Est.)</label>
            <input id="f-unit-santunan" type="number" min="1000" step="1000" class="cms-input" value="${Number(units.santunan) || 100000}" />
          </div>
        </div>
      </div>

      <div class="cms-group">
        <div class="cms-group__head"><span class="cms-group__title">Detail Resmi Footer</span></div>
        <div class="cms-grid-2">
          <div class="cms-field">
            <label class="cms-label" for="f-ft-org">Nama Lengkap Organisasi</label>
            <input id="f-ft-org" class="cms-input" value="${escapeHtml(p.footer.orgName)}" />
          </div>
          <div class="cms-field">
            <label class="cms-label" for="f-ft-loc">Lokasi / Kedudukan</label>
            <input id="f-ft-loc" class="cms-input" value="${escapeHtml(p.footer.location)}" />
          </div>
          <div class="cms-field">
            <label class="cms-label" for="f-ft-ig">Instagram Handle</label>
            <input id="f-ft-ig" class="cms-input" value="${escapeHtml(p.footer.instagramHandle)}" />
          </div>
          <div class="cms-field">
            <label class="cms-label" for="f-ft-ig-url">URL Instagram Resmi</label>
            <input id="f-ft-ig-url" class="cms-input" value="${escapeHtml(p.footer.instagramUrl)}" />
          </div>
        </div>
      </div>
    `;

    pane.querySelector('#f-p6-label').addEventListener('input', (e) => { draftData.partnership.chapterLabel = e.target.value; });
    pane.querySelector('#f-p6-heading').addEventListener('input', (e) => { draftData.partnership.headingHtml = e.target.value; });
    pane.querySelector('#f-p6-suffix').addEventListener('input', (e) => { draftData.partnership.totalSuffix = e.target.value; });

    pane.querySelectorAll('[data-div-name]').forEach((inp) => {
      inp.addEventListener('input', (e) => { draftData.partnership.divisions[Number(inp.dataset.divName)].name = e.target.value; });
    });
    pane.querySelectorAll('[data-div-count]').forEach((inp) => {
      inp.addEventListener('input', (e) => { draftData.partnership.divisions[Number(inp.dataset.divCount)].count = Math.max(0, Number(e.target.value) || 0); });
    });
    pane.querySelectorAll('[data-div-desc]').forEach((ta) => {
      ta.addEventListener('input', (e) => { draftData.partnership.divisions[Number(ta.dataset.divDesc)].desc = e.target.value; });
    });

    pane.querySelector('#f-vol-wa').addEventListener('input', (e) => { draftData.partnership.actions.volunteer.whatsappNumber = e.target.value; });
    pane.querySelector('#f-vol-msg').addEventListener('input', (e) => { draftData.partnership.actions.volunteer.whatsappMessage = e.target.value; });
    pane.querySelector('#f-vol-cta').addEventListener('input', (e) => { draftData.partnership.actions.volunteer.ctaLabel = e.target.value; });
    pane.querySelector('#f-vol-eye').addEventListener('input', (e) => { draftData.partnership.actions.volunteer.eyebrow = e.target.value; });
    pane.querySelector('#f-vol-title').addEventListener('input', (e) => { draftData.partnership.actions.volunteer.title = e.target.value; });
    pane.querySelector('#f-vol-desc').addEventListener('input', (e) => { draftData.partnership.actions.volunteer.desc = e.target.value; });

    pane.querySelector('#f-don-cta').addEventListener('input', (e) => { draftData.partnership.actions.donate.ctaLabel = e.target.value; });
    pane.querySelector('#f-don-eye').addEventListener('input', (e) => { draftData.partnership.actions.donate.eyebrow = e.target.value; });
    pane.querySelector('#f-don-title').addEventListener('input', (e) => { draftData.partnership.actions.donate.title = e.target.value; });
    pane.querySelector('#f-don-desc').addEventListener('input', (e) => { draftData.partnership.actions.donate.desc = e.target.value; });

    pane.querySelector('#f-pay-method').addEventListener('input', (e) => { draftData.partnership.donation.methodLabel = e.target.value; });
    pane.querySelector('#f-pay-sub').addEventListener('input', (e) => { draftData.partnership.donation.methodSublabel = e.target.value; });
    pane.querySelector('#f-pay-wa').addEventListener('input', (e) => { draftData.partnership.donation.whatsappNumber = e.target.value; });
    pane.querySelector('#f-pay-num').addEventListener('input', (e) => { draftData.partnership.donation.accountNumberDisplay = e.target.value; });
    pane.querySelector('#f-pay-copy').addEventListener('input', (e) => { draftData.partnership.donation.accountNumberCopy = e.target.value; });
    pane.querySelector('#f-pay-holder').addEventListener('input', (e) => { draftData.partnership.donation.accountHolder = e.target.value; });
    pane.querySelector('#f-pay-qris').addEventListener('input', (e) => { draftData.partnership.donation.qrisImageUrl = e.target.value; });

    const bindUnit = (id, key, fallback) => {
      pane.querySelector(id)?.addEventListener('input', (e) => {
        draftData.partnership.donation.impactUnits[key] = Math.max(1000, Number(e.target.value) || fallback);
      });
    };
    bindUnit('#f-unit-sembako', 'sembako', 100000);
    bindUnit('#f-unit-berbuka', 'berbuka', 25000);
    bindUnit('#f-unit-belajar', 'paketBelajar', 35000);
    bindUnit('#f-unit-jumat', 'jumatBerkah', 15000);
    bindUnit('#f-unit-alat', 'alatTulisDasar', 12000);
    bindUnit('#f-unit-santunan', 'santunan', 100000);

    pane.querySelector('#f-ft-org').addEventListener('input', (e) => { draftData.partnership.footer.orgName = e.target.value; });
    pane.querySelector('#f-ft-loc').addEventListener('input', (e) => { draftData.partnership.footer.location = e.target.value; });
    pane.querySelector('#f-ft-ig').addEventListener('input', (e) => { draftData.partnership.footer.instagramHandle = e.target.value; });
    pane.querySelector('#f-ft-ig-url').addEventListener('input', (e) => { draftData.partnership.footer.instagramUrl = e.target.value; });
  }

  function buildSheetsSyncEditor() {
    const pane = document.querySelector('[data-cms-pane="sheets"]');
    if (!pane) return;

    const currentUrl = getSavedSheetsUrl();
    const statusClass =
      sheetsState.statusCode === 'connected'
        ? 'cms-sync-pill--live'
        : sheetsState.statusCode === 'error'
          ? 'cms-sync-pill--error'
          : 'cms-sync-pill--offline';
    const statusText =
      sheetsState.statusCode === 'connected'
        ? 'Terhubung'
        : sheetsState.statusCode === 'error'
          ? 'Gagal Terhubung'
          : 'Belum Dikonfigurasi';
    const lastSyncText = sheetsState.lastSync
      ? `Sinkronisasi terakhir: ${sheetsState.lastSync}`
      : 'Belum pernah tersinkronisasi pada sesi ini.';
    const deploySnippet = `window.APPS_SCRIPT_URL = '${currentUrl.replace(/'/g, "\\'")}';`;

    pane.innerHTML = `
      <div class="cms-group">
        <div class="cms-group__head">
          <div>
            <span class="cms-group__title">Sinkronisasi Real-Time Google Sheets</span>
            <p class="cms-hint" style="margin-top: 2px;">Menghubungkan Slide 5 (Transparansi &amp; Mutasi Donasi Publik) dan konten CMS lintas perangkat.</p>
          </div>
          <span class="cms-sync-pill ${statusClass}" id="cms-sheets-status-pill">${statusText}</span>
        </div>

        <p class="cms-hint" id="cms-sheets-last-sync" style="margin-bottom: 0.9rem;">${escapeHtml(lastSyncText)}</p>

        <div class="cms-field">
          <label class="cms-label" for="f-sheets-url">URL Web App Google Apps Script (.../exec)</label>
          <input
            id="f-sheets-url"
            type="url"
            class="cms-input"
            placeholder="https://script.google.com/macros/s/.../exec"
            value="${escapeHtml(currentUrl)}"
          />
          <p class="cms-hint">URL tersimpan otomatis di browser ini dan dapat ditanam permanen ke <code>js/config.js</code> untuk seluruh pengunjung.</p>
        </div>

        <div style="display: flex; flex-wrap: wrap; gap: 0.65rem; margin-top: 0.95rem;">
          <button type="button" class="cms-btn" id="cms-sheets-pull-btn">Tes &amp; Tarik Data Sekarang</button>
          <button type="button" class="cms-btn cms-btn--gold" id="cms-sheets-push-btn">Simpan &amp; Dorong Perubahan ke Sheets</button>
        </div>

        <div class="cms-deploy-box" style="margin-top: 1rem;">
          <div style="display: flex; align-items: center; justify-content: space-between; gap: 0.75rem; flex-wrap: wrap;">
            <span class="cms-label" style="margin: 0;">Pengingat Sebelum Deploy (Netlify / GitHub Pages)</span>
            <button type="button" class="cms-btn cms-btn--sm" id="cms-copy-url-snippet-btn">Salin Baris Config</button>
          </div>
          <p class="cms-hint" style="margin: 0;">Salin baris berikut ke bagian atas file <code>js/config.js</code> agar semua pengunjung otomatis menarik data live dari Google Sheets:</p>
          <code class="cms-deploy-code" id="cms-deploy-snippet">${escapeHtml(deploySnippet)}</code>
        </div>
      </div>

      <div class="cms-group">
        <div class="cms-group__head">
          <span class="cms-group__title">Panduan Pemasangan <code>apps-script/Code.gs</code></span>
          <button type="button" class="cms-btn cms-btn--sm" id="cms-copy-codegs-btn">Salin Kode Code.gs</button>
        </div>
        <ol class="cms-steps-list">
          <li>Buka Google Spreadsheet kas ARUNA, lalu masuk ke menu <code>Extensions &gt; Apps Script</code>.</li>
          <li>Tempel seluruh isi berkas <code>apps-script/Code.gs</code> (klik tombol <strong>Salin Kode Code.gs</strong> di atas) lalu simpan.</li>
          <li>Jalankan fungsi <code>setupAwal()</code> satu kali. Skrip ini aman dan tidak akan menyentuh tab <code>DANA</code> atau tab <code>RAB</code> yang sudah ada.</li>
          <li>Klik <code>Deploy &gt; New deployment &gt; Web app</code> (Execute as: <strong>Me</strong>, Who has access: <strong>Anyone</strong>), lalu tempel URL <code>.../exec</code> ke kolom di atas.</li>
        </ol>
      </div>
    `;

    const urlInput = pane.querySelector('#f-sheets-url');
    const snippetEl = pane.querySelector('#cms-deploy-snippet');
    urlInput?.addEventListener('input', (e) => {
      const cleaned = setSavedSheetsUrl(e.target.value);
      if (snippetEl) snippetEl.textContent = `window.APPS_SCRIPT_URL = '${cleaned.replace(/'/g, "\\'")}';`;
    });

    pane.querySelector('#cms-copy-url-snippet-btn')?.addEventListener('click', async () => {
      const txt = snippetEl?.textContent || `window.APPS_SCRIPT_URL = '${getSavedSheetsUrl()}';`;
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(txt);
        } else {
          const ta = document.createElement('textarea');
          ta.value = txt;
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          document.body.removeChild(ta);
        }
        showToast('Baris config APPS_SCRIPT_URL berhasil disalin.');
      } catch {
        showToast('Salin manual baris config di kotak pengingat.');
      }
    });

    pane.querySelector('#cms-sheets-pull-btn')?.addEventListener('click', async (e) => {
      const btn = e.currentTarget;
      const entered = setSavedSheetsUrl(urlInput?.value || '');
      btn.disabled = true;
      btn.textContent = 'Menarik data...';
      await pullFromGoogleSheets({ silent: false, customUrl: entered });
      buildSheetsSyncEditor();
    });

    pane.querySelector('#cms-sheets-push-btn')?.addEventListener('click', async (e) => {
      const btn = e.currentTarget;
      setSavedSheetsUrl(urlInput?.value || '');
      btn.disabled = true;
      btn.textContent = 'Mendorong ke Sheets...';
      await pushToGoogleSheets();
      buildSheetsSyncEditor();
    });

    pane.querySelector('#cms-copy-codegs-btn')?.addEventListener('click', async () => {
      try {
        const res = await fetch('apps-script/Code.gs', { cache: 'no-store' });
        if (!res.ok) throw new Error('fetch failed');
        const codeText = await res.text();
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(codeText);
        } else {
          const ta = document.createElement('textarea');
          ta.value = codeText;
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          document.body.removeChild(ta);
        }
        showToast('Seluruh kode apps-script/Code.gs berhasil disalin ke clipboard.');
      } catch {
        showToast('Buka langsung file apps-script/Code.gs di folder proyek untuk menyalin kode.');
      }
    });
  }

  function rebuildAllEditorPanes() {
    buildSlide1Editor();
    buildSlide2Editor();
    buildSlide3Editor();
    buildSlide4Editor();
    buildSlide5Editor();
    buildSlide6Editor();
    buildSheetsSyncEditor();
  }

  /* ------------------------------------------------------------------------
     5. Hidden 5-Click Trigger, Login Gate & Panel Lifecycle
     ------------------------------------------------------------------------ */
  function initCmsController() {
    const adminTriggers = document.querySelectorAll('[data-admin-trigger]');
    const loginModal = document.getElementById('cms-login-modal');
    const loginForm = document.getElementById('cms-login-form');
    const loginClose = document.getElementById('cms-login-close');
    const passwordInput = document.getElementById('cms-password-input');
    const loginError = document.getElementById('cms-login-error');

    const panel = document.getElementById('cms-panel');
    const closeBtn = document.getElementById('cms-close-btn');
    const saveBtn = document.getElementById('cms-save-btn');
    const lockBtn = document.getElementById('cms-lock-btn');
    const resetBtn = document.getElementById('cms-reset-btn');
    const exportBtn = document.getElementById('cms-export-btn');
    const importBtn = document.getElementById('cms-import-btn');
    const importFile = document.getElementById('cms-import-file');

    const isUnlocked = () => {
      try {
        return sessionStorage.getItem(SESSION_KEY) === '1';
      } catch {
        return false;
      }
    };

    const openLogin = () => {
      if (!loginModal) return;
      loginError?.classList.remove('is-visible');
      if (passwordInput) passwordInput.value = '';
      loginModal.classList.add('is-open');
      loginModal.setAttribute('aria-hidden', 'false');
      window.dispatchEvent(new Event('aruna:statechange'));
      setTimeout(() => passwordInput?.focus(), 60);
    };

    const closeLogin = () => {
      if (!loginModal) return;
      loginModal.classList.remove('is-open');
      loginModal.setAttribute('aria-hidden', 'true');
      window.dispatchEvent(new Event('aruna:statechange'));
    };

    const openPanel = () => {
      if (!panel) return;
      draftData = clone(siteData);
      rebuildAllEditorPanes();
      panel.classList.add('is-open');
      panel.setAttribute('aria-hidden', 'false');
      window.dispatchEvent(new Event('aruna:statechange'));
    };

    const closePanel = () => {
      if (!panel) return;
      panel.classList.remove('is-open');
      panel.setAttribute('aria-hidden', 'true');
      window.dispatchEvent(new Event('aruna:statechange'));
    };

    // Secret 5-tap / 5-click trigger within 2500ms on BOTH Hero logo (Slide 1) & Navbar logo (Slides 2-6)
    let tapTimestamps = [];
    adminTriggers.forEach((triggerEl) => {
      triggerEl.addEventListener('click', () => {
        const now = Date.now();
        tapTimestamps = tapTimestamps.filter((t) => now - t <= 2500);
        tapTimestamps.push(now);
        if (tapTimestamps.length >= 5) {
          tapTimestamps = [];
          if (isUnlocked()) openPanel();
          else openLogin();
        }
      });
    });

    // Login submit
    loginForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = passwordInput?.value || '';
      if (verifyKey(val)) {
        try {
          sessionStorage.setItem(SESSION_KEY, '1');
          sessionStorage.setItem(SESSION_PASS_KEY, val);
        } catch {
          // Ignore storage error
        }
        closeLogin();
        openPanel();
      } else {
        loginError?.classList.add('is-visible');
        if (passwordInput) {
          passwordInput.value = '';
          passwordInput.focus();
        }
      }
    });

    loginClose?.addEventListener('click', closeLogin);
    loginModal?.addEventListener('click', (e) => {
      if (e.target === loginModal) closeLogin();
    });

    // Panel Tabs
    panel?.querySelectorAll('[data-cms-tab]').forEach((tab) => {
      tab.addEventListener('click', () => {
        const target = tab.dataset.cmsTab;
        panel.querySelectorAll('[data-cms-tab]').forEach((t) => {
          const active = t.dataset.cmsTab === target;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        panel.querySelectorAll('[data-cms-pane]').forEach((p) => {
          p.classList.toggle('is-active', p.dataset.cmsPane === target);
        });
      });
    });

    // Save & Apply Live
    saveBtn?.addEventListener('click', () => {
      siteData = mergeWithDefault(clone(draftData));
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(siteData));
      } catch {
        // Ignore quota errors
      }
      renderAllSlides(siteData);
      showToast('Perubahan disimpan & langsung diterapkan ke website.');
    });

    // Export JSON
    exportBtn?.addEventListener('click', () => {
      const payload = JSON.stringify(draftData, null, 2);
      const blob = new Blob([payload], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'aruna-site-data.json';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast('Data berhasil diekspor ke aruna-site-data.json.');
    });

    // Import JSON
    importBtn?.addEventListener('click', () => importFile?.click());
    importFile?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result || '{}'));
          draftData = mergeWithDefault(parsed);
          siteData = clone(draftData);
          localStorage.setItem(STORAGE_KEY, JSON.stringify(siteData));
          rebuildAllEditorPanes();
          renderAllSlides(siteData);
          showToast('Import JSON berhasil & diterapkan ke website.');
        } catch {
          showToast('File JSON tidak valid. Periksa format file Anda.');
        } finally {
          importFile.value = '';
        }
      };
      reader.readAsText(file);
    });

    // Reset to Default
    resetBtn?.addEventListener('click', () => {
      if (!window.confirm('Kembalikan seluruh teks dan data website ARUNA ke pengaturan default resmi?')) return;
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {
        // Ignore
      }
      siteData = mergeWithDefault(null);
      draftData = clone(siteData);
      rebuildAllEditorPanes();
      renderAllSlides(siteData);
      showToast('Seluruh data berhasil dikembalikan ke default.');
    });

    // Lock / Logout Admin
    lockBtn?.addEventListener('click', () => {
      try {
        sessionStorage.removeItem(SESSION_KEY);
        sessionStorage.removeItem(SESSION_PASS_KEY);
      } catch {
        // Ignore
      }
      closePanel();
      showToast('Sesi Admin telah dikunci.');
    });

    closeBtn?.addEventListener('click', closePanel);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (panel?.classList.contains('is-open')) closePanel();
        else if (loginModal?.classList.contains('is-open')) closeLogin();
      }
    });
  }

  /* ------------------------------------------------------------------------
     Public API & Boot
     ------------------------------------------------------------------------ */
  window.ARUNA_CMS = {
    getData: () => clone(siteData),
    renderAll: () => renderAllSlides(siteData),
    showToast: (msg) => showToast(msg),
  };

  window.ARUNA_SHEETS = {
    getUrl: getSavedSheetsUrl,
    setUrl: setSavedSheetsUrl,
    getState: () => clone(sheetsState),
    applyPayload: applySheetsPayload,
    pull: pullFromGoogleSheets,
    push: pushToGoogleSheets,
  };

  document.addEventListener('DOMContentLoaded', () => {
    renderAllSlides(siteData);
    renderSheetsLiveUI();
    initCmsController();

    // Non-blocking silent background auto-sync if APPS_SCRIPT_URL is configured
    if (getSavedSheetsUrl()) {
      pullFromGoogleSheets({ silent: true });
    }
  });
})();
