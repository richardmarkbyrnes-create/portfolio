const { THEMES, THEME_STORAGE_KEY, getStoredTheme } = window.SiteNav;

function applyTheme(themeId) {
  if (themeId === 'normal') {
    document.documentElement.removeAttribute('data-theme');
  } else {
    document.documentElement.setAttribute('data-theme', themeId);
  }
  localStorage.setItem(THEME_STORAGE_KEY, themeId);

  document.querySelectorAll('.theme-option').forEach((button) => {
    const isActive = button.dataset.theme === themeId;
    button.classList.toggle('is-active', isActive);
    button.setAttribute('aria-selected', isActive ? 'true' : 'false');
  });
}

function cycleTheme() {
  const currentIndex = THEMES.findIndex((theme) => theme.id === getStoredTheme());
  const nextIndex = currentIndex === -1 ? 0 : (currentIndex + 1) % THEMES.length;
  applyTheme(THEMES[nextIndex].id);
}

function initThemeSwitcher() {
  const switcher = document.querySelector('.theme-switcher');
  const options = document.querySelector('.theme-switcher-options');
  if (!switcher || !options) return;

  const inner = switcher.querySelector('.theme-switcher-inner');
  const CLOSE_DELAY_MS = 300;
  let closeTimer = null;

  function clearCloseTimer() {
    if (!closeTimer) return;
    clearTimeout(closeTimer);
    closeTimer = null;
  }

  function scheduleClose() {
    clearCloseTimer();
    closeTimer = window.setTimeout(() => {
      setPopoverOpen(false);
      closeTimer = null;
    }, CLOSE_DELAY_MS);
  }

  function openPopover() {
    clearCloseTimer();
    setPopoverOpen(true);
  }

  function positionThemePopover() {
    const rect = inner.getBoundingClientRect();
    options.style.left = `${rect.left + rect.width / 2}px`;
    options.style.top = `${rect.top}px`;
  }

  function setPopoverOpen(isOpen) {
    if (isOpen) {
      positionThemePopover();
      options.classList.add('is-open');
      return;
    }

    options.classList.remove('is-open');
  }

  applyTheme(getStoredTheme());

  inner.addEventListener('mouseenter', openPopover);

  inner.addEventListener('mouseleave', (event) => {
    if (options.contains(event.relatedTarget)) return;
    scheduleClose();
  });

  options.addEventListener('mouseenter', openPopover);

  options.addEventListener('mouseleave', (event) => {
    if (inner.contains(event.relatedTarget)) return;
    scheduleClose();
  });

  options.addEventListener('click', (event) => {
    const button = event.target.closest('.theme-option');
    if (!button) return;

    event.preventDefault();
    event.stopPropagation();
    applyTheme(button.dataset.theme);
    playThemeTransitionSound();
    clearCloseTimer();
    setPopoverOpen(false);
  });

  window.addEventListener('resize', () => {
    if (options.classList.contains('is-open')) {
      positionThemePopover();
    }
  });
}

const VOLUME_STORAGE_KEY = 'portfolio-volume-muted';
const EXPERIENCE_TAP_SOUND = 'sounds/tap_04.wav';

function isSoundMuted() {
  return localStorage.getItem(VOLUME_STORAGE_KEY) === 'true';
}

const THEME_TRANSITION_SOUND = 'sounds/button.wav';
let themeTransitionAudio;

function playThemeTransitionSound() {
  if (isSoundMuted()) return;

  if (!themeTransitionAudio) {
    themeTransitionAudio = new Audio(THEME_TRANSITION_SOUND);
    themeTransitionAudio.preload = 'auto';
    themeTransitionAudio.volume = 0.4;
  }

  themeTransitionAudio.currentTime = 0;
  themeTransitionAudio.play().catch(() => {});
}

function initVolumeToggle() {
  const button = document.getElementById('nav-volume');
  if (!button) return;

  let muted = isSoundMuted();

  function updateVolumeUI() {
    button.classList.toggle('is-muted', muted);
    button.setAttribute('aria-pressed', muted ? 'true' : 'false');
    button.setAttribute('aria-label', muted ? 'Unmute sound' : 'Mute sound');
  }

  button.addEventListener('click', () => {
    muted = !muted;
    localStorage.setItem(VOLUME_STORAGE_KEY, muted ? 'true' : 'false');
    updateVolumeUI();
  });

  updateVolumeUI();
}

function initExperienceHoverSound() {
  const rows = document.querySelectorAll('.work-column--interactive .work-row-main');
  if (!rows.length) return;

  const tapAudio = new Audio(EXPERIENCE_TAP_SOUND);
  tapAudio.preload = 'auto';
  tapAudio.volume = 0.4;

  rows.forEach((row) => {
    row.addEventListener('mouseenter', () => {
      if (isSoundMuted()) return;

      tapAudio.currentTime = 0;
      tapAudio.play().catch(() => {});
    });
  });
}

const SMOOTH_SCROLL_MS = 2800;

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function easeOutQuart(progress) {
  return 1 - Math.pow(1 - progress, 4);
}

function smoothScrollToY(targetY, duration = SMOOTH_SCROLL_MS) {
  if (prefersReducedMotion()) {
    window.scrollTo(0, targetY);
    return;
  }

  const startY = window.scrollY;
  const distance = targetY - startY;
  if (Math.abs(distance) < 1) return;

  const startTime = performance.now();

  function step(currentTime) {
    const progress = Math.min((currentTime - startTime) / duration, 1);
    const eased = easeOutQuart(progress);
    window.scrollTo(0, startY + distance * eased);
    if (progress < 1) requestAnimationFrame(step);
  }

  requestAnimationFrame(step);
}

