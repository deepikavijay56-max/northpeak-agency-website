/* ==========================================================================
   NorthPeak Digital — Main JavaScript
   Version: 1.0.0
   Description: Handles navigation, scroll-reveal, animated counters,
                smooth scrolling, and contact form validation.
   ========================================================================== */

'use strict';

/* ---------- DOM References ---------- */
const navbar      = document.getElementById('navbar');
const navToggle   = document.getElementById('navToggle');
const navLinks    = document.getElementById('navLinks');
const contactForm = document.getElementById('contactForm');
const formSuccess = document.getElementById('formSuccess');

/* ---------- 1. Navbar Scroll Effect ---------- */
/**
 * Adds a `scrolled` class to the navbar once the user scrolls past
 * a threshold, enabling a frosted-glass background.
 */
function handleNavbarScroll() {
  const SCROLL_THRESHOLD = 50;

  if (window.scrollY > SCROLL_THRESHOLD) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
}

window.addEventListener('scroll', handleNavbarScroll, { passive: true });

/* ---------- 2. Mobile Menu Toggle ---------- */
navToggle.addEventListener('click', () => {
  const isOpen = navToggle.classList.toggle('open');
  navLinks.classList.toggle('open');
  navToggle.setAttribute('aria-expanded', isOpen);

  // Prevent body scroll when menu is open
  document.body.style.overflow = isOpen ? 'hidden' : '';
});

// Close mobile menu when a link is clicked
navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    navToggle.classList.remove('open');
    navLinks.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  });
});

/* ---------- 3. Active Nav Link Highlighting ---------- */
/**
 * Uses IntersectionObserver to highlight the nav link corresponding
 * to the section currently in view.
 */
const sections = document.querySelectorAll('section[id]');
const navAnchors = navLinks.querySelectorAll('a[href^="#"]:not(.nav-cta)');

const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navAnchors.forEach(a => {
          a.classList.toggle('active', a.getAttribute('href') === `#${id}`);
        });
      }
    });
  },
  { rootMargin: '-40% 0px -55% 0px', threshold: 0 }
);

sections.forEach(section => sectionObserver.observe(section));

/* ---------- 4. Scroll-Reveal Animation ---------- */
/**
 * Observes elements with the `.reveal` class and adds `.revealed`
 * when they enter the viewport.
 */
const revealElements = document.querySelectorAll('.reveal');

const revealObserver = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        observer.unobserve(entry.target); // Fire once
      }
    });
  },
  { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
);

revealElements.forEach(el => revealObserver.observe(el));

/* ---------- 5. Animated Stat Counters ---------- */
/**
 * Counts from 0 to `data-target` using eased animation frames.
 * Each counter fires only once when scrolled into view.
 */
const counters = document.querySelectorAll('.counter');
const COUNTER_DURATION = 2000; // ms

function animateCounter(el) {
  const target = parseInt(el.dataset.target, 10);
  const start  = performance.now();

  function step(now) {
    const elapsed  = now - start;
    const progress = Math.min(elapsed / COUNTER_DURATION, 1);

    // Ease-out cubic
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(eased * target);

    if (progress < 1) {
      requestAnimationFrame(step);
    } else {
      el.textContent = target;
    }
  }

  requestAnimationFrame(step);
}

const counterObserver = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.5 }
);

counters.forEach(counter => counterObserver.observe(counter));

/* ---------- 6. Contact Form Validation ---------- */
/**
 * Validates required fields and email format on submit.
 * Shows inline errors and a success toast on valid submission.
 */
const validators = {
  name: {
    field:   document.getElementById('contactName'),
    error:   document.getElementById('nameError'),
    validate(value) { return value.trim().length > 0; }
  },
  email: {
    field:   document.getElementById('contactEmail'),
    error:   document.getElementById('emailError'),
    validate(value) {
      // RFC-compliant-ish email check
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
    }
  },
  message: {
    field:   document.getElementById('contactMessage'),
    error:   document.getElementById('messageError'),
    validate(value) { return value.trim().length > 0; }
  }
};

/**
 * Sets or clears the error state on a form field.
 */
function setFieldError(fieldObj, hasError) {
  fieldObj.field.classList.toggle('error', hasError);
  fieldObj.error.classList.toggle('visible', hasError);

  if (hasError) {
    fieldObj.field.setAttribute('aria-invalid', 'true');
  } else {
    fieldObj.field.removeAttribute('aria-invalid');
  }
}

// Real-time validation — clear errors as user types
Object.values(validators).forEach(v => {
  v.field.addEventListener('input', () => {
    if (v.validate(v.field.value)) {
      setFieldError(v, false);
    }
  });
});

contactForm.addEventListener('submit', (e) => {
  e.preventDefault();

  let isValid = true;

  // Validate each field
  Object.values(validators).forEach(v => {
    const valid = v.validate(v.field.value);
    setFieldError(v, !valid);
    if (!valid) isValid = false;
  });

  if (!isValid) {
    // Focus the first errored field
    const firstError = contactForm.querySelector('.form-input.error');
    if (firstError) firstError.focus();
    return;
  }

  // Simulate successful submission
  formSuccess.classList.add('visible');
  contactForm.reset();

  // Hide success message after 6 seconds
  setTimeout(() => {
    formSuccess.classList.remove('visible');
  }, 6000);
});

/* ---------- 7. Smooth Scroll Polyfill (for anchor links) ---------- */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', (e) => {
    const href = anchor.getAttribute('href');
    if (href === '#') return;

    const target = document.querySelector(href);
    if (!target) return;

    e.preventDefault();

    const navHeight = navbar.offsetHeight;
    const targetTop = target.getBoundingClientRect().top + window.scrollY - navHeight;

    window.scrollTo({
      top: targetTop,
      behavior: 'smooth'
    });
  });
});

/* ---------- 8. Performance: Passive Scroll Listeners ---------- */
// Already handled by passing { passive: true } in scroll listener above.

/* ---------- 9. Year in Footer (future-proof) ---------- */
// The copyright year is hardcoded in HTML for SEO; this keeps it current.
const copyrightEl = document.querySelector('.footer-copyright');
if (copyrightEl) {
  const year = new Date().getFullYear();
  copyrightEl.innerHTML = copyrightEl.innerHTML.replace(/\d{4}/, year);
}
