/**
 * ================================================================
 * SPICE DARBAR — Main JavaScript
 * script.js
 * ================================================================
 * TABLE OF CONTENTS:
 * 1.  Utility Helpers
 * 2.  Navbar — Scroll Behavior & Active Link
 * 3.  Mobile Menu Toggle
 * 4.  Hero Particles Generator
 * 5.  Scroll Reveal Animations (IntersectionObserver)
 * 6.  Count-Up Animation (Trust Stats)
 * 7.  Testimonials Slider
 * 8.  Reservation Form Handler
 * 9.  Scroll-to-Top Button
 * 10. Smooth Scroll for Anchor Links
 * 11. Init — Run All on DOMContentLoaded
 * ================================================================
 */

'use strict';

/* ================================================================
   1. UTILITY HELPERS
   ================================================================ */

/**
 * Query selector shorthand
 * @param {string} selector
 * @param {Element} [parent=document]
 */
const $ = (selector, parent = document) => parent.querySelector(selector);
const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];

/**
 * Clamp a number between min and max
 */
const clamp = (val, min, max) => Math.min(Math.max(val, min), max);

/**
 * Linear interpolation
 */
const lerp = (a, b, t) => a + (b - a) * t;

/* ================================================================
   2. NAVBAR — SCROLL BEHAVIOR & ACTIVE LINK
   ================================================================ */
function initNavbar() {
  const navbar = $('#navbar');
  if (!navbar) return;

  let lastScrollY = 0;
  let ticking = false;

  /**
   * Update navbar appearance based on scroll position
   */
  function updateNavbar() {
    const scrollY = window.scrollY;

    // Toggle scrolled class (activates glass background)
    if (scrollY > 80) {
      navbar.classList.add('nav-scrolled');
      navbar.classList.remove('nav-top');
    } else {
      navbar.classList.remove('nav-scrolled');
      navbar.classList.add('nav-top');
    }

    lastScrollY = scrollY;
    ticking = false;
  }

  // Throttle scroll events with requestAnimationFrame
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(updateNavbar);
      ticking = true;
    }
  }, { passive: true });

  // Set initial state
  navbar.classList.add('nav-top');
  updateNavbar();

  // ── Active nav link based on scroll position ──────────────────
  const sections = $$('section[id]');
  const navLinks = $$('.nav-link');

  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          navLinks.forEach(link => {
            link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
          });
        }
      });
    },
    {
      rootMargin: '-50% 0px -50% 0px', // Trigger when section is centered
      threshold: 0
    }
  );

  sections.forEach(section => sectionObserver.observe(section));
}

/* ================================================================
   3. MOBILE MENU TOGGLE
   ================================================================ */
function initMobileMenu() {
  const hamburger = $('#hamburger');
  const mobileMenu = $('#mobileMenu');
  const mobileLinks = $$('.mobile-link');
  const mobileCta = $('.mobile-cta');

  if (!hamburger || !mobileMenu) return;

  let isOpen = false;

  function openMenu() {
    isOpen = true;
    hamburger.classList.add('open');
    mobileMenu.classList.add('open');
    hamburger.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden'; // Prevent background scroll
  }

  function closeMenu() {
    isOpen = false;
    hamburger.classList.remove('open');
    mobileMenu.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  hamburger.addEventListener('click', () => {
    isOpen ? closeMenu() : openMenu();
  });

  // Close on link click
  [...mobileLinks, mobileCta].forEach(link => {
    if (link) link.addEventListener('click', closeMenu);
  });

  // Close on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen) closeMenu();
  });

  // Close on backdrop click (click outside menu content)
  mobileMenu.addEventListener('click', (e) => {
    if (e.target === mobileMenu) closeMenu();
  });
}

/* ================================================================
   4. HERO PARTICLES GENERATOR
   ================================================================ */
