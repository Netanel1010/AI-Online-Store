/* ============================================
   NEXUSPC — main.js
   Minimal JavaScript for interactions
   ============================================ */
'use strict';

/* ---- Utility: Show Toast Notification ---- */
function showToast(message, duration = 3000) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove('show'), duration);
}

/* ---- 1. Header: scroll-glass & active nav link ---- */
(function initHeader() {
  const header = document.getElementById('header');
  const navLinks = document.querySelectorAll('.nav__link');
  const sections = document.querySelectorAll('section[id]');

  function onScroll() {
    // Add glass effect when scrolled
    if (window.scrollY > 20) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }

    // Active link highlighting via IntersectionObserver fallback
    const scrollY = window.scrollY + window.innerHeight / 3;
    sections.forEach(section => {
      if (section.offsetTop <= scrollY && section.offsetTop + section.offsetHeight > scrollY) {
        const id = section.getAttribute('id');
        navLinks.forEach(link => {
          link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
        });
      }
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // run once on load
})();

/* ---- 2. Mobile Hamburger Menu ---- */
(function initHamburger() {
  const hamburger = document.getElementById('hamburger');
  const menu = document.getElementById('navMenu');

  if (!hamburger || !menu) return;

  function closeMenu() {
    hamburger.classList.remove('open');
    menu.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  hamburger.addEventListener('click', () => {
    const isOpen = menu.classList.toggle('open');
    hamburger.classList.toggle('open', isOpen);
    hamburger.setAttribute('aria-expanded', String(isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  // Close on nav link click
  menu.querySelectorAll('.nav__link').forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  // Close on outside click
  document.addEventListener('click', (e) => {
    if (!hamburger.contains(e.target) && !menu.contains(e.target)) {
      closeMenu();
    }
  });

  // Close on Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMenu();
  });
})();

/* ---- 3. Hero Particles ---- */
(function initParticles() {
  const container = document.getElementById('particles');
  if (!container) return;

  const COUNT = 25;

  function createParticle() {
    const p = document.createElement('span');
    p.className = 'particle';
    const x = Math.random() * 100;
    const duration = 6 + Math.random() * 10;
    const delay = Math.random() * duration;
    const size = 1 + Math.random() * 3;
    const colors = ['#00f5ff', '#7c3aed', '#00c896'];
    const color = colors[Math.floor(Math.random() * colors.length)];

    p.style.cssText = `
      left: ${x}%;
      bottom: -10px;
      width: ${size}px;
      height: ${size}px;
      background: ${color};
      animation-duration: ${duration}s;
      animation-delay: -${delay}s;
    `;
    container.appendChild(p);
  }

  // Reduce particles on mobile/reduced-motion
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const count = prefersReduced ? 0 : (window.innerWidth < 768 ? 10 : COUNT);

  for (let i = 0; i < count; i++) createParticle();
})();

/* ---- 4. Scroll Reveal Animation ---- */
(function initScrollReveal() {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) return;

  const targets = document.querySelectorAll(
    '.category-card, .product-card, .feature-card, .contact-channel, .contact__info > *, .contact__form'
  );

  const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  };

  // Set initial state
  targets.forEach((el, i) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(24px)';
    el.style.transition = `opacity 0.5s ease ${(i % 6) * 0.07}s, transform 0.5s ease ${(i % 6) * 0.07}s`;
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  targets.forEach(el => observer.observe(el));
})();

/* ---- 5. Product Cards: Wishlist Toggle ---- */
(function initWishlist() {
  document.querySelectorAll('.wishlist-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      btn.classList.toggle('active');
      const added = btn.classList.contains('active');
      showToast(added ? '❤️ Added to Wishlist' : '🤍 Removed from Wishlist');
    });
  });
})();

/* ---- 6. Buy Now Buttons ---- */
(function initBuyButtons() {
  document.querySelectorAll('.btn--buy').forEach(btn => {
    btn.addEventListener('click', () => {
      const card = btn.closest('.product-card');
      const name = card ? card.querySelector('.product-card__name')?.textContent : 'Item';
      showToast(`🛒 "${name}" added to cart!`);

      // Update cart badge
      const badge = document.querySelector('.cart-badge');
      if (badge) {
        const count = parseInt(badge.textContent, 10) + 1;
        badge.textContent = count;
        badge.style.transform = 'scale(1.5)';
        setTimeout(() => badge.style.transform = '', 300);
      }
    });
  });
})();

/* ---- 7. Deal Tabs (visual filter — no JS data needed) ---- */
(function initTabs() {
  const tabs = document.querySelectorAll('.tab-btn');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      // In a real implementation this would filter product cards
      // For now it's a UI-only interaction
    });
  });
})();

/* ---- 8. Contact Form ---- */
(function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const name    = form.querySelector('#name').value.trim();
    const email   = form.querySelector('#email').value.trim();
    const message = form.querySelector('#message').value.trim();

    if (!name || !email || !message) {
      showToast('⚠️ Please fill in all required fields.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      showToast('⚠️ Please enter a valid email address.');
      return;
    }

    const submitBtn = form.querySelector('#submit-contact');
    submitBtn.textContent = 'Sending…';
    submitBtn.disabled = true;

    // Simulate network request
    setTimeout(() => {
      showToast('✅ Message sent! We\'ll reply within 2 hours.');
      form.reset();
      submitBtn.textContent = 'Send Message';
      submitBtn.disabled = false;
    }, 1500);
  });
})();

/* ---- 9. Newsletter Form ---- */
(function initNewsletter() {
  const form = document.getElementById('newsletterForm');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = form.querySelector('#newsletter-email').value.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!email || !emailRegex.test(email)) {
      showToast('⚠️ Please enter a valid email.');
      return;
    }

    showToast('🎉 You\'re subscribed! Exclusive deals incoming.');
    form.reset();
  });
})();

/* ---- 10. "View All Deals" placeholder ---- */
(function initViewAll() {
  const btn = document.getElementById('view-all-deals');
  if (btn) {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      showToast('🚧 Full catalog coming soon!');
    });
  }
})();

/* ---- 11. Smooth Anchor Scrolling (fallback for older browsers) ---- */
(function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
})();
