(() => {
  // Helper: add active link highlighting
  function setActiveNav() {
    const path = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    document.querySelectorAll('.nav-list a').forEach(a => {
      try {
        const hrefPath = (new URL(a.getAttribute('href'), location.href).pathname.split('/').pop() || 'index.html').toLowerCase();
        a.classList.toggle('active', hrefPath === path);
      } catch (e) {
        // fallback simple compare
        a.classList.toggle('active', (a.getAttribute('href') || '').toLowerCase() === path);
      }
    });
  }

  // Sticky and hamburger
  function setupNav() {
    const nav = document.querySelector('.nav');
    const hamburger = document.getElementById('hamburger');
    if (hamburger && nav) {
      hamburger.addEventListener('click', (e) => {
        e.stopPropagation();
        nav.classList.toggle('open');
        hamburger.classList.toggle('active');
      });
      // close menu on nav link click
      document.querySelectorAll('.nav-list a').forEach(link => {
        link.addEventListener('click', () => {
          nav.classList.remove('open');
          hamburger.classList.remove('active');
        });
      });
      // close menu on outside click
      document.addEventListener('click', (e) => {
        if (!nav.contains(e.target)) {
          nav.classList.remove('open');
          hamburger.classList.remove('active');
        }
      });
    }
    setActiveNav();
    // update year
    const y = new Date().getFullYear(); document.querySelectorAll('#year').forEach(el => el.textContent = y);
  }

  // Cursor follower + smokey trail
  function cursorFollower() {
    const f = document.getElementById('cursor-follower');
    if (!f) return;
    const smokeCount = 8;
    const smokes = [];
    for (let i = 0; i < smokeCount; i++) {
      const d = document.createElement('div');
      d.className = 'smoke ' + (i>5? 'tiny' : i>2? 'small':'' );
      document.body.appendChild(d);
      smokes.push(d);
    }

    const pos = {x: window.innerWidth/2, y: window.innerHeight/2};
    const last = Array(smokeCount).fill({x:pos.x,y:pos.y});

    document.addEventListener('mousemove', (e) => {
      pos.x = e.clientX; pos.y = e.clientY;
      f.style.left = pos.x + 'px';
      f.style.top = pos.y + 'px';
    });

    function animate() {
      let lx = pos.x, ly = pos.y;
      for (let i = 0; i < smokes.length; i++) {
        const t = smokes[i];
        const prev = last[i] || {x:lx,y:ly};
        // lerp towards previous
        const nx = prev.x + (lx - prev.x) * (0.18 + i*0.02);
        const ny = prev.y + (ly - prev.y) * (0.18 + i*0.02);
        last[i] = {x:nx,y:ny};
        t.style.transform = `translate(${nx}px, ${ny}px)`;
        t.style.opacity = `${Math.max(0, 0.9 - i*0.12)}`;
        // create subtle scaling
        t.style.width = (32 - i*2) + 'px';
        t.style.height = (32 - i*2) + 'px';
      }
      requestAnimationFrame(animate);
    }
    animate();

    // enlarge cursor when over interactive elements
    document.querySelectorAll('a,button,input,textarea,.btn').forEach(el => {
      el.addEventListener('mouseenter', () => f.classList.add('hover'));
      el.addEventListener('mouseleave', () => f.classList.remove('hover'));
    });
  }

  // Magnetic hover effect
  function magnetic() {
    document.querySelectorAll('.nav-list a, .btn').forEach(el => {
      el.addEventListener('mousemove', (e) => {
        const rect = el.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width/2;
        const y = e.clientY - rect.top - rect.height/2;
        el.style.transform = `translate(${x*0.06}px, ${y*0.06}px) scale(1.02)`;
      });
      el.addEventListener('mouseleave', () => el.style.transform = 'translate(0,0)');
    });
  }

  // 3D card hover
  function card3D() {
    document.querySelectorAll('.card, .project-card').forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        const rx = (py - 0.5) * 10;
        const ry = (px - 0.5) * -10;
        card.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg) translateZ(10px)`;
      });
      card.addEventListener('mouseleave', () => card.style.transform = '');
    });
  }

  // Add flip cards to home page if not present
  function ensureHomeFlipCards() {
    try {
      if (location.pathname.split('/').pop() === '' || location.pathname.split('/').pop() === 'index.html') {
        // create a small testimonials flip-section under verification if not existing
        if (!document.querySelector('.home-flips')) {
          const sec = document.createElement('section');
          sec.className = 'testimonials-grid container home-flips';
          sec.innerHTML = `
            <h2>What Clients Say</h2>
            <div class="flip-card">
              <div class="flip-inner">
                <div class="flip-front liquid">
                  <img src="assets/images/client1.jpg" alt="client" style="width:72px;height:72px;border-radius:12px;margin-bottom:10px;object-fit:cover">
                  <h3>Client A</h3>
                </div>
                <div class="flip-back liquid">
                  <p>"Bob transformed our brand voice and doubled engagement in 3 months."</p>
                </div>
              </div>
            </div>
            <div class="flip-card">
              <div class="flip-inner">
                <div class="flip-front liquid">
                  <img src="assets/images/client2.jpg" alt="client" style="width:72px;height:72px;border-radius:12px;margin-bottom:10px;object-fit:cover">
                  <h3>Client B</h3>
                </div>
                <div class="flip-back liquid">
                  <p>"The verification service boosted our conversions and trust."</p>
                </div>
              </div>
            </div>
          `;
          const ref = document.querySelector('.verification');
          if (ref && ref.parentNode) ref.parentNode.insertBefore(sec, ref.nextSibling);
        }
      }
    } catch (e) { console.warn(e); }
  }

  // Scroll-triggered reveal using IntersectionObserver
  function scrollReveal() {
    const items = document.querySelectorAll('[data-reveal]');
    if (!items.length) return;
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        const el = entry.target;
        if (entry.isIntersecting) {
          el.classList.add('in-view');
          // optional GSAP polish
          if (window.gsap) {
            gsap.to(el, { x: 0, opacity: 1, duration: 0.7, ease: 'power3.out' });
          }
        } else {
          el.classList.remove('in-view');
          if (window.gsap) {
            const dir = el.getAttribute('data-reveal') === 'right' ? 60 : -60;
            gsap.to(el, { x: dir, opacity: 0, duration: 0.5, ease: 'power2.in' });
          }
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -10% 0px' });
    items.forEach(i => {
      // initialize position consistent with attribute
      if (!window.gsap) {
        // CSS already sets initial state
      } else {
        const dir = i.getAttribute('data-reveal') === 'right' ? 60 : -60;
        gsap.set(i, { x: dir, opacity: 0 });
      }
      obs.observe(i);
    });
  }

  // Simple entrance animations using GSAP when available
  function entrance() {
    if (window.gsap) {
      gsap.from('.hero-text h1', {y:30,opacity:0,duration:0.8});
      gsap.from('.hero-text .subtitle', {y:18,opacity:0,duration:0.6,delay:0.2});
      gsap.from('.card', {y:16,opacity:0,stagger:0.08,duration:0.6,delay:0.2});
    }
  }

  // Contact form basic validation & fake send
  function contactForm() {
    const form = document.getElementById('contact-form');
    if (!form) return;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const fdbk = document.getElementById('form-feedback');
      const name = form.name.value.trim();
      const email = form.email.value.trim();
      const msg = form.message.value.trim();
      if (!name || !email || !msg) { fdbk.textContent = 'Please fill all fields.'; return; }
      // simulate send
      fdbk.textContent = 'Sending...';
      setTimeout(() => { fdbk.textContent = 'Thanks! Your message was sent.'; form.reset(); }, 900);
    });
  }

  // Initialize
  document.addEventListener('DOMContentLoaded', () => {
    setupNav();
    cursorFollower();
    magnetic();
    card3D();
    entrance();
    contactForm();
    ensureHomeFlipCards();
    scrollReveal();
    // ensure nav-item underline scales for active only
    document.querySelectorAll('.nav-list a').forEach(a => {
      a.addEventListener('mouseenter', () => a.classList.add('hovering'));
      a.addEventListener('mouseleave', () => a.classList.remove('hovering'));
    });
  });

})();