function initHeroParticles() {
  const container = $('#heroParticles');
  if (!container) return;

  // ===== PARTICLE CONFIG: Adjust count, colors, speed =====
  const config = {
    count: 22,            // Number of particles
    minSize: 2,           // Minimum particle size (px)
    maxSize: 5,
    minDuration: 8,       // Animation duration seconds
    maxDuration: 20,
    colors: [
      'rgba(230, 126, 34, 0.5)',   // Saffron
      'rgba(243, 156, 18, 0.4)',   // Gold
      'rgba(31, 122, 76, 0.35)',   // Green
      'rgba(255, 200, 100, 0.3)',  // Warm yellow
    ]
  };

  const fragment = document.createDocumentFragment();

  for (let i = 0; i < config.count; i++) {
    const particle = document.createElement('div');
    particle.classList.add('particle');

    const size = lerp(config.minSize, config.maxSize, Math.random());
    const left = Math.random() * 100;
    const delay = Math.random() * 12;
    const duration = lerp(config.minDuration, config.maxDuration, Math.random());
    const color = config.colors[Math.floor(Math.random() * config.colors.length)];

    particle.style.cssText = `
      width: ${size}px;
      height: ${size}px;
      left: ${left}%;
      bottom: -${size}px;
      background: ${color};
      animation-duration: ${duration}s;
      animation-delay: ${delay}s;
      border-radius: ${Math.random() > 0.5 ? '50%' : '2px'};
    `;

    fragment.appendChild(particle);
  }

  container.appendChild(fragment);
}

/* ================================================================
   5. SCROLL REVEAL ANIMATIONS
   IntersectionObserver-based — no scroll listeners, no GSAP.
   ================================================================ */
function initScrollReveal() {
  const revealItems = $$('.reveal-item');
  if (!revealItems.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          // Unobserve after reveal for performance
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.12,         // Element must be 12% visible
      rootMargin: '0px 0px -40px 0px'  // Slight bottom offset
    }
  );

  revealItems.forEach(item => observer.observe(item));
}

/* ================================================================
   6. COUNT-UP ANIMATION (TRUST STATS)
   ================================================================ */
function initCountUp() {
  const statNumbers = $$('.stat-number');
  if (!statNumbers.length) return;

  /**
   * Animate a number from 0 to target
   * @param {Element} el - The element to animate
   */
  function animateNumber(el) {
    const target = parseFloat(el.dataset.target);
    const isDecimal = el.dataset.decimal === 'true';
    const duration = 1400; // ms
    const startTime = performance.now();

    function easeOutQuart(t) {
      return 1 - Math.pow(1 - t, 4);
    }

    function tick(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = clamp(elapsed / duration, 0, 1);
      const easedProgress = easeOutQuart(progress);
      const currentValue = easedProgress * target;

      if (isDecimal) {
        el.textContent = currentValue.toFixed(1);
      } else {
        el.textContent = Math.round(currentValue);
      }

      if (progress < 1) {
        requestAnimationFrame(tick);
      } else {
        el.textContent = isDecimal ? target.toFixed(1) : target;
      }
    }

    requestAnimationFrame(tick);
  }

  // Use IntersectionObserver to trigger on scroll-in
  const countObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateNumber(entry.target);
          countObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );

  statNumbers.forEach(el => countObserver.observe(el));
}

/* ================================================================
   7. TESTIMONIALS SLIDER
   Lightweight custom slider — no dependencies.
   ================================================================ */
