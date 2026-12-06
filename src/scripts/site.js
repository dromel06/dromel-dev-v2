(() => {
  'use strict';

  const $ = (selector, context = document) => context.querySelector(selector);
  const $$ = (selector, context = document) => [...context.querySelectorAll(selector)];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lang = () => document.documentElement.lang === 'en' ? 'en' : 'es';

  /* ----------------------------------------------------------
     LANGUAGE
  ---------------------------------------------------------- */
  let storedLanguage = null;
  try { storedLanguage = localStorage.getItem('dromel-language'); } catch (_) {}
  let language = storedLanguage === 'en' ? 'en' : 'es';
  const typingTimers = new WeakMap();

  function isVisibleText(element) {
    if (!element || element.closest('[hidden]') || element.closest('.utility-bar')) return false;
    const rect = element.getBoundingClientRect();
    return rect.bottom > 0 && rect.top < window.innerHeight && rect.right > 0 && rect.left < window.innerWidth;
  }

  function typeLanguageText(element, value) {
    const previousTimer = typingTimers.get(element);
    if (previousTimer) window.clearInterval(previousTimer);

    if (reducedMotion || !isVisibleText(element) || value.length < 2) {
      element.textContent = value;
      return;
    }

    const originalHeight = element.getBoundingClientRect().height;
    if (originalHeight) element.style.minHeight = `${originalHeight}px`;
    element.classList.add('language-typing');
    element.textContent = '';

    const duration = Math.min(260, Math.max(105, value.length * 4));
    const ticks = Math.max(5, Math.min(value.length, 22));
    const charsPerTick = Math.max(1, Math.ceil(value.length / ticks));
    const interval = Math.max(8, Math.floor(duration / ticks));
    let cursor = 0;

    const timer = window.setInterval(() => {
      cursor = Math.min(value.length, cursor + charsPerTick);
      element.textContent = value.slice(0, cursor) + (cursor < value.length ? '|' : '');
      if (cursor >= value.length) {
        window.clearInterval(timer);
        typingTimers.delete(element);
        element.textContent = value;
        element.classList.remove('language-typing');
        window.setTimeout(() => { element.style.minHeight = ''; }, 40);
      }
    }, interval);

    typingTimers.set(element, timer);
  }

  function applyLanguage(nextLanguage, animate = false) {
    language = nextLanguage === 'en' ? 'en' : 'es';
    try { localStorage.setItem('dromel-language', language); } catch (_) {}
    document.documentElement.lang = language;

    $$('[data-i18n]').forEach((element) => {
      const value = element.dataset[language];
      if (typeof value === 'undefined') return;
      if (animate) typeLanguageText(element, value);
      else element.textContent = value;
    });

    $$('[data-aria-es][data-aria-en]').forEach((element) => {
      element.setAttribute('aria-label', element.dataset[`aria${language === 'es' ? 'Es' : 'En'}`]);
    });

    $$('[data-alt-es][data-alt-en]').forEach((element) => {
      element.setAttribute('alt', element.dataset[`alt${language === 'es' ? 'Es' : 'En'}`]);
    });

    const languageToggle = $('#language-toggle');
    const languageTarget = $('#language-target');
    if (languageToggle && languageTarget) {
      const next = language === 'es' ? 'en' : 'es';
      languageTarget.textContent = next.toUpperCase();
      languageToggle.setAttribute('aria-label', language === 'es' ? 'Cambiar a inglés' : 'Switch to Spanish');
      languageToggle.setAttribute('title', language === 'es' ? 'Cambiar a inglés' : 'Switch to Spanish');
    }

    if (document.body.dataset.page === 'home') {
      const title = language === 'es'
        ? 'Diomedes — Desarrollador de Software | Dromel Dev'
        : 'Diomedes — Software Developer | Dromel Dev';
      const description = language === 'es'
        ? 'Desarrollador de software enfocado en aplicaciones web, APIs, integraciones, infraestructura cloud, proyectos personales y desarrollo de videojuegos.'
        : 'Software developer focused on web applications, APIs, integrations, cloud infrastructure, personal projects and game development.';

      document.title = title;
      $('meta[name="description"]')?.setAttribute('content', description);
      $('meta[property="og:title"]')?.setAttribute('content', title);
      $('meta[property="og:description"]')?.setAttribute('content', description);
    }

    window.dispatchEvent(new CustomEvent('dromel:languagechange', { detail: { language } }));
  }

  $('#language-toggle')?.addEventListener('click', () => applyLanguage(language === 'es' ? 'en' : 'es', true));

  /* ----------------------------------------------------------
     HEADER + REVEALS
  ---------------------------------------------------------- */
  const header = $('.site-header');
  const menuToggle = $('.menu-toggle');
  const nav = $('.main-nav');

  const setHeaderState = () => header?.classList.toggle('is-scrolled', window.scrollY > 20);
  setHeaderState();
  window.addEventListener('scroll', setHeaderState, { passive: true });

  if (menuToggle && nav) {
    menuToggle.addEventListener('click', () => {
      const open = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!open));
      nav.classList.toggle('is-open', !open);
      document.body.classList.toggle('menu-open', !open);
    });

    $$('.main-nav a').forEach((link) => link.addEventListener('click', () => {
      menuToggle.setAttribute('aria-expanded', 'false');
      nav.classList.remove('is-open');
      document.body.classList.remove('menu-open');
    }));
  }

  const revealItems = $$('.reveal');
  if (!reducedMotion && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const delay = Number(entry.target.dataset.delay || 0);
      window.setTimeout(() => entry.target.classList.add('is-visible'), delay);
      observer.unobserve(entry.target);
    }), { threshold: 0.12, rootMargin: '0px 0px -30px' });
    revealItems.forEach((item) => observer.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  }

  if (!reducedMotion) {
    const visual = $('.hero__visual');
    window.addEventListener('pointermove', (event) => {
      if (!visual || window.innerWidth < 900) return;
      const x = (event.clientX / window.innerWidth - 0.5) * 10;
      const y = (event.clientY / window.innerHeight - 0.5) * 8;
      visual.style.setProperty('--parallax-x', `${x}px`);
      visual.style.setProperty('--parallax-y', `${y}px`);
    }, { passive: true });
  }

  /* ----------------------------------------------------------
     ROBOT DIAGNOSTICS
  ---------------------------------------------------------- */
  const robotReadout = $('#robot-readout');
  const diagnostics = {
    head: {
      es: '<b>CABEZA://</b> curiosidad, diseño, producto y experimentación.',
      en: '<b>HEAD://</b> curiosity, design, product thinking and experimentation.'
    },
    core: {
      es: '<b>NÚCLEO://</b> PHP · Laravel · APIs · JavaScript · Docker.',
      en: '<b>CORE://</b> PHP · Laravel · APIs · JavaScript · Docker.'
    },
    field: {
      es: '<b>CAMPO://</b> Linux · cloud · integraciones · game jams · side projects.',
      en: '<b>FIELD://</b> Linux · cloud · integrations · game jams · side projects.'
    }
  };
  let activeDiagnostic = null;

  function resetDiagnostic() {
    if (!robotReadout) return;
    robotReadout.innerHTML = lang() === 'es'
      ? '<span>DIAGNÓSTICO:// selecciona un nodo</span>'
      : '<span>DIAGNOSTIC:// select a node</span>';
  }

  $$('.robot-hotspot').forEach((button) => {
    button.addEventListener('click', () => {
      activeDiagnostic = button.dataset.diag;
      $$('.robot-hotspot').forEach((node) => node.classList.toggle('is-active', node === button));
      if (robotReadout && diagnostics[activeDiagnostic]) robotReadout.innerHTML = diagnostics[activeDiagnostic][lang()];
    });
  });

  /* ----------------------------------------------------------
     PROJECT SCANNER
  ---------------------------------------------------------- */
  const projectsRoot = $('#featured-projects');
  projectsRoot?.addEventListener('pointermove', (event) => {
    if (reducedMotion) return;
    const card = event.target.closest('[data-project-scan]');
    if (!card) return;
    const media = $('.project-card__media', card);
    const scan = $('.project-scan', card);
    const line = $('.project-scan__line', card);
    const coords = $('.project-scan__coords', card);
    if (!media || !scan || !line || !coords) return;
    const rect = media.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((event.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((event.clientY - rect.top) / rect.height) * 100));
    scan.style.setProperty('--scan-x', `${x}%`);
    line.style.top = `${y}%`;
    coords.textContent = `X:${String(Math.round(x)).padStart(2, '0')} Y:${String(Math.round(y)).padStart(2, '0')}`;
  });

  /* ----------------------------------------------------------
     THEME: circular reveal from the switch
  ---------------------------------------------------------- */
  const root = document.documentElement;
  const themeToggle = $('#theme-toggle');

  function applyTheme(theme) {
    root.dataset.theme = theme;
    if (themeToggle) {
      themeToggle.setAttribute('aria-pressed', String(theme === 'dark'));
      themeToggle.setAttribute('title', theme === 'dark' ? 'Tema oscuro' : 'Tema claro');
    }
    $('meta[name="theme-color"]')?.setAttribute('content', theme === 'light' ? '#eee9df' : '#1a1a1a');
    try { localStorage.setItem('dromel-theme', theme); } catch (_) {}
  }

  let storedTheme = null;
  try { storedTheme = localStorage.getItem('dromel-theme'); } catch (_) {}
  applyTheme(storedTheme || root.dataset.theme || (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'));

  function switchThemeFromControl() {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    if (reducedMotion || !document.startViewTransition || !themeToggle) {
      applyTheme(next);
      return;
    }

    const rect = themeToggle.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const transition = document.startViewTransition(() => applyTheme(next));

    transition.ready.then(() => {
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 720, easing: 'cubic-bezier(.22,.78,.2,1)', fill: 'both', pseudoElement: '::view-transition-new(root)' }
      );
    }).catch(() => {});
  }

  themeToggle?.addEventListener('click', switchThemeFromControl);

  /* ----------------------------------------------------------
     CONTACT TRANSMISSION
  ---------------------------------------------------------- */
  const contactIntro = $('#contact-intro');
  const contactForm = $('#contact-form');
  const contactSuccess = $('#contact-success');
  const transmitButton = $('#transmit-btn');

  $('#contact-open')?.addEventListener('click', () => {
    contactIntro.hidden = true;
    contactForm.hidden = false;
    contactForm.querySelector('input')?.focus();
  });

  $('#contact-close')?.addEventListener('click', () => {
    contactForm.hidden = true;
    contactIntro.hidden = false;
  });

  contactForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!contactForm.reportValidity()) return;
    transmitButton.disabled = true;
    transmitButton.classList.add('is-sending');
    const label = transmitButton.querySelector('.transmit-label');
    if (label) label.textContent = lang() === 'en' ? 'TRANSMITTING...' : 'TRANSMITIENDO...';

    window.setTimeout(() => {
      contactForm.hidden = true;
      contactSuccess.hidden = false;
      transmitButton.disabled = false;
      transmitButton.classList.remove('is-sending');
    }, reducedMotion ? 100 : 1300);
  });

  $('#contact-again')?.addEventListener('click', () => {
    contactForm.reset();
    contactSuccess.hidden = true;
    contactForm.hidden = false;
    const label = transmitButton?.querySelector('.transmit-label');
    if (label) label.textContent = lang() === 'en' ? 'Send signal' : 'Enviar señal';
  });

  /* ----------------------------------------------------------
     COMMAND PALETTE + EASTER EGGS
  ---------------------------------------------------------- */
  const palette = $('#command-palette');
  const commandInput = $('#command-input');
  const commandResults = $('#command-results');
  const launch = $('#command-launch');
  let selectedCommand = 0;
  let lastFocus = null;

  const EASTER_STORAGE = 'dromel-easter-eggs';
  const ARCADE_STORAGE = 'dromel-arcade-mode';
  let easterEnabled = true;
  let arcadeEnabled = false;
  try {
    easterEnabled = localStorage.getItem(EASTER_STORAGE) !== 'off';
    arcadeEnabled = localStorage.getItem(ARCADE_STORAGE) === 'on';
  } catch (_) {}
  document.body.classList.toggle('arcade-mode', easterEnabled && arcadeEnabled);

  const commands = [
    { keys: ['about', 'sobre mi', 'perfil'], label: { es: 'Sobre mí', en: 'About me' }, hint: { es: 'Perfil e intereses', en: 'Profile and interests' }, href: '#about', code: '02' },
    { keys: ['stack', 'tecnologias', 'technologies'], label: { es: 'Tecnologías', en: 'Stack' }, hint: { es: 'Herramientas y tecnologías', en: 'Tools and technologies' }, href: '#stack', code: '03' },
    { keys: ['experiencia', 'experience'], label: { es: 'Experiencia', en: 'Experience' }, hint: { es: 'Trayectoria compacta', en: 'Compact timeline' }, href: '#experience', code: '05' },
    { keys: ['proyectos', 'projects', 'work'], label: { es: 'Proyectos', en: 'Projects' }, hint: { es: 'Trabajo destacado', en: 'Featured work' }, href: '#work', code: '06' },
    { keys: ['personal', 'experimentos', 'labs', 'game jams'], label: { es: 'Proyectos personales', en: 'Personal projects' }, hint: { es: 'Experimentos, juegos y proyectos propios', en: 'Experiments, games and side projects' }, href: '#personal', code: '07' },
    { keys: ['contacto', 'contact', 'email'], label: { es: 'Contacto', en: 'Contact' }, hint: { es: 'Abrir canal', en: 'Open channel' }, href: '#contact', code: '08' },
    { keys: ['github', 'code'], label: { es: 'GitHub / dromel06', en: 'GitHub / dromel06' }, hint: { es: 'Abrir perfil externo', en: 'Open external profile' }, href: 'https://github.com/dromel06', external: true, code: 'GH' },
    { keys: ['whatsapp', 'wa', 'mensaje', 'message', 'chat'], label: { es: 'Abrir WhatsApp', en: 'Open WhatsApp' }, hint: { es: 'Abrir WhatsApp en una nueva pestaña', en: 'Open WhatsApp in a new tab' }, action: 'whatsapp', code: 'WA' },
    { keys: ['lol', 'league', 'league of legends', 'rank', 'rango', 'solo queue'], label: { es: 'Easter Egg: League', en: 'Easter Egg: League' }, hint: { es: 'Mostrar HUD de rango (demo offline)', en: 'Show rank HUD (offline demo)' }, action: 'lol', requiresEaster: true, code: 'LOL' },
    { keys: ['arcade', 'scanlines', 'fx', 'modo arcade'], label: { es: 'Modo Arcade', en: 'Arcade Mode' }, hint: { es: 'Alternar efecto visual secundario', en: 'Toggle secondary visual effect' }, action: 'arcade', requiresEaster: true, code: 'FX' },
    { keys: ['easter', 'easter eggs', 'secretos', 'ocultar easter'], label: { es: 'Easter Eggs', en: 'Easter Eggs' }, hint: { es: 'Activar o apagar funciones secretas', en: 'Enable or disable secret features' }, action: 'easter-toggle', code: 'EGG' }
  ];

  const visibleCommands = () => commands.filter((command) => !command.requiresEaster || easterEnabled);
  function filteredCommands() {
    const query = (commandInput?.value || '').trim().toLowerCase();
    const list = visibleCommands();
    if (!query) return list;
    return list.filter((command) => [command.label.es, command.label.en, command.hint.es, command.hint.en, ...command.keys].join(' ').toLowerCase().includes(query));
  }

  function ensureSelectedCommandVisible() {
    if (!commandResults) return;
    window.requestAnimationFrame(() => {
      commandResults.querySelector('.command-result.is-selected')?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'auto' });
    });
  }

  function renderCommands() {
    if (!commandResults) return;
    const filtered = filteredCommands();
    selectedCommand = Math.min(selectedCommand, Math.max(0, filtered.length - 1));
    commandResults.innerHTML = filtered.length ? filtered.map((command, index) => `
      <button class="command-result${index === selectedCommand ? ' is-selected' : ''}" type="button" role="option" aria-selected="${index === selectedCommand}" data-command-index="${index}">
        <span class="command-result__code">${command.code}</span>
        <span><strong>${command.label[lang()]}${command.action === 'easter-toggle' ? ` · ${easterEnabled ? 'ON' : 'OFF'}` : command.action === 'arcade' ? ` · ${arcadeEnabled ? 'ON' : 'OFF'}` : ''}</strong><small>${command.hint[lang()]}</small></span>
        <kbd>${command.external ? 'EXT' : command.action ? 'RUN' : 'ENTER'}</kbd>
      </button>`).join('') : `<div class="command-empty">${lang() === 'es' ? 'SIN RESULTADOS:// prueba otro comando' : 'NO RESULTS:// try another command'}</div>`;
    ensureSelectedCommandVisible();
  }

  function openPalette() {
    if (!palette || !commandInput) return;
    lastFocus = document.activeElement;
    palette.hidden = false;
    document.body.classList.add('command-open');
    commandInput.value = '';
    selectedCommand = 0;
    renderCommands();
    window.setTimeout(() => commandInput.focus(), reducedMotion ? 0 : 80);
  }

  function closePalette() {
    if (!palette) return;
    palette.hidden = true;
    document.body.classList.remove('command-open');
    lastFocus?.focus?.();
  }

  function persistEasterState() {
    try {
      localStorage.setItem(EASTER_STORAGE, easterEnabled ? 'on' : 'off');
      localStorage.setItem(ARCADE_STORAGE, arcadeEnabled ? 'on' : 'off');
    } catch (_) {}
  }

  const easterOverlay = $('#easter-overlay');
  const easterDisable = $('#easter-disable');
  let easterLastFocus = null;

  function closeEasterOverlay() {
    if (!easterOverlay) return;
    easterOverlay.hidden = true;
    document.body.classList.remove('easter-open');
    easterLastFocus?.focus?.();
  }

  function setEasterEnabled(value) {
    easterEnabled = Boolean(value);
    if (!easterEnabled) arcadeEnabled = false;
    document.body.classList.toggle('arcade-mode', easterEnabled && arcadeEnabled);
    persistEasterState();
    renderCommands();
    if (!easterEnabled) closeEasterOverlay();
  }

  function toggleArcade() {
    if (!easterEnabled) return;
    arcadeEnabled = !arcadeEnabled;
    document.body.classList.toggle('arcade-mode', arcadeEnabled);
    persistEasterState();
  }

  function openEasterOverlay() {
    if (!easterEnabled || !easterOverlay) return;
    easterLastFocus = document.activeElement;
    easterOverlay.hidden = false;
    document.body.classList.add('easter-open');
    window.setTimeout(() => easterOverlay.querySelector('[data-easter-close]')?.focus(), reducedMotion ? 0 : 80);
  }

  function runCommand(command) {
    if (!command) return;
    if (command.action === 'easter-toggle') { setEasterEnabled(!easterEnabled); return; }
    if (command.action === 'arcade') { toggleArcade(); closePalette(); return; }
    if (command.action === 'lol') { closePalette(); openEasterOverlay(); return; }
    if (command.action === 'whatsapp') {
      const whatsapp = $('.contact-social-options a[href*="wa.me"]')?.href || 'https://wa.me/';
      closePalette();
      window.open(whatsapp, '_blank', 'noopener,noreferrer');
      return;
    }

    closePalette();
    if (command.external) window.open(command.href, '_blank', 'noopener,noreferrer');
    else window.location.hash = command.href;
  }

  $$('[data-easter-close]').forEach((node) => node.addEventListener('click', closeEasterOverlay));
  easterDisable?.addEventListener('click', () => setEasterEnabled(false));
  launch?.addEventListener('click', openPalette);
  $$('[data-command-close]').forEach((node) => node.addEventListener('click', closePalette));
  commandInput?.addEventListener('input', () => { selectedCommand = 0; renderCommands(); });
  commandResults?.addEventListener('click', (event) => {
    const button = event.target.closest('[data-command-index]');
    if (!button) return;
    runCommand(filteredCommands()[Number(button.dataset.commandIndex)]);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && easterOverlay && !easterOverlay.hidden) {
      event.preventDefault();
      closeEasterOverlay();
      return;
    }

    const tag = document.activeElement?.tagName?.toLowerCase();
    const typing = tag === 'input' || tag === 'textarea' || document.activeElement?.isContentEditable;

    if (event.key === '/' && !typing && palette?.hidden) {
      event.preventDefault();
      openPalette();
      return;
    }

    if (!palette || palette.hidden) return;
    if (event.key === 'Escape') { event.preventDefault(); closePalette(); return; }

    const filtered = filteredCommands();
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      selectedCommand = (selectedCommand + 1) % Math.max(1, filtered.length);
      renderCommands();
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      selectedCommand = (selectedCommand - 1 + Math.max(1, filtered.length)) % Math.max(1, filtered.length);
      renderCommands();
    }
    if (event.key === 'Enter' && filtered.length) {
      event.preventDefault();
      runCommand(filtered[selectedCommand]);
    }
  });

  window.addEventListener('dromel:languagechange', () => {
    if (commandInput) commandInput.placeholder = commandInput.dataset[`placeholder${lang() === 'es' ? 'Es' : 'En'}`];
    renderCommands();
    if (activeDiagnostic && diagnostics[activeDiagnostic] && robotReadout) robotReadout.innerHTML = diagnostics[activeDiagnostic][lang()];
    else resetDiagnostic();
  });

  if (commandInput) commandInput.placeholder = commandInput.dataset[`placeholder${lang() === 'es' ? 'Es' : 'En'}`];
  resetDiagnostic();
  renderCommands();
  applyLanguage(language);
})();
