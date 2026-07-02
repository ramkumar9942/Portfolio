/* ============================================================
   PREMIUM PORTFOLIO — COMPLETE JS ENGINE
   ============================================================ */
'use strict';

/* ---- PAGE DETECTION ---- */
function getPage() {
  const p = window.location.pathname.split('/').pop() || 'index.html';
  if (p === 'about.html')    return 'about';
  if (p === 'services.html') return 'services';
  if (p === 'projects.html') return 'projects';
  if (p === 'contact.html')  return 'contact';
  return 'home';
}

/* ---- NAV ACTIVE LINK ---- */
function initNav() {
  const page = getPage();
  document.querySelectorAll('[data-page-link]').forEach(a => {
    const href = a.getAttribute('href');
    const match = page === 'home' ? href === 'index.html' : href === page + '.html';
    a.classList.toggle('active', match);
  });

  // Sticky header
  const header = document.getElementById('siteHeader');
  if (header) {
    const onScroll = () => header.classList.toggle('stuck', window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // Mobile toggle
  const toggle = document.getElementById('navToggle');
  const links  = document.getElementById('navLinks');
  if (toggle && links) {
    toggle.addEventListener('click', () => {
      const open = links.classList.toggle('open');
      toggle.textContent = open ? '✕' : '☰';
    });
    // Close on link click
    links.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => { links.classList.remove('open'); toggle.textContent = '☰'; });
    });
  }
}

/* ---- YEAR ---- */
function initYear() {
  document.querySelectorAll('[data-year]').forEach(el => {
    el.textContent = new Date().getFullYear();
  });
}

/* ---- SCROLL PROGRESS ---- */
function initScrollProgress() {
  const bar = document.getElementById('scroll-bar');
  if (!bar) return;
  window.addEventListener('scroll', () => {
    const pct = (window.scrollY / (document.body.scrollHeight - window.innerHeight)) * 100;
    bar.style.width = Math.min(pct, 100) + '%';
  }, { passive: true });
}

/* ---- BACK TO TOP ---- */
function initBTT() {
  const btn = document.getElementById('btt');
  if (!btn) return;
  window.addEventListener('scroll', () => btn.classList.toggle('show', window.scrollY > 400), { passive: true });
  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

/* ---- THEME TOGGLE ---- */
function initTheme() {
  const btn = document.getElementById('themeBtn');
  if (!btn) return;
  const saved = localStorage.getItem('rr_theme');
  if (saved === 'light') { document.body.classList.add('lm'); btn.textContent = '☀️'; }
  btn.addEventListener('click', () => {
    const isLight = document.body.classList.toggle('lm');
    btn.textContent = isLight ? '☀️' : '🌙';
    localStorage.setItem('rr_theme', isLight ? 'light' : 'dark');
  });
}

/* ---- CUSTOM CURSOR ---- */
function initCursor() {
  const dot  = document.getElementById('cursor-dot');
  const ring = document.getElementById('cursor-ring');
  if (!dot || !ring) return;

  let mx = -100, my = -100, rx = -100, ry = -100;

  window.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; }, { passive: true });

  // Smooth ring follow
  function animRing() {
    rx += (mx - rx) * 0.18;
    ry += (my - ry) * 0.18;
    dot.style.left  = mx + 'px';
    dot.style.top   = my + 'px';
    ring.style.left = rx + 'px';
    ring.style.top  = ry + 'px';
    requestAnimationFrame(animRing);
  }
  animRing();

  // Expand on interactive elements
  const hoverEls = 'a, button, .g-card, .proj-card, .sk-pill, .cert-card, .hl-item, .tl-item';
  document.querySelectorAll(hoverEls).forEach(el => {
    el.addEventListener('mouseenter', () => ring.classList.add('expand'));
    el.addEventListener('mouseleave', () => ring.classList.remove('expand'));
  });

  // Hide on mobile
  window.addEventListener('touchstart', () => {
    dot.style.display = 'none'; ring.style.display = 'none';
  }, { once: true });
}

