/* ==========================================================================
   RT Systems — Main Script
   Handles: preloader, sticky navbar, active links, button ripple,
   animated counters, scroll-to-top, AOS init, contact form validation
   ========================================================================== */

document.addEventListener('DOMContentLoaded', function () {

  /* ---------- Preloader ---------- */
  const preloader = document.getElementById('preloader');
  if (preloader) {
    window.addEventListener('load', () => preloader.classList.add('hidden'));
    // Fallback: never block the page longer than 2.5s
    setTimeout(() => preloader.classList.add('hidden'), 2500);
  }

  /* ---------- AOS (Animate On Scroll) ---------- */
  if (typeof AOS !== 'undefined') {
    AOS.init({
      duration: 800,
      easing: 'ease-out-cubic',
      once: true,
      offset: 80
    });
  }

  /* ---------- Sticky navbar background on scroll ---------- */
  const navbar = document.querySelector('.navbar');
  const handleNavScroll = () => {
    if (window.scrollY > 60) navbar.classList.add('scrolled');
    else navbar.classList.remove('scrolled');
  };
  handleNavScroll();
  window.addEventListener('scroll', handleNavScroll, { passive: true });

  /* Close the mobile menu after tapping a link */
  const navCollapse = document.getElementById('mainNav');
  if (navCollapse) {
    navCollapse.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        const bsCollapse = bootstrap.Collapse.getInstance(navCollapse);
        if (bsCollapse && navCollapse.classList.contains('show')) bsCollapse.hide();
      });
    });
  }

  /* ---------- Button ripple effect ---------- */
  document.querySelectorAll('.btn-main').forEach(btn => {
    btn.addEventListener('click', function (e) {
      const rect = this.getBoundingClientRect();
      const ripple = document.createElement('span');
      const size = Math.max(rect.width, rect.height);
      ripple.className = 'ripple';
      ripple.style.width = ripple.style.height = size + 'px';
      ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
      ripple.style.top = (e.clientY - rect.top - size / 2) + 'px';
      this.appendChild(ripple);
      setTimeout(() => ripple.remove(), 600);
    });
  });

  /* ---------- Animated counters (run once when visible) ---------- */
  const counters = document.querySelectorAll('.counter');
  if (counters.length) {
    const animateCounter = (el) => {
      const target = parseInt(el.dataset.target, 10);
      const duration = 1800;
      const start = performance.now();
      const step = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        // Ease-out for a natural finish
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.floor(eased * target);
        if (progress < 1) requestAnimationFrame(step);
        else el.textContent = target;
      };
      requestAnimationFrame(step);
    };

    const counterObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });

    counters.forEach(c => counterObserver.observe(c));
  }

  /* ---------- Scroll-to-top button ---------- */
  const scrollBtn = document.getElementById('scrollTop');
  if (scrollBtn) {
    const toggleScrollBtn = () => {
      if (window.scrollY > 500) scrollBtn.classList.add('visible');
      else scrollBtn.classList.remove('visible');
    };
    toggleScrollBtn();
    window.addEventListener('scroll', toggleScrollBtn, { passive: true });
    scrollBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  /* ---------- Footer year ---------- */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Contact form validation ---------- */
  const form = document.getElementById('contactForm');
  if (form) {
    const fields = {
      name: {
        el: document.getElementById('fullName'),
        validate: v => v.trim().length >= 3,
        msg: 'Please enter your full name (at least 3 characters).'
      },
      email: {
        el: document.getElementById('email'),
        validate: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()),
        msg: 'Please enter a valid email address.'
      },
      phone: {
        el: document.getElementById('phone'),
        validate: v => /^[+]?[\d\s()-]{7,15}$/.test(v.trim()),
        msg: 'Please enter a valid phone number.'
      },
      subject: {
        el: document.getElementById('subject'),
        validate: v => v.trim().length >= 3,
        msg: 'Please enter a subject.'
      },
      message: {
        el: document.getElementById('message'),
        validate: v => v.trim().length >= 10,
        msg: 'Please enter a message (at least 10 characters).'
      }
    };

    // Show or clear the inline error for a single field
    const setFieldState = (field, valid) => {
      const errorEl = field.el.parentElement.querySelector('.error-msg');
      if (valid) {
        field.el.classList.remove('is-invalid');
        errorEl.classList.remove('show');
      } else {
        field.el.classList.add('is-invalid');
        errorEl.textContent = field.msg;
        errorEl.classList.add('show');
      }
    };

    // Validate live as the user types (after first blur)
    Object.values(fields).forEach(field => {
      field.el.addEventListener('blur', () => setFieldState(field, field.validate(field.el.value)));
      field.el.addEventListener('input', () => {
        if (field.el.classList.contains('is-invalid')) {
          setFieldState(field, field.validate(field.el.value));
        }
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      let allValid = true;

      Object.values(fields).forEach(field => {
        const valid = field.validate(field.el.value);
        setFieldState(field, valid);
        if (!valid) allValid = false;
      });

      const successEl = document.getElementById('formSuccess');
      if (allValid) {
        successEl.classList.add('show');
        form.reset();
        setTimeout(() => successEl.classList.remove('show'), 6000);
      } else {
        successEl.classList.remove('show');
        // Focus the first invalid field for keyboard users
        const firstInvalid = form.querySelector('.is-invalid');
        if (firstInvalid) firstInvalid.focus();
      }
    });
  }
});
