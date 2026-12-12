(() => {
  'use strict';

  const nav = document.querySelector('#site-nav');
  const menu = document.querySelector('#menu-btn');
  const sections = [...nav.querySelectorAll('a')].map(link => ({
    link,
    section: document.querySelector(link.hash)
  }));

  function setMenu(open) {
    if (nav.classList.contains('open') === open) return;
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    menu.querySelector('use').setAttribute('href', 'assets/icons.svg?v=4#' + (open ? 'close' : 'menu'));
  }

  menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      setMenu(false);
      menu.focus();
    }
  });
  document.addEventListener('focusin', event => {
    if (!nav.contains(event.target) && !menu.contains(event.target)) setMenu(false);
  });

  let currentSection;
  function showSection() {
    const marker = Math.min(170, window.innerHeight * .3);
    const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
    const active = atEnd ? sections.at(-1) :
      sections.findLast(item => item.section.getBoundingClientRect().top <= marker) || sections[0];
    if (currentSection === active) return;
    currentSection?.link.removeAttribute('aria-current');
    active.link.setAttribute('aria-current', 'location');
    currentSection = active;
  }

  let ticking = false;
  function requestSectionUpdate() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      showSection();
      ticking = false;
    });
  }
  window.addEventListener('scroll', requestSectionUpdate, { passive: true });
  window.addEventListener('resize', requestSectionUpdate);
  showSection();

  const cards = [...document.querySelectorAll('.work-card')];
  const triggers = [...document.querySelectorAll('.case-open')];
  const filters = [...document.querySelectorAll('[data-filter]')];
  const filterStatus = document.querySelector('#filter-status');
  const share = document.querySelector('#share-dialog');
  const details = document.querySelector('#case-dialog');
  const caseContent = document.querySelector('#case-content');
  const source = document.querySelector('#case-source');
  const portfolioUrl = document.querySelector('#portfolio-url');
  const copyProfile = document.querySelector('#copy-link');
  const copyCase = document.querySelector('#copy-case');
  const shareStatus = document.querySelector('#share-status');
  const caseStatus = document.querySelector('#case-status');

  function filterProjects(category, announce = false) {
    let visibleCount = 0;
    for (const card of cards) {
      const visible = category === 'all' ||
        (category === 'featured' ? card.dataset.featured === 'true' : card.dataset.category === category);
      card.classList.toggle('appear', announce && visible && card.hidden);
      card.hidden = !visible;
      if (visible) visibleCount++;
    }
    for (const button of filters) {
      button.setAttribute('aria-pressed', String(button.dataset.filter === category));
    }
    if (announce) filterStatus.textContent = visibleCount === 1 ? '1 case study shown.' : visibleCount + ' case studies shown.';
    requestSectionUpdate();
  }
  filters.forEach(button => button.addEventListener('click', () => filterProjects(button.dataset.filter, true)));
  filterProjects('featured');
  document.documentElement.classList.add('interactive');

  function labelButton(button, icon, label) {
    button.querySelector('use').setAttribute('href', 'assets/icons.svg?v=4#' + icon);
    button.lastChild.textContent = label;
  }

  async function copyLink(url, button, status) {
    let copied = false;
    try {
      await navigator.clipboard.writeText(url);
      copied = true;
    } catch {
      // Browsers can restrict clipboard access in embedded or private tabs.
      const input = document.createElement('input');
      input.value = url;
      input.readOnly = true;
      input.className = 'sr-only';
      status.parentElement.append(input);
      input.select();
      try { copied = document.execCommand('copy'); } catch { /* Offer selectable text below. */ }
      input.remove();
      button.focus({ preventScroll: true });
    }
    status.className = copied ? 'sr-only' : 'copy-fallback';
    status.textContent = copied ? 'Link copied.' : url;
    if (copied) labelButton(button, 'check', 'Copied');
  }

  function show(dialog) {
    const status = dialog.querySelector('[role="status"]');
    status.textContent = '';
    status.className = 'sr-only';
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
  }

  function closeDialog(dialog) {
    if (dialog === details && location.hash.startsWith('#case-')) {
      if (history.state?.portfolioCase === location.hash) {
        history.back();
        return;
      }
      history.replaceState(null, '', '#work');
      document.querySelector('#work').scrollIntoView({ behavior: 'instant' });
    }
    dialog.close();
  }

  for (const dialog of [share, details]) {
    dialog.querySelector('.dialog-close').addEventListener('click', () => closeDialog(dialog));
    dialog.addEventListener('cancel', event => {
      event.preventDefault();
      closeDialog(dialog);
    });
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right ||
          event.clientY < box.top || event.clientY > box.bottom) closeDialog(dialog);
    });
  }

  function displayCase(trigger) {
    const card = trigger.closest('article');
    if (card.hidden) filterProjects('all');
    const project = trigger.dataset.project;
    const isSupport = project === 'support';
    const content = card.querySelector('template').content.cloneNode(true);
    const exhibit = window.createEvidenceFigure?.(project);
    if (exhibit) content.querySelector('.evidence-slot').append(exhibit);
    caseContent.replaceChildren(content);
    document.querySelector('#case-kind').textContent = isSupport ? 'Workplace case study' : 'Lab case study';
    labelButton(copyCase, 'copy', 'Copy case link');
    labelButton(source, isSupport ? 'briefcase' : 'github', isSupport ? 'View experience' : 'Open lab on GitHub');
    source.href = trigger.dataset.source;
    show(details);
  }

  function followLocation() {
    const trigger = triggers.find(link => '#case-' + link.dataset.project === location.hash);
    if (trigger) {
      if (share.open) share.close();
      displayCase(trigger);
      return;
    }
    if (details.open) details.close();
    if (location.hash.startsWith('#work-')) {
      const target = cards.find(card => '#' + card.id === location.hash);
      if (target?.hidden) filterProjects('all');
      target?.scrollIntoView({ behavior: 'instant', block: 'start' });
    }
    requestSectionUpdate();
  }

  for (const trigger of triggers) {
    if (!details.showModal) break;
    const hash = '#case-' + trigger.dataset.project;
    trigger.dataset.source = trigger.href;
    trigger.href = hash;
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      history.pushState({portfolioCase: hash}, '', hash);
      displayCase(trigger);
    });
  }
  source.addEventListener('click', event => {
    if (source.hash !== '#experience' || event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    details.close();
    history.replaceState(null, '', '#experience');
    document.querySelector('#experience').scrollIntoView();
  });
  window.addEventListener('hashchange', followLocation);
  if (details.showModal) followLocation();
  copyCase.addEventListener('click', () => copyLink(portfolioUrl.value + location.hash, copyCase, caseStatus));

  for (const button of document.querySelectorAll('.share-open')) {
    button.addEventListener('click', () => {
      labelButton(copyProfile, 'copy', 'Copy link');
      show(share);
    });
  }
  portfolioUrl.addEventListener('click', () => portfolioUrl.select());
  copyProfile.addEventListener('click', () => copyLink(portfolioUrl.value, copyProfile, shareStatus));
  if (navigator.share) {
    const nativeShare = document.querySelector('#native-share');
    nativeShare.hidden = false;
    nativeShare.addEventListener('click', async () => {
      try {
        await navigator.share({ title: document.title, url: portfolioUrl.value });
      } catch (error) {
        if (error.name === 'AbortError') return;
        shareStatus.className = 'copy-fallback';
        shareStatus.textContent = 'Use Copy link to share this portfolio.';
      }
    });
  }

  // Draw the signal once per size. Only the small CSS accents move.
  const signal = document.querySelector('.signal');
  const ctx = signal.getContext('2d');
  if (!ctx) return;
  function drawSignal() {
    const { width, height } = signal.getBoundingClientRect();
    const scale = Math.min(window.devicePixelRatio, 2);
    const compact = width <= 720;
    signal.width = Math.round(width * scale);
    signal.height = Math.round(height * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    const ink = ctx.createLinearGradient(0, 0, width, 0);
    ink.addColorStop(0, compact ? '#52c29e77' : '#52c29e00');
    ink.addColorStop(.40, compact ? '#70dabb88' : '#52c29e00');
    ink.addColorStop(.56, '#68e6bd64');
    ink.addColorStop(.8, '#57c7bb55');
    ink.addColorStop(1, '#67e6c970');
    ctx.strokeStyle = ink;
    ctx.lineWidth = compact ? .65 : .78;
    const lines = compact ? 28 : 44;
    const x = fraction => width * fraction;
    for (let i = 0; i < lines; i++) {
      const t = i / (lines - 1);
      const y = (base, spread) => height * (base + spread * t);
      ctx.beginPath();
      if (compact) {
        ctx.moveTo(-1, y(.24,.44));
        ctx.bezierCurveTo(width * .28, y(.82,-.52), width * .68, y(.16,.24), width + 1, y(.68,-.42));
      } else {
        ctx.moveTo(x(.24), y(.72,.45));
        ctx.bezierCurveTo(x(.45), y(.85,.38), x(.43), y(.26,.62), x(.64), y(.42,.14));
        ctx.bezierCurveTo(x(.78), y(.54,-.25), x(.89), y(1.02,-.63), x(1.05), y(.15,.36));
      }
      ctx.stroke();
    }
  }
  if ('ResizeObserver' in window) new ResizeObserver(drawSignal).observe(signal);
  else drawSignal();
})();
