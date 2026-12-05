(() => {
  'use strict';

  const projects = JSON.parse(document.getElementById('project-data').textContent);
  const cards = [...document.querySelectorAll('.work-card')];
  const filters = [...document.querySelectorAll('[data-filter]')];
  const filterStatus = document.getElementById('filter-status');

  function filterProjects(category, announce) {
    let count = 0;
    for (const card of cards) {
      const visible = category === 'All' ||
        (category === 'Featured' ? card.dataset.featured === 'true' : category === card.dataset.category);
      card.hidden = !visible;
      if (visible) count++;
    }
    for (const button of filters) {
      button.setAttribute('aria-pressed', String(button.dataset.filter === category));
    }
    if (announce) filterStatus.textContent = count + (count === 1 ? ' project shown.' : ' projects shown.');
  }
  filters.forEach(button => button.addEventListener('click', () => filterProjects(button.dataset.filter, true)));
  filterProjects('Featured', false);
  document.documentElement.classList.add('interactive');

  const nav = document.getElementById('site-nav');
  const menu = document.getElementById('menu-btn');
  function setMenu(open) {
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    menu.querySelector('use').setAttribute('href', 'assets/icons.svg#' + (open ? 'close' : 'menu'));
  }
  menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.addEventListener('click', () => setMenu(false));
  document.addEventListener('click', event => {
    if (!nav.contains(event.target) && !menu.contains(event.target)) setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      setMenu(false);
      menu.focus();
    }
  });
  const navSections = [...nav.querySelectorAll('a')].map(anchor => ({
    anchor, section: document.querySelector(anchor.hash)
  }));
  const contact = document.getElementById('contact');
  let updating = false;
  function updateSection() {
    const marker = Math.min(180, window.innerHeight / 3);
    let active = null;
    for (const item of navSections) {
      if (item.section.getBoundingClientRect().top <= marker) active = item.anchor;
    }
    if (contact.getBoundingClientRect().top <= marker) active = nav.querySelector('.mobile-contact');
    navSections.forEach(({anchor}) => {
      if (anchor === active) anchor.setAttribute('aria-current', 'location');
      else anchor.removeAttribute('aria-current');
    });
    updating = false;
  }
  function scheduleSectionUpdate() {
    if (!updating) {
      updating = true;
      window.requestAnimationFrame(updateSection);
    }
  }
  window.addEventListener('scroll', scheduleSectionUpdate, {passive:true});
  window.addEventListener('resize', scheduleSectionUpdate);
  updateSection();

  function element(tag, className, content) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (content) el.textContent = content;
    return el;
  }
  function icon(name) {
    const ns = 'http://www.w3.org/2000/svg';
    const image = document.createElementNS(ns, 'svg');
    image.setAttribute('class', 'icon');
    image.setAttribute('aria-hidden','true');
    const use = document.createElementNS(ns,'use');
    use.setAttribute('href','assets/icons.svg#' + name);
    image.append(use);
    return image;
  }
  const caseDialog = document.getElementById('case-dialog');
  const shareDialog = document.getElementById('share-dialog');
  const caseContent = document.getElementById('case-content');
  let openedFrom;
  function openDialog(dialog, trigger) {
    openedFrom = trigger;
    dialog.showModal();
    dialog.scrollTop = 0;
    document.documentElement.style.overflow = 'hidden';
  }
  document.querySelectorAll('.case-open').forEach(trigger => trigger.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !caseDialog.showModal) return;
    const project = projects.find(item => item.id === trigger.dataset.project);
    if (!project) return;
    event.preventDefault();
    const title = element('h2', '', project.title);
    title.id = 'case-title';
    caseContent.replaceChildren(title, element('p', 'case-context', project.context));
    const exhibit = window.createEvidenceFigure(project.id);
    if (exhibit) caseContent.append(exhibit);
    for (const [heading, copy] of [['The question',project.question],['What I did',project.method],['Evidence',project.evidence]]) {
      const part = element('section','case-section');
      part.append(element('h3','',heading), element('p','',copy));
      caseContent.append(part);
    }
    const repo = element('a','btn btn-primary');
    repo.href = project.url;
    repo.append(icon('github'), 'Open lab on GitHub');
    caseContent.append(repo);
    openDialog(caseDialog, trigger);
  }));

  const copyButton = document.getElementById('copy-link');
  const status = document.getElementById('share-status');
  const address = document.getElementById('portfolio-url');
  document.querySelectorAll('.share-open').forEach(trigger => trigger.addEventListener('click', () => {
    copyButton.replaceChildren(icon('copy'), 'Copy link');
    status.className = 'sr-only';
    status.textContent = '';
    openDialog(shareDialog, trigger);
  }));
  for (const dialog of [caseDialog, shareDialog]) {
    dialog.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
    });
    dialog.addEventListener('close', () => {
      document.documentElement.style.overflow = '';
      if (openedFrom && openedFrom.isConnected) openedFrom.focus({preventScroll:true});
    });
  }
  copyButton.addEventListener('click', async () => {
    let copied = false;
    try {
      await navigator.clipboard.writeText(address.value);
      copied = true;
    } catch {
      address.focus();
      address.select();
      try { copied = document.execCommand('copy'); } catch { /* The selected address remains available. */ }
    }
    if (copied) {
      copyButton.replaceChildren(icon('check'), 'Copied');
      status.textContent = 'Portfolio link copied.';
    } else {
      status.className = 'share-desc';
      status.textContent = 'The link is selected. Choose Copy on your device.';
    }
  });
})();
