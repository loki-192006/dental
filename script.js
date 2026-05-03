/* =====================================================
   DR. SHRUTHI SMILE STUDIO — Premium JavaScript
   ===================================================== */

document.addEventListener('DOMContentLoaded', () => {

  // ===== NAVBAR SCROLL BEHAVIOR =====
  const navbar = document.getElementById('navbar');
  let lastScroll = 0;

  window.addEventListener('scroll', () => {
    const current = window.scrollY;
    if (current > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
    lastScroll = current;
  }, { passive: true });

  // ===== HAMBURGER MENU =====
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('navLinks');
  hamburger?.addEventListener('click', () => {
    navLinks.classList.toggle('open');
    const spans = hamburger.querySelectorAll('span');
    if (navLinks.classList.contains('open')) {
      spans[0].style.cssText = 'transform: rotate(45deg) translate(5px, 5px)';
      spans[1].style.cssText = 'opacity: 0';
      spans[2].style.cssText = 'transform: rotate(-45deg) translate(5px, -5px)';
    } else {
      spans.forEach(s => s.style.cssText = '');
    }
  });

  // Close menu on link click
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      hamburger.querySelectorAll('span').forEach(s => s.style.cssText = '');
    });
  });

  // ===== SCROLL REVEAL =====
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        // stagger children
        const el = entry.target;
        setTimeout(() => {
          el.classList.add('visible');
        }, 0);
        revealObserver.unobserve(el);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -60px 0px' });

  document.querySelectorAll('.reveal').forEach(el => {
    revealObserver.observe(el);
  });

  // ===== ANIMATED COUNTERS =====
  function animateCounter(el, target, suffix = '', decimals = 0) {
    const duration = 2000;
    const start = performance.now();
    const startVal = 0;

    function update(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 4);
      const current = startVal + (target - startVal) * ease;
      el.textContent = decimals > 0 ? current.toFixed(decimals) : Math.floor(current).toLocaleString();
      if (progress < 1) requestAnimationFrame(update);
      else el.textContent = decimals > 0 ? target.toFixed(decimals) : target.toLocaleString();
    }
    requestAnimationFrame(update);
  }

  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseFloat(el.dataset.target);
        const decimals = Number.isInteger(target) ? 0 : 1;
        animateCounter(el, target, '', decimals);
        counterObserver.unobserve(el);
      }
    });
  }, { threshold: 0.3 });

  document.querySelectorAll('.counter, .stat-num').forEach(el => {
    if (el.dataset.target || el.dataset.count) {
      const target = parseFloat(el.dataset.target || el.dataset.count);
      el.dataset.target = target;
      counterObserver.observe(el);
    }
  });

  // ===== BEFORE/AFTER SLIDER =====
  function initSlider(wrapperId, handleId) {
    const wrapper = document.getElementById(wrapperId);
    const handle = document.getElementById(handleId);
    if (!wrapper || !handle) return;

    const afterEl = wrapper.querySelector('.ba-after');
    let isDragging = false;
    let startX = 0;
    let currentPercent = 50;

    function setPosition(percent) {
      currentPercent = Math.max(5, Math.min(95, percent));
      afterEl.style.clipPath = `inset(0 ${100 - currentPercent}% 0 0)`;
      handle.style.left = `${currentPercent}%`;
    }

    function getPercent(clientX) {
      const rect = wrapper.getBoundingClientRect();
      return ((clientX - rect.left) / rect.width) * 100;
    }

    // Mouse events
    handle.addEventListener('mousedown', (e) => {
      isDragging = true;
      startX = e.clientX;
      e.preventDefault();
      document.body.style.cursor = 'ew-resize';
    });

    window.addEventListener('mousemove', (e) => {
      if (!isDragging) return;
      setPosition(getPercent(e.clientX));
    });

    window.addEventListener('mouseup', () => {
      if (isDragging) {
        isDragging = false;
        document.body.style.cursor = '';
      }
    });

    // Touch events
    handle.addEventListener('touchstart', (e) => {
      isDragging = true;
      startX = e.touches[0].clientX;
      e.preventDefault();
    }, { passive: false });

    window.addEventListener('touchmove', (e) => {
      if (!isDragging) return;
      setPosition(getPercent(e.touches[0].clientX));
    }, { passive: true });

    window.addEventListener('touchend', () => {
      isDragging = false;
    });

    // Click anywhere on wrapper
    wrapper.addEventListener('click', (e) => {
      if (!isDragging) setPosition(getPercent(e.clientX));
    });

    // Animated intro
    setPosition(80);
    let introRunning = true;
    let introStart = null;

    function introAnim(ts) {
      if (!introStart) introStart = ts;
      const elapsed = ts - introStart;
      const duration = 1800;
      if (elapsed < duration) {
        const t = elapsed / duration;
        const ease = t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
        setPosition(80 - ease * 30); // goes from 80 to 50
        requestAnimationFrame(introAnim);
      } else {
        setPosition(50);
        introRunning = false;
      }
    }

    // Start intro when in view
    const obs = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && introRunning) {
        setTimeout(() => requestAnimationFrame(introAnim), 400);
        obs.disconnect();
      }
    }, { threshold: 0.3 });
    obs.observe(wrapper);
  }

  initSlider('slider1', 'handle1');
  initSlider('slider2', 'handle2');
  initSlider('slider3', 'handle3');

  // ===== TESTIMONIALS SLIDER =====
  const track = document.getElementById('testimonialsTrack');
  const dotsContainer = document.getElementById('testDots');
  const prevBtn = document.getElementById('testPrev');
  const nextBtn = document.getElementById('testNext');

  if (track) {
    const cards = track.querySelectorAll('.testimonial-card');
    let current = 0;
    let cardsPerView = 3;
    let autoplayTimer = null;

    function getCardsPerView() {
      if (window.innerWidth <= 768) return 1;
      if (window.innerWidth <= 1024) return 2;
      return 3;
    }

    function getTotalSlides() {
      return Math.ceil(cards.length / cardsPerView);
    }

    function buildDots() {
      dotsContainer.innerHTML = '';
      const total = getTotalSlides();
      for (let i = 0; i < total; i++) {
        const dot = document.createElement('div');
        dot.className = 'dot' + (i === current ? ' active' : '');
        dot.addEventListener('click', () => goTo(i));
        dotsContainer.appendChild(dot);
      }
    }

    function goTo(index) {
      cardsPerView = getCardsPerView();
      const total = getTotalSlides();
      current = ((index % total) + total) % total;
      const cardWidth = track.parentElement.offsetWidth / cardsPerView;
      track.style.transform = `translateX(-${current * cardWidth * cardsPerView}px)`;
      buildDots();
    }

    prevBtn?.addEventListener('click', () => { goTo(current - 1); resetAutoplay(); });
    nextBtn?.addEventListener('click', () => { goTo(current + 1); resetAutoplay(); });

    function startAutoplay() {
      autoplayTimer = setInterval(() => goTo(current + 1), 5000);
    }
    function resetAutoplay() {
      clearInterval(autoplayTimer);
      startAutoplay();
    }

    window.addEventListener('resize', () => {
      cardsPerView = getCardsPerView();
      current = 0;
      buildDots();
      goTo(0);
    });

    // Touch swipe
    let touchStartX = 0;
    track.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
    track.addEventListener('touchend', e => {
      const diff = touchStartX - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 50) {
        goTo(current + (diff > 0 ? 1 : -1));
        resetAutoplay();
      }
    });

    buildDots();
    startAutoplay();
  }

  // ===== APPOINTMENT FORM =====
  const form = document.getElementById('appointmentForm');
  form?.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = form.querySelector('input[type="text"]')?.value || '';
    const phone = form.querySelector('input[type="tel"]')?.value || '';
    const treatment = form.querySelector('select')?.value || '';
    const date = form.querySelector('input[type="date"]')?.value || '';
    const message = form.querySelector('textarea')?.value || '';

    const waMsg = `Hello, I would like to book a dental appointment.%0A%0A*Name:* ${name}%0A*Phone:* ${phone}%0A*Treatment:* ${treatment}%0A*Preferred Date:* ${date}%0A*Message:* ${message}`;
    const waUrl = `https://wa.me/919487656521?text=${waMsg}`;

    window.open(waUrl, '_blank');

    document.getElementById('successPopup').classList.add('active');
    form.reset();
  });

  // ===== MAGNETIC BUTTON EFFECT =====
  document.querySelectorAll('.magnetic').forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      btn.style.transform = `translate(${x * 0.25}px, ${y * 0.3}px)`;
    });
    btn.addEventListener('mouseleave', () => {
      btn.style.transform = '';
    });
  });

  // ===== MOUSE PARALLAX EFFECT ON HERO =====
  const heroBg = document.querySelector('.hero-bg');
  const heroBlobs = document.querySelectorAll('.blob');

  document.addEventListener('mousemove', (e) => {
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    const dx = (e.clientX - cx) / cx;
    const dy = (e.clientY - cy) / cy;

    heroBlobs.forEach((blob, i) => {
      const factor = (i + 1) * 8;
      blob.style.transform = `translate(${dx * factor}px, ${dy * factor}px)`;
    });
  });

  // ===== SMOOTH ANCHOR SCROLL =====
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // ===== RIPPLE EFFECT ON BUTTONS =====
  document.querySelectorAll('.btn-primary, .btn-submit, .nav-cta').forEach(btn => {
    btn.addEventListener('click', function(e) {
      const circle = document.createElement('span');
      const diameter = Math.max(this.clientWidth, this.clientHeight);
      const rect = this.getBoundingClientRect();
      circle.style.cssText = `
        position: absolute;
        width: ${diameter}px;
        height: ${diameter}px;
        left: ${e.clientX - rect.left - diameter / 2}px;
        top: ${e.clientY - rect.top - diameter / 2}px;
        background: rgba(255,255,255,0.35);
        border-radius: 50%;
        transform: scale(0);
        animation: ripple 0.6s linear;
        pointer-events: none;
      `;

      const style = document.createElement('style');
      style.textContent = `
        @keyframes ripple {
          to { transform: scale(4); opacity: 0; }
        }
      `;
      document.head.appendChild(style);

      const prev = this.querySelector('.ripple-el');
      if (prev) prev.remove();
      circle.classList.add('ripple-el');
      this.style.position = 'relative';
      this.style.overflow = 'hidden';
      this.appendChild(circle);
      setTimeout(() => circle.remove(), 700);
    });
  });

  // ===== STAGGER REVEAL FOR SERVICE CARDS =====
  const serviceCards = document.querySelectorAll('.service-card');
  const serviceObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const delay = parseFloat(entry.target.style.getPropertyValue('--delay')) || 0;
        setTimeout(() => {
          entry.target.classList.add('visible');
        }, delay * 1000);
        serviceObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  serviceCards.forEach(card => serviceObserver.observe(card));

  // ===== HERO HEADLINE WORD ANIMATION =====
  const headline = document.querySelector('.hero-headline');
  if (headline) {
    const text = headline.innerHTML;
    headline.style.opacity = '0';
    setTimeout(() => {
      headline.style.opacity = '1';
      headline.style.animation = 'none';
    }, 200);
  }

  // ===== NAVBAR ACTIVE LINK HIGHLIGHT =====
  const sections = document.querySelectorAll('section[id]');
  const navLinksAll = document.querySelectorAll('.nav-link');

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinksAll.forEach(link => {
          link.style.color = '';
          if (link.getAttribute('href') === `#${entry.target.id}`) {
            link.style.color = 'var(--mid)';
          }
        });
      }
    });
  }, { threshold: 0.5 });

  sections.forEach(sec => sectionObserver.observe(sec));

  // ===== GALLERY ITEMS STAGGER =====
  const galleryItems = document.querySelectorAll('.gallery-item');
  const galleryObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => entry.target.classList.add('visible'), i * 100);
        galleryObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });
  galleryItems.forEach(item => galleryObserver.observe(item));

  // ===== FLOATING BUTTON PULSE ON SCROLL =====
  const floatWa = document.querySelector('.float-wa');
  const floatCall = document.querySelector('.float-call');

  let scrollTimer;
  window.addEventListener('scroll', () => {
    floatWa?.classList.add('active');
    floatCall?.classList.add('active');
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(() => {
      floatWa?.classList.remove('active');
      floatCall?.classList.remove('active');
    }, 2000);
  }, { passive: true });

  // ===== PAGE LOAD ANIMATION =====
  document.body.style.opacity = '0';
  window.addEventListener('load', () => {
    document.body.style.transition = 'opacity 0.6s ease';
    document.body.style.opacity = '1';

    // Trigger hero reveals immediately
    document.querySelectorAll('.hero .reveal').forEach((el, i) => {
      setTimeout(() => el.classList.add('visible'), i * 150);
    });
  });

  // ===== CURSOR GLOW (Desktop only) =====
  if (window.innerWidth > 768) {
    const cursor = document.createElement('div');
    cursor.style.cssText = `
      position: fixed;
      width: 320px;
      height: 320px;
      background: radial-gradient(circle, rgba(56,189,248,0.06) 0%, transparent 70%);
      border-radius: 50%;
      pointer-events: none;
      z-index: 0;
      transform: translate(-50%, -50%);
      transition: all 0.15s ease;
    `;
    document.body.appendChild(cursor);

    document.addEventListener('mousemove', (e) => {
      cursor.style.left = e.clientX + 'px';
      cursor.style.top = e.clientY + 'px';
    });
  }

  console.log('%c✦ Dr. Shruthi Smile Studio', 'font-size: 18px; font-family: serif; color: #0ea5e9; font-weight: bold;');
  console.log('%cBuilt with precision & care — just like our smiles.', 'font-size: 12px; color: #64748b;');
});
