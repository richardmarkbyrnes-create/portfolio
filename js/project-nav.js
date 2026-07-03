(function () {
  const PROJECT_TRANSITION_MS = 320;
  const PROJECT_ENTER_KEY = 'portfolio-project-enter';
  const PROJECT_LEAVE_KEY = 'portfolio-project-leave';

  const BACK_ICON = `<svg class="nav-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M224,128a8,8,0,0,1-8,8H59.31l58.35,58.34a8,8,0,0,1-11.32,11.32l-72-72a8,8,0,0,1,0-11.32l72-72a8,8,0,0,1,11.32,11.32L59.31,120H216A8,8,0,0,1,224,128Z"></path></svg>`;

  function prefersReducedMotion() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function navigateWithFade(href, { enterProject = false, leaveProject = false } = {}) {
    if (prefersReducedMotion()) {
      window.location.href = href;
      return;
    }

    document.body.classList.add('page-is-leaving');

    if (enterProject) {
      sessionStorage.setItem(PROJECT_ENTER_KEY, '1');
    }

    if (leaveProject) {
      sessionStorage.setItem(PROJECT_LEAVE_KEY, '1');
    }

    window.setTimeout(() => {
      window.location.href = href;
    }, PROJECT_TRANSITION_MS);
  }

  function initWorkLinks() {
    if (document.body.dataset.page !== 'home') return;

    const rows = document.querySelectorAll('.work-column--experience .work-row-main[data-project-href]');
    if (!rows.length) return;

    rows.forEach((row) => {
      function goToProject() {
        const href = row.dataset.projectHref;
        if (!href) return;
        navigateWithFade(href, { enterProject: true });
      }

      row.addEventListener('click', goToProject);
      row.addEventListener('keydown', (event) => {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        event.preventDefault();
        goToProject();
      });
    });
  }

  function initHomeReturn() {
    if (document.body.dataset.page !== 'home') return;
    if (!sessionStorage.getItem(PROJECT_LEAVE_KEY)) return;

    sessionStorage.removeItem(PROJECT_LEAVE_KEY);

    const navPrimary = document.querySelector('.nav-primary');
    if (navPrimary && !prefersReducedMotion()) {
      navPrimary.classList.add('nav-returning');
    }
  }

  function renderProjectBody(container, paragraphs) {
    container.innerHTML = paragraphs
      .map((text) => `<p class="project-detail-paragraph">${text}</p>`)
      .join('');
  }

  function initProjectPage() {
    if (document.body.dataset.page !== 'project') return;

    const slug = document.body.dataset.project;
    const project = window.PROJECTS?.[slug];
    if (!project) return;

    document.title = `${project.title} — Richard Mark Byrnes`;

    const topBarTitle = document.getElementById('project-top-bar-title');
    const intro = document.getElementById('project-intro');
    const body = document.getElementById('project-body');
    const backLink = document.getElementById('project-back');

    if (topBarTitle) topBarTitle.textContent = project.title;
    if (intro) intro.textContent = project.intro;
    if (body) renderProjectBody(body, project.paragraphs);

    if (backLink) {
      backLink.addEventListener('click', (event) => {
        event.preventDefault();
        navigateWithFade(backLink.getAttribute('href'), { leaveProject: true });
      });
    }

    if (sessionStorage.getItem(PROJECT_ENTER_KEY)) {
      sessionStorage.removeItem(PROJECT_ENTER_KEY);
      document.body.classList.add('project-is-entering');
    }
  }

  window.ProjectNav = {
    navigateWithFade,
    BACK_ICON,
    initWorkLinks,
    initHomeReturn,
    initProjectPage,
  };

  initWorkLinks();
  initHomeReturn();
  initProjectPage();
})();
