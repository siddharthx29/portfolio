/* ==========================================================================
   SCROLL-FX — Scroll Progress, Hero Parallax, Staggered Reveals & Spotlight
   ========================================================================== */
(function () {
    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // 1. Scroll Progress Hairline
    const progressBar = document.getElementById('scrollProgressBar');
    const heroSection = document.querySelector('.hero-editorial');
    const heroVideo = heroSection ? heroSection.querySelector('.hero-video-bg video') : null;
    const heroInner = heroSection ? heroSection.querySelector('.hero-inner') : null;

    let ticking = false;
    function onScroll() {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
            const scrollY = window.scrollY || window.pageYOffset;
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;
            const progress = docHeight > 0 ? Math.min(1, Math.max(0, scrollY / docHeight)) : 0;

            if (progressBar) {
                progressBar.style.transform = `scaleX(${progress})`;
            }

            // Hero parallax & depth transition on scroll
            if (!prefersReduced && heroSection && heroVideo && heroInner) {
                const heroH = heroSection.offsetHeight || window.innerHeight;
                const ratio = Math.min(1, Math.max(0, scrollY / heroH));
                heroVideo.style.transform = `scale(${1.02 + ratio * 0.08}) translateY(${ratio * 42}px)`;
                heroInner.style.transform = `translateY(${ratio * -28}px)`;
                heroInner.style.opacity = String(Math.max(0.15, 1 - ratio * 0.95));
            }

            ticking = false;
        });
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // 2. Staggered Scroll Reveal via IntersectionObserver
    const revealTargets = document.querySelectorAll(
        '.section-header-row, .project-card, .skill-row, .cert-card, .editorial-block, .concept-callout, .contact-box, .about-hero-banner, .page-intro, .timeline-entry'
    );

    if (!prefersReduced && 'IntersectionObserver' in window) {
        revealTargets.forEach((el, idx) => {
            el.classList.add('reveal-on-scroll');
            el.style.setProperty('--reveal-delay', `${(idx % 4) * 70}ms`);
        });

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        observer.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
        );

        revealTargets.forEach((el) => observer.observe(el));
    }

    // 3. Subtle Cursor Spotlight + 3D Perspective Tilt on Cards
    const spotlightCards = document.querySelectorAll('.project-card, .cert-card, .concept-callout, .contact-box');
    spotlightCards.forEach((card) => {
        card.classList.add('tilt-card');
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const px = (e.clientX - rect.left) / rect.width;
            const py = (e.clientY - rect.top) / rect.height;
            card.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
            card.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
            if (!prefersReduced) {
                const rx = (0.5 - py) * 4.5;
                const ry = (px - 0.5) * 4.5;
                card.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-2px)`;
            }
        }, { passive: true });

        card.addEventListener('mouseleave', () => {
            card.style.transform = '';
        });
    });

    // 3b. Magnetic Buttons & Trailing Cursor Ring (desktop pointer)
    const isFinePointer = window.matchMedia && window.matchMedia('(pointer: fine)').matches;
    if (isFinePointer && !prefersReduced) {
        const ring = document.createElement('div');
        ring.className = 'custom-cursor-ring';
        document.body.appendChild(ring);

        let mx = -100, my = -100, rx = -100, ry = -100;
        window.addEventListener('mousemove', (e) => {
            mx = e.clientX;
            my = e.clientY;
            ring.classList.add('active');
        }, { passive: true });

        function loopCursor() {
            rx += (mx - rx) * 0.18;
            ry += (my - ry) * 0.18;
            const size = ring.classList.contains('is-hovering') ? 23 : 14;
            ring.style.transform = `translate3d(${(rx - size).toFixed(1)}px, ${(ry - size).toFixed(1)}px, 0)`;
            requestAnimationFrame(loopCursor);
        }
        requestAnimationFrame(loopCursor);

        document.querySelectorAll('a, button, .project-card, .cert-card').forEach((el) => {
            el.addEventListener('mouseenter', () => ring.classList.add('is-hovering'));
            el.addEventListener('mouseleave', () => ring.classList.remove('is-hovering'));
        });

        document.querySelectorAll('.btn-solid, .btn-outline, .pager-link').forEach((btn) => {
            btn.classList.add('magnetic-target');
            btn.addEventListener('mousemove', (e) => {
                const r = btn.getBoundingClientRect();
                const dx = (e.clientX - (r.left + r.width / 2)) * 0.14;
                const dy = (e.clientY - (r.top + r.height / 2)) * 0.18;
                btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
            }, { passive: true });
            btn.addEventListener('mouseleave', () => {
                btn.style.transform = '';
            });
        });
    }

    // 4. Smooth Page Transition + Always Scroll to Top on Page Toggle
    if ('scrollRestoration' in history) {
        history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);

    function navigateTo(url) {
        if (!url) return;
        document.body.classList.add('is-navigating');
        setTimeout(() => {
            window.location.href = url;
        }, 180);
    }

    document.querySelectorAll('a[href^="/"]').forEach((link) => {
        if (link.target === '_blank' || link.hasAttribute('download')) return;
        link.addEventListener('click', (e) => {
            const href = link.getAttribute('href');
            if (!href || href.startsWith('#')) return;
            e.preventDefault();
            navigateTo(href);
        });
    });

    // Keyboard Left/Right arrow navigation between pages
    document.addEventListener('keydown', (e) => {
        const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
        if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
        const modal = document.getElementById('projectModal');
        if (modal && modal.classList.contains('is-open')) return;

        if (e.key === 'ArrowRight') {
            const nextLink = document.querySelector('.pager-next');
            if (nextLink) navigateTo(nextLink.getAttribute('href'));
        } else if (e.key === 'ArrowLeft') {
            const prevLink = document.querySelector('.pager-prev');
            if (prevLink) navigateTo(prevLink.getAttribute('href'));
        }
    });
})();