function smoothScrollToElement(element, duration = SMOOTH_SCROLL_MS) {
  const scrollPaddingTop = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  const targetY = element.getBoundingClientRect().top + window.scrollY - scrollPaddingTop;
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  smoothScrollToY(Math.max(0, Math.min(targetY, maxScroll)), duration);
}

function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (event) => {
      const id = link.getAttribute('href').slice(1);
      if (!id) return;

      const target = document.getElementById(id);
      if (!target) return;

      event.preventDefault();
      smoothScrollToElement(target);
      history.pushState(null, '', `#${id}`);
    });
  });
}

function initKeyboardNav() {
  document.addEventListener('keydown', (event) => {
    const target = event.target;
    if (target.isContentEditable) return;
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
    if (event.ctrlKey || event.altKey || event.metaKey) return;

    if (event.key === 't' || event.key === 'T') {
      event.preventDefault();
      cycleTheme();
    }
  });
}

function restartGif(img) {
  if (!img) return;
  const src = img.getAttribute('src');
  if (!src || !src.toLowerCase().includes('.gif')) return;
  img.src = '';
  img.src = src;
}

function initDogPhotoPopover(triggerSelector, popoverId, { restartGifOnShow = false } = {}) {
  const trigger = document.querySelector(triggerSelector);
  const popover = document.getElementById(popoverId);
  if (!trigger || !popover) return;

  const image = popover.querySelector('img');

  function movePopover(clientX, clientY) {
    popover.style.left = `${clientX}px`;
    popover.style.top = `${clientY}px`;
  }

  function showPopover(event) {
    movePopover(event.clientX, event.clientY);
    popover.classList.add('is-visible');
    popover.setAttribute('aria-hidden', 'false');
    if (restartGifOnShow) restartGif(image);
  }

  function hidePopover() {
    popover.classList.remove('is-visible');
    popover.setAttribute('aria-hidden', 'true');
  }

  trigger.addEventListener('mouseenter', showPopover);
  trigger.addEventListener('mousemove', (event) => movePopover(event.clientX, event.clientY));
  trigger.addEventListener('mouseleave', hidePopover);
}

function initDogPhotoPopovers() {
  initDogPhotoPopover('.about-line-art-dog--setter', 'eddie-photo-popover', { restartGifOnShow: true });
  initDogPhotoPopover('.about-line-art-dog--berner', 'berner-photo-popover');
}

function initScrollAnimations() {
  const roots = document.querySelectorAll('.animate-on-scroll-root');
  if (!roots.length) return;

  if (prefersReducedMotion()) {
    roots.forEach((root) => root.classList.add('is-in-view'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in-view');
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.18, rootMargin: '0px 0px -6% 0px' }
  );

  roots.forEach((root) => observer.observe(root));
}

function initBottomBlurVisibility() {
  if (document.body.dataset.page !== 'home') return;

  const closingTitle = document.querySelector('.home-closing-title');
  if (!closingTitle) return;

  let ticking = false;

  function updateBottomBlur() {
    const atPageBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
    const pastTitle = closingTitle.getBoundingClientRect().bottom < window.innerHeight;
    document.body.classList.toggle('bottom-blur-hidden', atPageBottom && pastTitle);
    ticking = false;
  }

  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(updateBottomBlur);
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', updateBottomBlur);
  updateBottomBlur();
}

function initClosingHeart() {
  const heart = document.querySelector('.home-closing-heart');
  if (!heart) return;

  const path = heart.querySelector('.home-closing-heart-path');
  if (!path) return;

  const outlinePath = path.getAttribute('d');
  const filledPath =
    'M240,102a62.07,62.07,0,0,0-62-62c-20.65,0-38.73,8.88-50,23.89C116.73,48.88,98.65,40,78,40A62.07,62.07,0,0,0,16,102c0,70,103.79,126.66,108.21,129a8,8,0,0,0,7.58,0C136.21,228.66,240,172,240,102Z';
  const ANIM_MS = 550;
  let animTimer = null;

  function playHeartAnimation() {
    if (prefersReducedMotion()) return;

    heart.classList.remove('is-animating');
    void heart.offsetWidth;
    heart.classList.add('is-animating');

    if (animTimer) window.clearTimeout(animTimer);
    animTimer = window.setTimeout(() => {
      heart.classList.remove('is-animating');
      animTimer = null;
    }, ANIM_MS);
  }

  heart.addEventListener('click', () => {
    const liked = heart.classList.toggle('is-liked');
    heart.setAttribute('aria-pressed', liked ? 'true' : 'false');
    path.setAttribute('d', liked ? filledPath : outlinePath);
    playHeartAnimation();
  });
}

function updateClock() {
  const clockEl = document.getElementById('utc-clock');
  if (!clockEl) return;

  const now = new Date();
  const hours = now.getUTCHours();
  const minutes = now.getUTCMinutes().toString().padStart(2, '0');
  const seconds = now.getUTCSeconds().toString().padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  const displayHours = hours % 12 || 12;

  clockEl.textContent = `${displayHours}:${minutes}:${seconds} ${ampm} UTC`;
}

initThemeSwitcher();
initVolumeToggle();
initExperienceHoverSound();
initSmoothScroll();
initKeyboardNav();
initScrollAnimations();
initBottomBlurVisibility();
initClosingHeart();
initDogPhotoPopovers();
updateClock();
setInterval(updateClock, 1000);
