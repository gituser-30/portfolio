(() => {
  'use strict';
  document.documentElement.classList.add('js-ready');

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const header = document.querySelector('.site-header');
  const progress = document.querySelector('.scroll-progress');
  const menu = document.querySelector('.menu-toggle');
  const nav = document.querySelector('#navigation');
  const navLinks = [...nav.querySelectorAll('a[href^="#"]')];
  const sections = navLinks.map(link => document.querySelector(link.hash)).filter(Boolean);

  // A responsive navigation that supports touch, keyboard, and Escape.
  function setMenu(open) {
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }

  menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
  navLinks.forEach(link => link.addEventListener('click', () => setMenu(false)));
  document.addEventListener('click', event => {
    if (!header.contains(event.target)) setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      menu.focus();
    }
  });
  window.addEventListener('resize', () => {
    if (window.innerWidth > 620) setMenu(false);
  });

  // Update scroll progress and the active navigation link in a single animation frame.
  let scrollPending = false;
  function updateScroll() {
    const y = window.scrollY;
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    progress.style.transform = 'scaleX(' + Math.min(1, y / max) + ')';
    header.classList.toggle('scrolled', y > 12);
    let active = sections[0];
    const offset = header.offsetHeight + Math.min(window.innerHeight * .25, 180);
    sections.forEach(section => {
      if (section.getBoundingClientRect().top <= offset) active = section;
    });
    if (y > 0 && y >= max - 3) active = sections[sections.length - 1];
    navLinks.forEach(link => {
      const current = link.hash === '#' + active.id;
      link.classList.toggle('active', current);
      if (current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    scrollPending = false;
  }
  function requestScrollUpdate() {
    if (!scrollPending) {
      scrollPending = true;
      requestAnimationFrame(updateScroll);
    }
  }
  window.addEventListener('scroll', requestScrollUpdate, { passive: true });
  window.addEventListener('resize', requestScrollUpdate);
  requestScrollUpdate();

  // Reveal content once as it enters the viewport. If JS is unavailable, it stays visible.
  let revealObserver;
  const reveals = document.querySelectorAll('.reveal');
  function enableMotion() {
    if (reduceMotion.matches || !('IntersectionObserver' in window)) return;
    document.documentElement.classList.add('js-motion');
    revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: .08, rootMargin: '0px 0px -14px 0px' });
    reveals.forEach(element => revealObserver.observe(element));
  }
  enableMotion();

  // A timed, pausing typing effect; no constant timer when reduced motion is requested.
  const role = document.querySelector('#typing');
  const phrases = ['Full Stack Developer', 'MERN Stack Developer', 'AI Integrator', 'Problem Solver'];
  let phrase = 0;
  let letter = phrases[0].length;
  let deleting = true;
  let timer;
  function type() {
    if (reduceMotion.matches) return;
    const text = phrases[phrase];
    letter += deleting ? -1 : 1;
    role.textContent = text.slice(0, letter);
    let delay = deleting ? 38 : 72;
    if (letter === 0 && deleting) {
      deleting = false;
      phrase = (phrase + 1) % phrases.length;
      delay = 260;
    } else if (!deleting && letter === phrases[phrase].length) {
      deleting = true;
      delay = 2200;
    }
    timer = setTimeout(type, delay);
  }
  function startTyping() {
    clearTimeout(timer);
    phrase = 0;
    letter = phrases[0].length;
    deleting = true;
    role.textContent = phrases[0];
    if (!reduceMotion.matches && !document.hidden) timer = setTimeout(type, 2400);
  }
  role.setAttribute('aria-hidden', 'true');
  const roleDescription = document.createElement('span');
  roleDescription.className = 'sr-only';
  roleDescription.textContent = 'Full Stack Developer and AI Integrator';
  role.before(roleDescription);
  startTyping();
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) clearTimeout(timer);
    else startTyping();
  });
  function motionChanged() {
    if (reduceMotion.matches) {
      document.documentElement.classList.remove('js-motion');
      revealObserver?.disconnect();
      reveals.forEach(el => el.classList.add('visible'));
    } else enableMotion();
    startTyping();
  }
  if (reduceMotion.addEventListener) reduceMotion.addEventListener('change', motionChanged);

  // Instant project filters with meaningful accessibility state.
  const filters = [...document.querySelectorAll('.filter')];
  const cards = [...document.querySelectorAll('.project-card')];
  const cardCount = document.querySelector('#project-count');
  filters.forEach(button => {
    button.addEventListener('click', () => {
      if (button.classList.contains('active')) return;
      const category = button.dataset.filter;
      filters.forEach(filter => {
        const selected = filter === button;
        filter.classList.toggle('active', selected);
        filter.setAttribute('aria-pressed', String(selected));
      });
      let count = 0;
      cards.forEach(card => {
        const show = category === 'all' || category === card.dataset.category;
        card.hidden = !show;
        if (show) {
          count++;
          card.classList.add('visible');
          if (!reduceMotion.matches && card.animate) {
            card.animate(
              [{ opacity: .35, transform: 'translateY(12px)' }, { opacity: 1, transform: 'translateY(0)' }],
              { duration: 350, delay: (count - 1) * 45, easing: 'ease-out', fill: 'backwards' }
            );
          }
        }
      });
      cardCount.textContent = count + (count === 1 ? ' project shown' : ' projects shown');
      requestScrollUpdate();
    });
  });

  // Use the repository's existing EmailJS configuration, with genuine delivery status.
  const form = document.querySelector('#contact-form');
  const formStatus = document.querySelector('#form-status');
  const submitButton = form.querySelector('button[type="submit"]');
  const originalButtonHTML = submitButton.innerHTML;
  let isSending = false;
  function setStatus(message, state) {
    formStatus.textContent = message;
    formStatus.dataset.state = state;
  }
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (isSending) return;
    isSending = true;
    submitButton.disabled = true;
    submitButton.textContent = 'Sending…';
    setStatus('Sending your message…', 'pending');
    try {
      if (!window.emailjs) throw new Error('Email service unavailable');
      window.emailjs.init('wLhnvp_ZogcI2wQ-d');
      await window.emailjs.sendForm('service_nykh6z8', 'template_7d46xzh', form);
      setStatus('Message sent successfully. Thank you!', 'success');
      form.reset();
    } catch (error) {
      setStatus('Could not send your message. Please try again or use the email link.', 'error');
    } finally {
      isSending = false;
      submitButton.disabled = false;
      submitButton.innerHTML = originalButtonHTML;
    }
  });

  document.querySelector('#year').textContent = new Date().getFullYear();
})();