function initTestimonialsSlider() {
  const track       = $('#testimonialsTrack');
  const prevBtn     = $('#sliderPrev');
  const nextBtn     = $('#sliderNext');
  const dotsContainer = $('#sliderDots');

  if (!track || !prevBtn || !nextBtn) return;

  const cards = $$('.testimonial-card', track);
  if (!cards.length) return;

  let currentIndex = 0;
  let autoplayTimer = null;
  let isDragging = false;
  let startX = 0;
  let startTranslate = 0;

  // ── Responsive: cards per view ─────────────────────────────────
  function getCardsPerView() {
    const w = window.innerWidth;
    if (w <= 768) return 1;
    if (w <= 1024) return 2;
    return 3;
  }

  // ── Calculate max index ────────────────────────────────────────
  function getMaxIndex() {
    return Math.max(0, cards.length - getCardsPerView());
  }

  // ── Build dot indicators ───────────────────────────────────────
  function buildDots() {
    dotsContainer.innerHTML = '';
    const max = getMaxIndex() + 1;

    for (let i = 0; i < max; i++) {
      const dot = document.createElement('button');
      dot.classList.add('slider-dot');
      dot.setAttribute('role', 'tab');
      dot.setAttribute('aria-label', `Go to testimonial ${i + 1}`);
      if (i === currentIndex) {
        dot.classList.add('active');
        dot.setAttribute('aria-selected', 'true');
      }
      dot.addEventListener('click', () => goTo(i));
      dotsContainer.appendChild(dot);
    }
  }

  // ── Update dots ────────────────────────────────────────────────
  function updateDots() {
    $$('.slider-dot', dotsContainer).forEach((dot, i) => {
      dot.classList.toggle('active', i === currentIndex);
      dot.setAttribute('aria-selected', i === currentIndex ? 'true' : 'false');
    });
  }

  // ── Go to slide ────────────────────────────────────────────────
  function goTo(index) {
    const max = getMaxIndex();
    currentIndex = clamp(index, 0, max);

    const cardWidth = cards[0].offsetWidth;
    const gap = 24; // Must match CSS gap
    const translateX = currentIndex * (cardWidth + gap);

    track.style.transform = `translateX(-${translateX}px)`;
    updateDots();

    // Update button states
    prevBtn.style.opacity = currentIndex === 0   ? '0.4' : '1';
    nextBtn.style.opacity = currentIndex >= max  ? '0.4' : '1';
  }

  // ── Navigation buttons ─────────────────────────────────────────
  prevBtn.addEventListener('click', () => {
    goTo(currentIndex - 1);
    resetAutoplay();
  });

  nextBtn.addEventListener('click', () => {
    goTo(currentIndex + 1);
    resetAutoplay();
  });

  // ── Keyboard navigation ────────────────────────────────────────
  document.addEventListener('keydown', (e) => {
    const slider = $('#testimonialsSlider');
    if (!slider) return;
    const rect = slider.getBoundingClientRect();
    const inView = rect.top < window.innerHeight && rect.bottom > 0;
    if (!inView) return;

    if (e.key === 'ArrowLeft')  { goTo(currentIndex - 1); resetAutoplay(); }
    if (e.key === 'ArrowRight') { goTo(currentIndex + 1); resetAutoplay(); }
  });

  // ── Touch / drag support ───────────────────────────────────────
  track.addEventListener('touchstart', (e) => {
    startX = e.touches[0].clientX;
    isDragging = true;
    resetAutoplay();
  }, { passive: true });

  track.addEventListener('touchend', (e) => {
    if (!isDragging) return;
    const deltaX = e.changedTouches[0].clientX - startX;
    const threshold = 60;

    if (deltaX < -threshold) goTo(currentIndex + 1);
    else if (deltaX > threshold) goTo(currentIndex - 1);

    isDragging = false;
    startAutoplay();
  }, { passive: true });

  // ── Autoplay ───────────────────────────────────────────────────
  // ===== AUTOPLAY: Change 5000 to adjust interval (ms) =====
  function startAutoplay() {
    autoplayTimer = setInterval(() => {
      const next = currentIndex >= getMaxIndex() ? 0 : currentIndex + 1;
      goTo(next);
    }, 5000);
  }

  function resetAutoplay() {
    clearInterval(autoplayTimer);
    startAutoplay();
  }

  // Pause on hover
  const sliderEl = $('#testimonialsSlider');
  if (sliderEl) {
    sliderEl.addEventListener('mouseenter', () => clearInterval(autoplayTimer));
    sliderEl.addEventListener('mouseleave', startAutoplay);
  }

  // ── Handle resize ──────────────────────────────────────────────
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      buildDots();
      goTo(Math.min(currentIndex, getMaxIndex()));
    }, 200);
  });

  // ── Init ───────────────────────────────────────────────────────
  buildDots();
  goTo(0);
  startAutoplay();
}

