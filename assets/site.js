document.documentElement.classList.add('js');

// Motion is an enhancement: all content stays visible if GSAP is unavailable.
const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
if (window.gsap && window.ScrollTrigger && !motionPreference.matches) {
  gsap.registerPlugin(ScrollTrigger);
  const hero = document.querySelector('.hero-content');
  if (hero) {
    gsap.from(hero.querySelectorAll('.hero-copy > *'), {
      autoAlpha: 0, y: 18, duration: 0.65, stagger: 0.1, ease: 'power2.out',
      clearProps: 'all'
    });
    const heroVisual = hero.querySelector('.proposal-hero-visual, .hero-visual, .hero-app-preview');
    if (heroVisual) gsap.from(heroVisual, { autoAlpha: 0, y: 14, duration: 0.75, delay: 0.2, ease: 'power2.out', clearProps: 'all' });
  }

  document.querySelectorAll('main > section:not(.hero), .tutorial-group').forEach((section) => {
    const sectionItems = section.querySelectorAll(':scope > .section-title, :scope > .section-intro, :scope > .screenshot-group, :scope > .video-section, :scope > .history-table-wrap, :scope > .theme-showcase, :scope > .alpha-notice, :scope > .limitations, :scope > .closing, :scope > .tutorials');
    if (sectionItems.length) {
      gsap.from(sectionItems, {
        autoAlpha: 0, y: 18, duration: 0.55, stagger: 0.07, ease: 'power2.out',
        clearProps: 'all',
        scrollTrigger: { trigger: section, start: 'top 84%', once: true }
      });
    }

    section.querySelectorAll('.workspace-grid, .capability-grid, .review-grid, .content-steps, .style-feature-grid, .proposal-workflow-grid, .proposal-feature-grid, .proposal-intro-grid, .video-grid, .faq-list, .limitations-grid').forEach((grid) => {
      const cards = [...grid.children];
      if (!cards.length) return;
      gsap.from(cards, {
        autoAlpha: 0, y: 14, duration: 0.45, stagger: 0.09, ease: 'power2.out',
        clearProps: 'all',
        scrollTrigger: { trigger: grid, start: 'top 88%', once: true }
      });
    });
    if (section.classList.contains('proposal-faq')) {
      gsap.from(section.querySelectorAll(':scope > details'), {
        autoAlpha: 0, y: 14, duration: 0.45, stagger: 0.09, ease: 'power2.out',
        clearProps: 'all',
        scrollTrigger: { trigger: section, start: 'top 88%', once: true }
      });
    }
  });

}

const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#primary-nav');
const navDropdowns = [...(navigation?.querySelectorAll('.nav-dropdown') ?? [])];

navDropdowns.forEach((dropdown) => {
  dropdown.addEventListener('toggle', () => {
    if (dropdown.open) navDropdowns.filter((other) => other !== dropdown).forEach((other) => { other.open = false; });
  });
});

document.addEventListener('click', (event) => {
  if (!navigation?.contains(event.target)) navDropdowns.forEach((dropdown) => { dropdown.open = false; });
});

menuButton?.addEventListener('click', () => {
  const expanded = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!expanded));
  menuButton.setAttribute('aria-label', expanded ? 'Open navigation' : 'Close navigation');
  navigation?.classList.toggle('is-open', !expanded);
});

navigation?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    menuButton?.setAttribute('aria-expanded', 'false');
    menuButton?.setAttribute('aria-label', 'Open navigation');
    navigation.classList.remove('is-open');
    navDropdowns.forEach((dropdown) => { dropdown.open = false; });
  });
});

const year = document.querySelector('#year');
if (year) year.textContent = new Date().getFullYear();

const backToTop = document.createElement('button');
backToTop.className = 'back-to-top';
backToTop.type = 'button';
backToTop.setAttribute('aria-label', 'Back to top');
backToTop.title = 'Back to top';
backToTop.innerHTML = '<span aria-hidden="true">↑</span>';
backToTop.hidden = true;
document.body.append(backToTop);

let backToTopFrame = 0;
function updateBackToTopVisibility() {
  backToTopFrame = 0;
  const wasHidden = backToTop.hidden;
  backToTop.hidden = window.scrollY < 420;
  if (wasHidden && !backToTop.hidden && window.gsap && !motionPreference.matches) {
    gsap.fromTo(backToTop, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.2, ease: 'power1.out', clearProps: 'all' });
  }
}

window.addEventListener('scroll', () => {
  if (backToTopFrame) return;
  backToTopFrame = window.requestAnimationFrame(updateBackToTopVisibility);
}, { passive: true });
updateBackToTopVisibility();

backToTop.addEventListener('click', () => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
});

const screenshotDialog = document.querySelector('.screenshot-dialog');
const dialogImage = screenshotDialog?.querySelector('.dialog-image');
const dialogCaption = screenshotDialog?.querySelector('.dialog-caption');
const dialogCount = screenshotDialog?.querySelector('.dialog-count');
let activeGallery = null;
let activeIndex = 0;

