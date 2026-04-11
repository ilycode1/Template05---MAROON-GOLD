(function () {
    'use strict';

    /* ── 1. NAVBAR SCROLL + SPY ──────────────────────────────── */
    const navbar   = document.getElementById('navbar');
    const navLinks = document.querySelectorAll('.nav-menu a');
    const sections = document.querySelectorAll('main section[id]');
    const backToTop = document.getElementById('backToTop');

    function onScroll() {
      navbar.classList.toggle('scrolled', window.scrollY > 50);
      backToTop.classList.toggle('visible', window.scrollY > 300);
      let current = '';
      sections.forEach(sec => {
        if (window.scrollY >= sec.offsetTop - 90) current = sec.id;
      });
      navLinks.forEach(a => {
        a.classList.toggle('active', a.getAttribute('href') === '#' + current);
      });
    }
    window.addEventListener('scroll', onScroll, { passive: true });

    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    /* ── 2. HAMBURGER MENU ───────────────────────────────────── */
    const navToggle = document.getElementById('navToggle');
    const navMenu   = document.getElementById('navMenu');
    navToggle.addEventListener('click', () => {
      navToggle.classList.toggle('open');
      navMenu.classList.toggle('open');
    });
    navLinks.forEach(a => a.addEventListener('click', () => {
      navToggle.classList.remove('open');
      navMenu.classList.remove('open');
    }));

    /* ── 3. SMOOTH SCROLL ────────────────────────────────────── */
    document.querySelectorAll('a[href^="#"]').forEach(a => {
      a.addEventListener('click', e => {
        const target = document.querySelector(a.getAttribute('href'));
        if (!target) return;
        e.preventDefault();
        window.scrollTo({ top: target.offsetTop - 72, behavior: 'smooth' });
      });
    });

    /* ── 4. HERO SLIDER ──────────────────────────────────────── */
    const heroSlides  = document.querySelectorAll('.hero-slide');
    const heroDots    = document.querySelectorAll('#heroDots .dot');
    let currentSlide  = 0;
    let heroInterval;

    function updateHeroSlider() {
      heroSlides.forEach((s, i) => s.classList.toggle('active', i === currentSlide));
      heroDots.forEach((d, i)   => d.classList.toggle('active', i === currentSlide));
    }
    function nextHeroSlide() {
      currentSlide = (currentSlide + 1) % heroSlides.length;
      updateHeroSlider();
    }
    function startHeroInterval() { heroInterval = setInterval(nextHeroSlide, 4000); }

    document.getElementById('heroPrev').addEventListener('click', () => {
      clearInterval(heroInterval);
      currentSlide = (currentSlide - 1 + heroSlides.length) % heroSlides.length;
      updateHeroSlider();
      startHeroInterval();
    });
    document.getElementById('heroNext').addEventListener('click', () => {
      clearInterval(heroInterval);
      nextHeroSlide();
      startHeroInterval();
    });
    heroDots.forEach((dot, i) => dot.addEventListener('click', () => {
      clearInterval(heroInterval);
      currentSlide = i;
      updateHeroSlider();
      startHeroInterval();
    }));
    startHeroInterval();

    /* ── 5. HERO PARALLAX ────────────────────────────────────── */
    const parallaxLayers = document.querySelectorAll('.hero-parallax-layer[data-speed]');
    let rafParallax;
    document.getElementById('hero').addEventListener('mousemove', e => {
      cancelAnimationFrame(rafParallax);
      rafParallax = requestAnimationFrame(() => {
        const dx = e.clientX - window.innerWidth  / 2;
        const dy = e.clientY - window.innerHeight / 2;
        parallaxLayers.forEach(layer => {
          const speed = parseFloat(layer.dataset.speed);
          const mx = Math.max(-30, Math.min(30, dx * speed * 0.01));
          const my = Math.max(-30, Math.min(30, dy * speed * 0.01));
          layer.style.transform = `translate(${mx}px,${my}px)`;
        });
      });
    });

    /* ── 6. 3D CARD TILT ─────────────────────────────────────── */
    document.querySelectorAll('.card-3d').forEach(el => {
      let rafTilt;
      el.addEventListener('mousemove', e => {
        cancelAnimationFrame(rafTilt);
        rafTilt = requestAnimationFrame(() => {
          const rect = el.getBoundingClientRect();
          const xR = ((e.clientY - rect.top)  / rect.height - 0.5) * -16;
          const yR = ((e.clientX - rect.left) / rect.width  - 0.5) *  16;
          el.style.transform = `perspective(1000px) rotateX(${xR}deg) rotateY(${yR}deg) translateY(-6px)`;
        });
      });
      el.addEventListener('mouseleave', () => {
        cancelAnimationFrame(rafTilt);
        el.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) translateY(0)';
      });
    });

    /* ── 7. SCROLL ANIMATIONS + COUNTERS ────────────────────── */
    function easeOut(t) { return 1 - Math.pow(1 - t, 3); }

    function animateCounter(el, target, duration) {
      let start = null;
      function step(ts) {
        if (!start) start = ts;
        const t = Math.min((ts - start) / duration, 1);
        el.textContent = Math.round(easeOut(t) * target).toLocaleString('id-ID');
        if (t < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }

    const animObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('visible');
        animObserver.unobserve(entry.target);
      });
    }, { threshold: 0.15 });

    document.querySelectorAll('.animate, .animate-left, .animate-right').forEach(el => {
      animObserver.observe(el);
    });

    const counterObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        if (!el.dataset.animated) {
          el.dataset.animated = '1';
          animateCounter(el, parseInt(el.dataset.target), 2000);
        }
        counterObserver.unobserve(el);
      });
    }, { threshold: 0.15 });

    document.querySelectorAll('.counter').forEach(el => counterObserver.observe(el));

    /* ── 8. TAB FILTER (KESISWAAN) ───────────────────────────── */
    const tabBtns = document.querySelectorAll('.tab-btn');

    tabBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const targetId = 'tab-' + btn.dataset.tab;
        const activePanel = document.querySelector('.tab-panel.active');
        if (activePanel && activePanel.id === targetId) return;

        tabBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        if (activePanel) {
          Object.assign(activePanel.style, { opacity: '0', transform: 'scale(0.97)', transition: 'opacity 250ms, transform 250ms' });
          setTimeout(() => {
            activePanel.classList.remove('active');
            activePanel.style.cssText = '';
            const newPanel = document.getElementById(targetId);
            if (!newPanel) return;
            newPanel.classList.add('active');
            newPanel.style.cssText = 'opacity:0;transform:scale(0.97);transition:opacity 300ms,transform 300ms';
            requestAnimationFrame(() => requestAnimationFrame(() => {
              newPanel.style.opacity = '1';
              newPanel.style.transform = 'scale(1)';
              setTimeout(() => { newPanel.style.cssText = ''; }, 310);
            }));
          }, 260);
        }
      });
    });

    /* ── 9. TESTIMONIAL CAROUSEL ─────────────────────────────── */
    const track    = document.getElementById('testimonialTrack');
    const tDots    = document.querySelectorAll('#testimonialDots .t-dot');
    const wrapper  = document.getElementById('testimonialWrapper');
    let currentT   = 0;
    let tInterval;

    function updateTestimonial() {
      track.style.transform = `translateX(-${currentT * 100}%)`;
      tDots.forEach((d, i) => d.classList.toggle('active', i === currentT));
    }
    function nextTestimonial() {
      currentT = (currentT + 1) % tDots.length;
      updateTestimonial();
    }
    function startTInterval() { tInterval = setInterval(nextTestimonial, 4000); }

    tDots.forEach((dot, i) => dot.addEventListener('click', () => {
      clearInterval(tInterval);
      currentT = i;
      updateTestimonial();
      startTInterval();
    }));
    wrapper.addEventListener('mouseenter', () => clearInterval(tInterval));
    wrapper.addEventListener('mouseleave', startTInterval);
    startTInterval();

    /* ── 10. GALLERY LIGHTBOX ────────────────────────────────── */
    const galleryItems = document.querySelectorAll('.gallery-item');
    const lightbox     = document.getElementById('lightbox');
    const lbImg        = document.getElementById('lightbox-img');
    const lbCaption    = document.getElementById('lb-caption');
    let currentLb      = 0;

    const galleryData = Array.from(galleryItems).map(item => ({
      src:   item.querySelector('img').src,
      title: item.querySelector('.gallery-overlay span').textContent
    }));

    function showLb(index) {
      currentLb = ((index % galleryData.length) + galleryData.length) % galleryData.length;
      lbImg.src = galleryData[currentLb].src;
      lbCaption.textContent = galleryData[currentLb].title;
    }
    function openLightbox(i) {
      showLb(i);
      lightbox.classList.add('open');
      document.body.style.overflow = 'hidden';
    }
    function closeLightbox() {
      lightbox.classList.remove('open');
      document.body.style.overflow = '';
    }

    galleryItems.forEach((item, i) => item.addEventListener('click', () => openLightbox(i)));
    document.getElementById('lbClose').addEventListener('click', closeLightbox);
    document.getElementById('lbPrev').addEventListener('click', () => showLb(currentLb - 1));
    document.getElementById('lbNext').addEventListener('click', () => showLb(currentLb + 1));
    lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });
    document.addEventListener('keydown', e => {
      if (!lightbox.classList.contains('open')) return;
      if (e.key === 'Escape')     closeLightbox();
      if (e.key === 'ArrowLeft')  showLb(currentLb - 1);
      if (e.key === 'ArrowRight') showLb(currentLb + 1);
    });

  }());