/* ================================================================
   8. RESERVATION FORM HANDLER
   Basic client-side validation and success state.
   Replace with your backend/API endpoint if needed.
   ================================================================ */
function initReservationForm() {
  const form = $('#reservationForm');
  const successMsg = $('#formSuccess');
  if (!form) return;

  // Set minimum date to today
  const dateInput = $('#guestDate');
  if (dateInput) {
    const today = new Date().toISOString().split('T')[0];
    dateInput.setAttribute('min', today);
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    // ── Gather form data ────────────────────────────────────────
    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());

    // ── Basic validation ────────────────────────────────────────
    const errors = [];

    if (!data.name || data.name.trim().length < 2) {
      errors.push('Please enter your full name.');
    }

    if (!data.phone || !/^\+?[\d\s\-()]{8,15}$/.test(data.phone)) {
      errors.push('Please enter a valid phone number.');
    }

    if (!data.date) {
      errors.push('Please select a date.');
    }

    if (!data.time) {
      errors.push('Please select a time.');
    }

    if (!data.guests) {
      errors.push('Please select the number of guests.');
    }

    if (errors.length) {
      // Show first error (you can replace with a more detailed UI)
      alert(errors[0]);
      return;
    }

    // ── Simulate form submission ─────────────────────────────────
    // ===== BACKEND: Replace this block with your actual API call =====
    // Example with fetch:
    // fetch('/api/reservations', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify(data)
    // }).then(...).catch(...);

    const submitBtn = form.querySelector('.form-submit');
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span>Confirming...</span>';

    // Simulated delay (replace with real fetch)
    setTimeout(() => {
      form.reset();
      submitBtn.disabled = false;
      submitBtn.innerHTML = `
        <span>Confirm Reservation</span>
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      `;

      // Show success message
      if (successMsg) {
        successMsg.hidden = false;
        successMsg.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

        // Hide success after 6 seconds
        setTimeout(() => {
          successMsg.hidden = true;
        }, 6000);
      }
    }, 1200);
  });

  // ── Real-time field validation on blur ───────────────────────
  const inputs = $$('input, select', form);
  inputs.forEach(input => {
    input.addEventListener('blur', () => {
      if (input.required && !input.value) {
        input.style.borderColor = 'rgba(231, 76, 60, 0.6)';
      } else {
        input.style.borderColor = '';
      }
    });

    input.addEventListener('input', () => {
      input.style.borderColor = '';
    });
  });
}

/* ================================================================
   9. SCROLL-TO-TOP BUTTON
   ================================================================ */
function initScrollTop() {
  const btn = $('#scrollTop');
  if (!btn) return;

  // ===== SCROLL THRESHOLD: Change 400 to adjust when button appears =====
  const THRESHOLD = 400;
  let ticking = false;

  function updateVisibility() {
    if (window.scrollY > THRESHOLD) {
      btn.hidden = false;
    } else {
      btn.hidden = true;
    }
    ticking = false;
  }

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(updateVisibility);
      ticking = true;
    }
  }, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* ================================================================
   10. SMOOTH SCROLL FOR ANCHOR LINKS
   Handles all internal # links with offset for fixed navbar.
   ================================================================ */
function initSmoothScroll() {
  // ===== NAV OFFSET: Change 80 to match navbar height =====
  const NAV_OFFSET = 80;

  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;

    const href = link.getAttribute('href');
    if (!href || href === '#') return;

    const target = $(href);
    if (!target) return;

    e.preventDefault();

    const targetTop = target.getBoundingClientRect().top + window.scrollY - NAV_OFFSET;

    window.scrollTo({
      top: targetTop,
      behavior: 'smooth'
    });
  });
}