const galleries = [...document.querySelectorAll('.screenshot-group')].map((group) => {
  const track = group.querySelector('.screenshot-track');
  const cards = [...track.querySelectorAll('.screenshot-card')];
  const previous = group.querySelector('.screenshot-prev');
  const next = group.querySelector('.screenshot-next');
  const position = group.querySelector('.screenshot-position');
  const gallery = { group, track, cards, previous, next, position, index: 0 };

  const scrollToCard = (index) => {
    const target = cards[Math.max(0, Math.min(cards.length - 1, index))];
    track.scrollTo({ left: target.offsetLeft - cards[0].offsetLeft, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };
  const updatePosition = () => {
    const left = track.scrollLeft;
    gallery.index = cards.reduce((best, card, index) =>
      Math.abs(card.offsetLeft - cards[0].offsetLeft - left) < Math.abs(cards[best].offsetLeft - cards[0].offsetLeft - left) ? index : best, 0);
    position.textContent = `${gallery.index + 1} / ${cards.length}`;
    previous.disabled = gallery.index === 0;
    next.disabled = gallery.index === cards.length - 1;
  };

  previous.addEventListener('click', () => scrollToCard(gallery.index - 1));
  next.addEventListener('click', () => scrollToCard(gallery.index + 1));
  track.addEventListener('scroll', () => window.requestAnimationFrame(updatePosition), { passive: true });
  cards.forEach((card, index) => {
    card.querySelector('.screenshot-open').addEventListener('click', () => {
      activeGallery = gallery;
      activeIndex = index;
      renderDialog();
      screenshotDialog.showModal();
    });
  });
  updatePosition();
  gallery.scrollToCard = scrollToCard;
  return gallery;
});

function renderDialog() {
  if (!activeGallery || !dialogImage) return;
  const card = activeGallery.cards[activeIndex];
  const image = card.querySelector('img');
  dialogImage.src = image.getAttribute('src');
  dialogImage.alt = image.alt;
  dialogCaption.textContent = card.querySelector('figcaption strong').textContent;
  dialogCount.textContent = `${activeGallery.group.querySelector('h3').textContent} · ${activeIndex + 1} / ${activeGallery.cards.length}`;
  activeGallery.scrollToCard(activeIndex);
}

function stepDialog(direction) {
  if (!activeGallery) return;
  activeIndex = (activeIndex + direction + activeGallery.cards.length) % activeGallery.cards.length;
  renderDialog();
}

screenshotDialog?.querySelector('.dialog-close').addEventListener('click', () => screenshotDialog.close());
screenshotDialog?.querySelector('.dialog-prev').addEventListener('click', () => stepDialog(-1));
screenshotDialog?.querySelector('.dialog-next').addEventListener('click', () => stepDialog(1));
screenshotDialog?.addEventListener('click', (event) => { if (event.target === screenshotDialog) screenshotDialog.close(); });
screenshotDialog?.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowLeft') { event.preventDefault(); stepDialog(-1); }
  if (event.key === 'ArrowRight') { event.preventDefault(); stepDialog(1); }
});

document.querySelectorAll('.video-play').forEach((button) => {
  button.addEventListener('click', () => {
    const id = button.dataset.videoId;
    if (!/^[A-Za-z0-9_-]{11}$/.test(id)) return;
    const frame = document.createElement('iframe');
    frame.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1`;
    frame.title = button.getAttribute('aria-label');
    frame.allow = 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; web-share';
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.allowFullscreen = true;
    frame.className = 'video-frame';
    button.replaceWith(frame);
    frame.focus();
  });
});
const historySection = document.querySelector('#history');
if (historySection) {
  const historyGroups = [...historySection.querySelectorAll('.history-table tbody.history-version-group')];
  const historyPager = historySection.querySelector('.history-pagination');
  const historySummary = historyPager.querySelector('.history-pagination-summary');
  const historyControls = historyPager.querySelector('.history-pagination-controls');
  const historyPerPage = 12;
  const historyPageCount = Math.ceil(historyGroups.length / historyPerPage);
  let historyPage = 1;

  function renderHistoryPage(page, moveToSection = false) {
    historyPage = Math.max(1, Math.min(historyPageCount, page));
    const first = (historyPage - 1) * historyPerPage;
    historyGroups.forEach((group, index) => { group.hidden = index < first || index >= first + historyPerPage; });
    historySummary.textContent = `Showing ${first + 1}–${Math.min(first + historyPerPage, historyGroups.length)} of ${historyGroups.length} versions`;
    historyControls.replaceChildren();

    function addButton(label, targetPage, disabled, current = false, arrow = false) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `history-page-button${arrow ? ' history-page-arrow' : ''}`;
      button.textContent = label;
      button.setAttribute('aria-label', arrow ? (targetPage < historyPage ? 'Previous page' : 'Next page') : `Page ${targetPage}`);
      if (current) button.setAttribute('aria-current', 'page');
      button.disabled = disabled;
      button.addEventListener('click', () => renderHistoryPage(targetPage, true));
      historyControls.append(button);
    }

    addButton('‹', historyPage - 1, historyPage === 1, false, true);
    for (let number = 1; number <= historyPageCount; number += 1) {
      addButton(String(number), number, number === historyPage, number === historyPage);
    }
    addButton('›', historyPage + 1, historyPage === historyPageCount, false, true);
    if (moveToSection) historySection.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }

  if (historyPageCount > 1) {
    historyPager.hidden = false;
    renderHistoryPage(1);
  }
}
