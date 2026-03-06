/* ==============================================
   VANTIQUE — Script: Anti-Gravity + Interactions
   ============================================== */

document.addEventListener('DOMContentLoaded', () => {

    /* ---------- NAVBAR SCROLL EFFECT ---------- */
    const navbar = document.getElementById('navbar');
    window.addEventListener('scroll', () => {
        navbar.classList.toggle('scrolled', window.scrollY > 60);
    });

    /* ---------- MOBILE NAV TOGGLE ---------- */
    const navToggle = document.getElementById('nav-toggle');
    const navLinks = document.getElementById('nav-links');
    navToggle.addEventListener('click', () => {
        navLinks.classList.toggle('open');
    });
    navLinks.querySelectorAll('a').forEach(a => {
        a.addEventListener('click', () => navLinks.classList.remove('open'));
    });

    /* ---------- SCROLL REVEAL ---------- */
    const revealEls = document.querySelectorAll('.reveal');
    const revealObs = new IntersectionObserver((entries) => {
        entries.forEach(e => {
            if (e.isIntersecting) {
                e.target.classList.add('visible');
                revealObs.unobserve(e.target);
            }
        });
    }, { threshold: 0.15 });
    revealEls.forEach(el => revealObs.observe(el));

    /* ---------- COUNTER ANIMATION ---------- */
    const stats = document.querySelectorAll('.stat-number');
    const countObs = new IntersectionObserver((entries) => {
        entries.forEach(e => {
            if (e.isIntersecting) {
                animateCounter(e.target);
                countObs.unobserve(e.target);
            }
        });
    }, { threshold: 0.5 });
    stats.forEach(s => countObs.observe(s));

    function animateCounter(el) {
        const target = +el.dataset.target;
        const duration = 1800;
        const start = performance.now();
        function tick(now) {
            const p = Math.min((now - start) / duration, 1);
            el.textContent = Math.floor(p * target);
            if (p < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
    }

    /* ---------- FLOATING GOLD PARTICLES ---------- */
    const canvas = document.getElementById('particle-canvas');
    const ctx = canvas.getContext('2d');
    let particles = [];
    const PARTICLE_COUNT = 50;

    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    class Particle {
        constructor() { this.reset(); }
        reset() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.r = Math.random() * 3 + 1;
            this.vx = (Math.random() - 0.5) * 0.4;
            this.vy = (Math.random() - 0.5) * 0.4;
            this.alpha = Math.random() * 0.4 + 0.1;
        }
        update() {
            this.x += this.vx;
            this.y += this.vy;
            if (this.x < 0 || this.x > canvas.width) this.vx *= -1;
            if (this.y < 0 || this.y > canvas.height) this.vy *= -1;
        }
        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(200,169,81,${this.alpha})`;
            ctx.fill();
        }
    }

    for (let i = 0; i < PARTICLE_COUNT; i++) particles.push(new Particle());

    function drawParticles() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach(p => { p.update(); p.draw(); });

        // connect nearby particles with gold lines
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 140) {
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.strokeStyle = `rgba(200,169,81,${0.06 * (1 - dist / 140)})`;
                    ctx.lineWidth = 0.6;
                    ctx.stroke();
                }
            }
        }
        requestAnimationFrame(drawParticles);
    }
    drawParticles();

    /* ---------- CONTACT FORM ---------- */
    const contactForm = document.getElementById('contact-form');
    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const btn = contactForm.querySelector('.btn-primary');
        btn.textContent = 'Sent ✓';
        btn.style.background = 'linear-gradient(135deg,#4CAF50,#66BB6A)';
        setTimeout(() => {
            btn.textContent = 'Send Message';
            btn.style.background = '';
            contactForm.reset();
        }, 2500);
    });

    /* ===========================================================
       ANTI-GRAVITY PHYSICS ENGINE
       =========================================================== */
    const gravityBtn = document.getElementById('btn-gravity');
    let antigravityActive = false;
    let overlay = null;
    let clones = [];
    let animId = null;

    const GRAVITY = 0.35;
    const BOUNCE = 0.55;
    const FRICTION = 0.99;
    const DRAG_DAMP = 0.85;

    /* Selectors for elements to scatter */
    const SCATTER_SELECTORS = [
        '.hero-content > *',
        '.product-card',
        '.collection-panel',
        '.brand-story-text > *',
        '.story-img-frame',
        '.section-title',
        '.section-subtitle',
        '.contact-form .form-group',
        '.contact-form .btn-primary',
        '.footer-brand',
        '.footer-links',
        '.footer-social'
    ];

    gravityBtn.addEventListener('click', () => {
        if (!antigravityActive) startAntiGravity();
        else restoreOrder();
    });

    function startAntiGravity() {
        antigravityActive = true;
        gravityBtn.textContent = '🔄 Restore Order';
        gravityBtn.classList.add('active');

        overlay = document.createElement('div');
        overlay.className = 'antigravity-overlay';
        document.body.appendChild(overlay);

        const elements = document.querySelectorAll(SCATTER_SELECTORS.join(','));
        elements.forEach(el => {
            const rect = el.getBoundingClientRect();
            if (rect.width === 0 || rect.height === 0) return;

            const clone = el.cloneNode(true);
            clone.classList.remove('reveal', 'visible');
            clone.style.width = rect.width + 'px';
            clone.style.height = rect.height + 'px';
            clone.style.left = rect.left + 'px';
            clone.style.top = rect.top + 'px';
            clone.classList.add('ag-clone');

            overlay.appendChild(clone);

            clones.push({
                el: clone,
                origEl: el,
                x: rect.left,
                y: rect.top,
                w: rect.width,
                h: rect.height,
                origX: rect.left,
                origY: rect.top,
                vx: (Math.random() - 0.5) * 12,
                vy: -(Math.random() * 8 + 4),
                dragging: false
            });

            el.style.visibility = 'hidden';
        });

        setupDrag();
        animId = requestAnimationFrame(physicsTick);
    }

    function physicsTick() {
        const W = window.innerWidth;
        const H = window.innerHeight;

        clones.forEach(c => {
            if (c.dragging) return;

            c.vy += GRAVITY;
            c.vx *= FRICTION;
            c.vy *= FRICTION;
            c.x += c.vx;
            c.y += c.vy;

            // bounds
            if (c.x < 0) { c.x = 0; c.vx *= -BOUNCE; }
            if (c.x + c.w > W) { c.x = W - c.w; c.vx *= -BOUNCE; }
            if (c.y < 0) { c.y = 0; c.vy *= -BOUNCE; }
            if (c.y + c.h > H) { c.y = H - c.h; c.vy *= -BOUNCE; }

            c.el.style.left = c.x + 'px';
            c.el.style.top = c.y + 'px';
        });

        animId = requestAnimationFrame(physicsTick);
    }

    /* --- DRAG --- */
    let dragTarget = null;
    let dragOff = { x: 0, y: 0 };
    let lastMouse = { x: 0, y: 0 };

    function setupDrag() {
        overlay.addEventListener('mousedown', onDown);
        overlay.addEventListener('touchstart', onDown, { passive: false });
        window.addEventListener('mousemove', onMove);
        window.addEventListener('touchmove', onMove, { passive: false });
        window.addEventListener('mouseup', onUp);
        window.addEventListener('touchend', onUp);
    }
    function teardownDrag() {
        if (overlay) {
            overlay.removeEventListener('mousedown', onDown);
            overlay.removeEventListener('touchstart', onDown);
        }
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('touchmove', onMove);
        window.removeEventListener('mouseup', onUp);
        window.removeEventListener('touchend', onUp);
    }

    function clientXY(e) {
        const t = e.touches ? e.touches[0] : e;
        return { x: t.clientX, y: t.clientY };
    }

    function onDown(e) {
        const pos = clientXY(e);
        for (let i = clones.length - 1; i >= 0; i--) {
            const c = clones[i];
            if (pos.x >= c.x && pos.x <= c.x + c.w && pos.y >= c.y && pos.y <= c.y + c.h) {
                dragTarget = c;
                c.dragging = true;
                dragOff.x = pos.x - c.x;
                dragOff.y = pos.y - c.y;
                lastMouse = { ...pos };
                e.preventDefault();
                return;
            }
        }
    }
    function onMove(e) {
        if (!dragTarget) return;
        const pos = clientXY(e);
        dragTarget.x = pos.x - dragOff.x;
        dragTarget.y = pos.y - dragOff.y;
        dragTarget.el.style.left = dragTarget.x + 'px';
        dragTarget.el.style.top = dragTarget.y + 'px';
        dragTarget.vx = (pos.x - lastMouse.x) * DRAG_DAMP;
        dragTarget.vy = (pos.y - lastMouse.y) * DRAG_DAMP;
        lastMouse = { ...pos };
        e.preventDefault();
    }
    function onUp() {
        if (dragTarget) dragTarget.dragging = false;
        dragTarget = null;
    }

    /* --- RESTORE --- */
    function restoreOrder() {
        cancelAnimationFrame(animId);
        teardownDrag();

        clones.forEach(c => {
            c.el.classList.add('restoring');
            c.el.style.left = c.origX + 'px';
            c.el.style.top = c.origY + 'px';
        });

        setTimeout(() => {
            clones.forEach(c => {
                c.origEl.style.visibility = '';
            });
            if (overlay) overlay.remove();
            overlay = null;
            clones = [];
            antigravityActive = false;
            gravityBtn.textContent = '⚡ Break Gravity';
            gravityBtn.classList.remove('active');
        }, 850);
    }

}); // end DOMContentLoaded