/* ================================================================
   11. HOVER TILT EFFECT FOR DISH CARDS (Subtle 3D)
   Lightweight — only activates on desktop
   ================================================================ */
function initCardTilt() {
  // Only on non-touch devices
  if (window.matchMedia('(hover: none)').matches) return;

  const cards = $$('.dish-card, .cuisine-card');

  cards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;

      // ===== TILT INTENSITY: Change 6 to adjust tilt angle =====
      const intensity = 6;
      card.style.transform = `perspective(600px) rotateY(${x * intensity}deg) rotateX(${-y * intensity}deg) translateY(-6px)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
}

/* ================================================================
   12. FEATURE CARD ICON ANIMATION
   Adds a subtle bounce to feature icons on hover
   ================================================================ */
function initFeatureIcons() {
  const featureCards = $$('.feature-card');

  featureCards.forEach(card => {
    const icon = $('.feature-icon', card);
    if (!icon) return;

    card.addEventListener('mouseenter', () => {
      icon.style.animation = 'iconBounce 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)';
    });

    card.addEventListener('mouseleave', () => {
      // Reset after animation
      setTimeout(() => { icon.style.animation = ''; }, 500);
    });
  });

  // Inject the bounce keyframe if not already present
  if (!$('#dynamicStyles')) {
    const style = document.createElement('style');
    style.id = 'dynamicStyles';
    style.textContent = `
      @keyframes iconBounce {
        0%   { transform: scale(1); }
        40%  { transform: scale(1.25) rotate(-8deg); }
        70%  { transform: scale(0.95) rotate(4deg); }
        100% { transform: scale(1.08) rotate(0deg); }
      }
    `;
    document.head.appendChild(style);
  }
}

/* ================================================================
   13. NAVIGATION SCROLL-SPY (highlight active section)
   Included in initNavbar above, but extended here for precision.
   ================================================================ */
function initScrollSpy() {
  // Already handled by IntersectionObserver in initNavbar
  // This function exists for clarity in the module structure
}

/* ================================================================
   11. INIT — Run all modules on DOMContentLoaded
   ================================================================ */
document.addEventListener('DOMContentLoaded', () => {
  // Core functionality
  initNavbar();
  initMobileMenu();
  initSmoothScroll();
  initScrollTop();

  // Visual enhancements
  initHeroParticles();
  initScrollReveal();
  initCountUp();

  // Interactive components
  initTestimonialsSlider();
  initReservationForm();

  // Polish
  initCardTilt();
  initFeatureIcons();

  // ── Reduced motion support ─────────────────────────────────────
  // If user prefers reduced motion, disable non-essential animations
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) {
    const style = document.createElement('style');
    style.textContent = `
      *, *::before, *::after {
        animation-duration: 0.01ms !important;
        animation-iteration-count: 1 !important;
        transition-duration: 0.01ms !important;
      }
      .reveal-item {
        opacity: 1 !important;
        transform: none !important;
      }
    `;
    document.head.appendChild(style);

    // Immediately reveal all items
    $$('.reveal-item').forEach(el => el.classList.add('revealed'));
  }

  // ── Log init confirmation (remove in production) ───────────────
  console.log('✅ Spice Darbar website initialized successfully.');
});

/* ================================================================
   PERFORMANCE: Lazy load images when they enter viewport
   Add data-src attribute to img tags for lazy loading.
   Example: <img data-src="images/food.jpg" class="lazy" alt="..." />
   ================================================================ */
function initLazyImages() {
  const lazyImages = $$('img.lazy[data-src]');
  if (!lazyImages.length) return;

  const imageObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const img = entry.target;
          img.src = img.dataset.src;
          img.classList.remove('lazy');
          img.classList.add('loaded');
          imageObserver.unobserve(img);
        }
      });
    },
    {
      rootMargin: '200px 0px' // Load 200px before entering viewport
    }
  );

  lazyImages.forEach(img => imageObserver.observe(img));
}

// Initialize lazy images
document.addEventListener('DOMContentLoaded', initLazyImages);