/* ---- PARTICLE CANVAS ---- */
function initParticles() {
  const canvas = document.getElementById('particle-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let W, H, particles = [];
  const COUNT = window.innerWidth < 768 ? 55 : 110;

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });

  class Particle {
    constructor() { this.reset(true); }
    reset(init) {
      this.x  = Math.random() * W;
      this.y  = init ? Math.random() * H : H + 10;
      this.vx = (Math.random() - 0.5) * 0.4;
      this.vy = -(Math.random() * 0.5 + 0.15);
      this.r  = Math.random() * 1.6 + 0.4;
      this.alpha = Math.random() * 0.5 + 0.1;
      this.color = Math.random() > 0.5 ? '124,58,237' : '6,182,212';
    }
    update() {
      this.x += this.vx; this.y += this.vy;
      if (this.y < -10) this.reset(false);
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${this.color},${this.alpha})`;
      ctx.fill();
    }
  }

  for (let i = 0; i < COUNT; i++) particles.push(new Particle());

  // Draw connecting lines
  function drawLines() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 120) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(124,58,237,${0.06 * (1 - dist / 120)})`;
          ctx.lineWidth = 0.6;
          ctx.stroke();
        }
      }
    }
  }

  function loop() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => { p.update(); p.draw(); });
    drawLines();
    requestAnimationFrame(loop);
  }
  loop();
}

/* ---- TYPED TEXT ---- */
function initTyped() {
  const el = document.getElementById('typedText');
  if (!el) return;
  const phrases = [
    'Founder of CraveUp',
    'Digital Studio Owner',
    'Web Development Expert',
    'AI Automation Builder',
    'Brand Growth Strategist',
  ];
  let pi = 0, ci = 0, deleting = false;
  const speed = { type: 70, delete: 40, pause: 2000, pauseShort: 400 };

  function tick() {
    const phrase = phrases[pi];
    if (!deleting) {
      el.textContent = phrase.slice(0, ci + 1);
      ci++;
      if (ci === phrase.length) {
        deleting = true;
        setTimeout(tick, speed.pause);
        return;
      }
    } else {
      el.textContent = phrase.slice(0, ci - 1);
      ci--;
      if (ci === 0) {
        deleting = false;
        pi = (pi + 1) % phrases.length;
        setTimeout(tick, speed.pauseShort);
        return;
      }
    }
    setTimeout(tick, deleting ? speed.delete : speed.type);
  }
  tick();
}

/* ---- SCROLL REVEAL ---- */
function initReveal() {
  const els = document.querySelectorAll('.sr, .sr-l, .sr-r');
  if (!els.length) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); }
    });
  }, { threshold: 0.12 });
  els.forEach(el => io.observe(el));
}

/* ---- SKILL BARS ---- */
function initSkillBars() {
  const fills = document.querySelectorAll('.skill-fill');
  if (!fills.length) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        const pct = e.target.getAttribute('data-pct') || '0';
        e.target.style.width = pct + '%';
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.3 });
  fills.forEach(f => io.observe(f));
}

/* ---- 3D TILT CARD ---- */
function initTilt() {
  const card = document.getElementById('profileCard');
  if (!card) return;
  card.addEventListener('mousemove', e => {
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width  - 0.5;
    const y = (e.clientY - rect.top)  / rect.height - 0.5;
    card.style.transform = `perspective(1000px) rotateY(${x * 14}deg) rotateX(${-y * 14}deg) scale3d(1.03,1.03,1.03)`;
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform = 'perspective(1000px) rotateY(0deg) rotateX(0deg) scale3d(1,1,1)';
  });
}

/* ---- CONTACT FORM ---- */
function initForm() {
  const form = document.getElementById('contactForm');
  const msg  = document.getElementById('formMsg');
  if (!form || !msg) return;

  form.addEventListener('submit', e => {
    e.preventDefault();
    const name    = (form.name.value || '').trim().replace(/<[^>]*>/g, '');
    const email   = (form.email.value || '').trim().replace(/<[^>]*>/g, '');
    const message = (form.message.value || '').trim().replace(/<[^>]*>/g, '');

    if (!name || !email || !message) {
      msg.textContent = '⚠️ Please fill in all required fields.';
      msg.className   = 'form-msg err';
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      msg.textContent = '⚠️ Please enter a valid email address.';
      msg.className   = 'form-msg err';
      return;
    }

    // Simulate send (no backend)
    const btn = form.querySelector('[type="submit"]');
    btn.textContent = 'Sending…';
    btn.disabled = true;
    setTimeout(() => {
      msg.textContent = `✅ Thanks ${name}! Your message has been received. I'll reply within 24 hours.`;
      msg.className   = 'form-msg ok';
      form.reset();
      btn.textContent = 'Send Message 🚀';
      btn.disabled = false;
    }, 1200);
  });
}

/* ---- GRADIENT TEXT (gtext) on hero ---- */
function initGradientText() {
  // Already handled via CSS animation — just ensure elements exist
}

/* ---- INIT ALL ---- */
document.addEventListener('DOMContentLoaded', () => {
  initYear();
  initNav();
  initScrollProgress();
  initBTT();
  initTheme();
  initCursor();
  initParticles();
  initTyped();
  initReveal();
  initSkillBars();
  initTilt();
  initForm();
});
