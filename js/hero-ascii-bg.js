(function () {
  const CHARSET = ['·', '.', ':', '-', '+', '*', '=', '#', '@'];
  const CELL = 26;
  const FONT_SIZE = 15;
  const HOVER_RADIUS = 160;
  const BASE_OPACITY = 0.13;
  const PEAK_OPACITY = 0.48;
  const PASTEL_COLORS = [
    [96, 165, 250],
    [236, 112, 186],
    [250, 204, 21],
    [52, 211, 153],
    [167, 139, 250],
    [251, 146, 60],
  ];
  const PASTEL_CYCLE_MS = 380;

  function prefersReducedMotion() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function canHoverInteract() {
    return window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  }

  function initAsciiSection(section) {
    const canvas = section.querySelector('.ascii-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const flipY = section.classList.contains('ascii-bg-section--flip-y');
    const isHomeHero = section.classList.contains('home-hero');
    const titleSelector = section.dataset.asciiTitle || '.hero-title';
    const titleMaskMin = isHomeHero ? 0.04 : 0.1;
    const titleMaskRxPad = isHomeHero ? 96 : 64;
    const titleMaskRyPad = isHomeHero ? 48 : 36;
    const titleMaskInnerDist = isHomeHero ? 0.62 : 0.5;
    const titleMaskOuterDist = isHomeHero ? 1.55 : 1.4;
    let cells = [];
    let pointer = { x: -9999, y: -9999, active: false };
    let hoverAnimId = null;
    let textColor = '#3b3b3b';

    function pickChar() {
      return CHARSET[Math.floor(Math.random() * CHARSET.length)];
    }

    function readTextColor() {
      textColor = getComputedStyle(document.documentElement).getPropertyValue('--text').trim() || '#3b3b3b';
    }

    function buildGrid() {
      const width = section.clientWidth;
      const height = section.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const cols = Math.ceil(width / CELL);
      const rows = Math.ceil(height / CELL);
      cells = [];

      for (let row = 0; row < rows; row += 1) {
        for (let col = 0; col < cols; col += 1) {
          cells.push({
            x: col * CELL + CELL / 2,
            y: row * CELL + CELL / 2,
            char: pickChar(),
            baseChar: pickChar(),
          });
        }
      }
    }

    function hexToRgb(hex) {
      const value = hex.replace('#', '').trim();
      if (value.length === 3) {
        return {
          r: parseInt(value[0] + value[0], 16),
          g: parseInt(value[1] + value[1], 16),
          b: parseInt(value[2] + value[2], 16),
        };
      }

      return {
        r: parseInt(value.slice(0, 2), 16),
        g: parseInt(value.slice(2, 4), 16),
        b: parseInt(value.slice(4, 6), 16),
      };
    }

    function lerp(a, b, t) {
      return a + (b - a) * t;
    }

    function getPastelRgb(cell, time) {
      const cyclePos = time / PASTEL_CYCLE_MS + cell.x * 0.06 + cell.y * 0.04;
      const colorIndex = Math.floor(cyclePos) % PASTEL_COLORS.length;
      const nextIndex = (colorIndex + 1) % PASTEL_COLORS.length;
      const t = cyclePos - Math.floor(cyclePos);
      const current = PASTEL_COLORS[colorIndex];
      const next = PASTEL_COLORS[nextIndex];

      return {
        r: Math.round(lerp(current[0], next[0], t)),
        g: Math.round(lerp(current[1], next[1], t)),
        b: Math.round(lerp(current[2], next[2], t)),
      };
    }

    function blendRgb(base, target, amount) {
      return {
        r: Math.round(lerp(base.r, target.r, amount)),
        g: Math.round(lerp(base.g, target.g, amount)),
        b: Math.round(lerp(base.b, target.b, amount)),
      };
    }

    function getTitleMask() {
      const title = section.querySelector(titleSelector);
      if (!title) return null;

      const sectionRect = section.getBoundingClientRect();
      const titleRect = title.getBoundingClientRect();

      return {
        cx: (titleRect.left + titleRect.right) / 2 - sectionRect.left,
        cy: (titleRect.top + titleRect.bottom) / 2 - sectionRect.top,
        rx: titleRect.width / 2 + titleMaskRxPad,
        ry: titleRect.height / 2 + titleMaskRyPad,
      };
    }

    function titleVisibilityFactor(x, y, mask) {
      if (!mask) return 1;

      const nx = (x - mask.cx) / mask.rx;
      const ny = (y - mask.cy) / mask.ry;
      const dist = Math.hypot(nx, ny);

      if (dist >= titleMaskOuterDist) return 1;
      if (dist <= titleMaskInnerDist) return titleMaskMin;

      const t = (dist - titleMaskInnerDist) / (titleMaskOuterDist - titleMaskInnerDist);
      return titleMaskMin + t * (1 - titleMaskMin);
    }

    function draw() {
      const { width, height } = section.getBoundingClientRect();
      ctx.clearRect(0, 0, width, height);
      ctx.font = `500 ${FONT_SIZE}px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      const baseRgb = hexToRgb(textColor);
      const interact = canHoverInteract() && !prefersReducedMotion();
      const titleMask = getTitleMask();
      const now = performance.now();

      if (flipY) {
        ctx.save();
        ctx.translate(0, height);
        ctx.scale(1, -1);
      }

      cells.forEach((cell) => {
        let opacity = BASE_OPACITY;
        let char = cell.baseChar;
        let cellRgb = baseRgb;

        if (interact && pointer.active) {
          const dx = cell.x - pointer.x;
          const dy = cell.y - pointer.y;
          const distance = Math.hypot(dx, dy);

          if (distance < HOVER_RADIUS) {
            const influence = 1 - distance / HOVER_RADIUS;
            opacity = BASE_OPACITY + (PEAK_OPACITY - BASE_OPACITY) * influence * influence;

            if (influence > 0.72) {
              char = CHARSET[Math.min(CHARSET.length - 1, Math.floor(influence * CHARSET.length))];
            } else if (influence > 0.35) {
              char = cell.char;
            }

            if (influence > 0.12) {
              const pastelRgb = getPastelRgb(cell, now);
              const colorMix = Math.min(1, influence * 0.55 + influence * influence * 0.65);
              cellRgb = blendRgb(baseRgb, pastelRgb, colorMix);
            }
          }
        }

        opacity *= titleVisibilityFactor(cell.x, cell.y, titleMask);

        ctx.fillStyle = `rgba(${cellRgb.r}, ${cellRgb.g}, ${cellRgb.b}, ${opacity})`;
        ctx.fillText(char, cell.x, cell.y);
      });

      if (flipY) {
        ctx.restore();
      }
    }

    function stopHoverAnimation() {
      if (hoverAnimId === null) return;
      cancelAnimationFrame(hoverAnimId);
      hoverAnimId = null;
    }

    function hoverAnimationLoop() {
      draw();
      if (!pointer.active) {
        hoverAnimId = null;
        return;
      }
      hoverAnimId = requestAnimationFrame(hoverAnimationLoop);
    }

    function startHoverAnimation() {
      if (hoverAnimId !== null) return;
      hoverAnimId = requestAnimationFrame(hoverAnimationLoop);
    }

    function setPointer(clientX, clientY, active) {
      const rect = section.getBoundingClientRect();
      const localY = clientY - rect.top;
      pointer.x = clientX - rect.left;
      pointer.y = flipY ? rect.height - localY : localY;
      pointer.active = active;

      if (active && canHoverInteract() && !prefersReducedMotion()) {
        startHoverAnimation();
      } else {
        stopHoverAnimation();
        draw();
      }
    }

    function handleResize() {
      readTextColor();
      buildGrid();
      draw();
    }

    section.addEventListener('mousemove', (event) => {
      if (!canHoverInteract() || prefersReducedMotion()) return;
      setPointer(event.clientX, event.clientY, true);
    });

    section.addEventListener('mouseleave', () => {
      pointer.active = false;
      stopHoverAnimation();
      draw();
    });

    window.addEventListener('resize', handleResize);

    const themeObserver = new MutationObserver(() => {
      readTextColor();
      draw();
    });

    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });

    readTextColor();
    buildGrid();
    draw();
    window.setTimeout(draw, 1400);
  }

  document.querySelectorAll('.ascii-bg-section').forEach(initAsciiSection);
})();
