(function () {
  const NAV_PAGES = [
    { id: 'home', href: 'index.html', label: 'Home' },
    { id: 'about', href: 'about.html', label: 'About' },
  ];

  const THEMES = [
    { id: 'normal', label: 'Normal' },
    { id: 'dark', label: 'Dark Mode' },
    { id: 'pastel-blue', label: 'Pastel Blue' },
    { id: 'pastel-pink', label: 'Pastel Pink' },
    { id: 'pastel-yellow', label: 'Pastel Yellow' },
  ];

  const THEME_STORAGE_KEY = 'portfolio-theme';

  const PALETTE_ICON = `<svg class="nav-icon theme-switcher-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M232,32a8,8,0,0,0-8-8c-44.08,0-89.31,49.71-114.43,82.63A60,60,0,0,0,32,164c0,30.88-19.54,44.73-20.47,45.37A8,8,0,0,0,16,224H92a60,60,0,0,0,57.37-77.57C182.3,121.31,232,76.08,232,32ZM92,208H34.63C41.38,198.41,48,183.92,48,164a44,44,0,1,1,44,44Zm32.42-94.45q5.14-6.66,10.09-12.55A76.23,76.23,0,0,1,155,121.49q-5.9,4.94-12.55,10.09A60.54,60.54,0,0,0,124.42,113.55Zm42.7-2.68a92.57,92.57,0,0,0-22-22c31.78-34.53,55.75-45,69.9-47.91C212.17,55.12,201.65,79.09,167.12,110.87Z"></path></svg>`;

  const VOLUME_ON_ICON = `<svg class="nav-icon nav-icon--volume-on" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M155.51,24.81a8,8,0,0,0-8.42.88L77.25,80H32A16,16,0,0,0,16,96v64a16,16,0,0,0,16,16H77.25l69.84,54.31A8,8,0,0,0,160,224V32A8,8,0,0,0,155.51,24.81ZM32,96H72v64H32ZM144,207.64,88,164.09V91.91l56-43.55Zm54-106.08a40,40,0,0,1,0,52.88,8,8,0,0,1-12-10.58,24,24,0,0,0,0-31.72,8,8,0,0,1,12-10.58ZM248,128a79.9,79.9,0,0,1-20.37,53.34,8,8,0,0,1-11.92-10.67,64,64,0,0,0,0-85.33,8,8,0,1,1,11.92-10.67A79.83,79.83,0,0,1,248,128Z"></path></svg>`;

  const VOLUME_OFF_ICON = `<svg class="nav-icon nav-icon--volume-off" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M155.51,24.81a8,8,0,0,0-8.42.88L77.25,80H32A16,16,0,0,0,16,96v64a16,16,0,0,0,16,16H77.25l69.84,54.31A8,8,0,0,0,160,224V32A8,8,0,0,0,155.51,24.81ZM32,96H72v64H32ZM144,207.64,88,164.09V91.91l56-43.55ZM42.34,42.34a8,8,0,0,0-11.32,11.32l171.32,171.32a8,8,0,0,0,11.32-11.32Z"></path></svg>`;

  const LINKEDIN_ICON = `<svg class="nav-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 50" fill="currentColor" aria-hidden="true"><path d="M41,4H9C6.24,4,4,6.24,4,9v32c0,2.76,2.24,5,5,5h32c2.76,0,5-2.24,5-5V9C46,6.24,43.76,4,41,4z M17,20v19h-6V20H17z M11,14.47c0-1.4,1.2-2.47,3-2.47s2.93,1.07,3,2.47c0,1.4-1.12,2.53-3,2.53C12.2,17,11,15.87,11,14.47z M39,39h-6c0,0,0-9.26,0-10 c0-2-1-4-3.5-4.04h-0.08C27,24.96,26,27.02,26,29c0,0.91,0,10,0,10h-6V20h6v2.56c0,0,1.93-2.56,5.81-2.56 c3.97,0,7.19,2.73,7.19,8.26V39z"></path></svg>`;

  const LINKEDIN_URL = 'https://www.linkedin.com/in/richard-byrnes-/';

  function getStoredTheme() {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    return THEMES.some((theme) => theme.id === stored) ? stored : 'normal';
  }

  function renderThemeSwitcherOptions() {
    const options = THEMES.map(({ id, label }) => {
      const isActive = id === getStoredTheme() ? ' is-active' : '';
      return `<button class="theme-option${isActive}" type="button" data-theme="${id}" role="option" aria-label="${label}" aria-selected="${isActive ? 'true' : 'false'}"><span class="theme-swatch" data-theme="${id}"></span></button>`;
    }).join('');

    return `<div class="theme-switcher-options" role="listbox" aria-label="Theme options">
      <div class="theme-switcher-swatches">${options}</div>
      <kbd class="theme-shortcut-key" aria-hidden="true">T</kbd>
    </div>`;
  }

  function renderNavActions() {
    return `
      <a class="nav-icon-btn" href="${LINKEDIN_URL}" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn profile">
        ${LINKEDIN_ICON}
      </a>
      <button class="nav-icon-btn nav-volume-btn" id="nav-volume" type="button" aria-label="Mute sound" aria-pressed="false">
        <span class="nav-icon-stack" aria-hidden="true">
          ${VOLUME_ON_ICON}
          ${VOLUME_OFF_ICON}
        </span>
      </button>
    `;
  }

  function renderThemeSwitcher() {
    return `
      <div class="theme-switcher">
        <div class="theme-switcher-inner" role="group" aria-label="Theme switcher">
          <div class="theme-switcher-label" aria-hidden="true">
            ${PALETTE_ICON}
            <span class="visually-hidden">Theme</span>
          </div>
        </div>
      </div>
    `;
  }

  const NAV_SLIDE_MS = 320;
  const NAV_SLIDE_KEY = 'portfolio-nav-slide';
  const NAV_INTRO_KEY = 'portfolio-nav-intro-played';

  function initNavIntro() {
    if (sessionStorage.getItem(NAV_INTRO_KEY) || prefersReducedMotion()) return;

    sessionStorage.setItem(NAV_INTRO_KEY, '1');

    const primary = document.querySelector('.nav-primary');
    const utils = document.querySelector('.nav-utils');
    if (primary) primary.classList.add('nav-intro');
    if (utils) utils.classList.add('nav-intro');
  }

  function renderNav() {
    const navRoot = document.getElementById('site-nav');
    if (!navRoot) return;

    const currentPage = document.body.dataset.page || 'home';
    const links = NAV_PAGES.map(({ id, href, label }) => {
      const isActive = id === currentPage;
      return `<a href="${href}" class="nav-link${isActive ? ' active' : ''}" data-page="${id}"${isActive ? ' aria-current="page"' : ''}>${label}</a>`;
    }).join('');

    navRoot.innerHTML = `
      <div class="nav-primary">
        <div class="nav-inner">
          <span class="nav-indicator" aria-hidden="true"></span>
          ${links}
        </div>
      </div>
      <div class="nav-utils">
        <div class="nav-inner nav-utils-inner">
          ${renderNavActions()}
          ${renderThemeSwitcher()}
        </div>
      </div>
      ${renderThemeSwitcherOptions()}
    `;
  }

  function prefersReducedMotion() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function moveNavIndicator(link, animate) {
    const indicator = document.querySelector('.nav-primary .nav-indicator');
    const inner = document.querySelector('.nav-primary .nav-inner');
    if (!indicator || !inner || !link) return;

    const innerRect = inner.getBoundingClientRect();
    const linkRect = link.getBoundingClientRect();

    if (!animate || prefersReducedMotion()) {
      indicator.style.transition = 'none';
    }

    indicator.style.width = `${linkRect.width}px`;
    indicator.style.transform = `translateX(${linkRect.left - innerRect.left}px)`;
    indicator.classList.add('is-ready');

    if (!animate || prefersReducedMotion()) {
      indicator.getBoundingClientRect();
      indicator.style.transition = '';
    }
  }

  function navigateWithSlide(link) {
    if (!link || link.classList.contains('active')) return;

    if (prefersReducedMotion()) {
      window.location.href = link.href;
      return;
    }

    moveNavIndicator(link, true);
    sessionStorage.setItem(NAV_SLIDE_KEY, link.dataset.page);
    window.setTimeout(() => {
      window.location.href = link.href;
    }, NAV_SLIDE_MS);
  }

  function initNavIndicator() {
    const activeLink = document.querySelector('.nav-link.active');
    const pendingPage = sessionStorage.getItem(NAV_SLIDE_KEY);
    const currentPage = document.body.dataset.page || 'home';

    if (pendingPage === currentPage) {
      sessionStorage.removeItem(NAV_SLIDE_KEY);
    }

    moveNavIndicator(activeLink, false);

    document.querySelectorAll('.nav-link').forEach((link) => {
      link.addEventListener('click', (event) => {
        if (link.classList.contains('active')) return;
        event.preventDefault();
        navigateWithSlide(link);
      });
    });

    window.addEventListener('resize', () => {
      const current = document.querySelector('.nav-link.active');
      moveNavIndicator(current, false);
    });
  }

  window.SiteNav = {
    THEMES,
    THEME_STORAGE_KEY,
    getStoredTheme,
    renderNav,
    navigateWithSlide,
    NAV_PAGES,
  };

  renderNav();
  initNavIntro();
  initNavIndicator();
})();
