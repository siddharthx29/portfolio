/* ==========================================================================
   SCROLL-FX — MotionSites.ai Inspired GSAP & Micro-Interaction Engine
   ========================================================================== */
(function () {
    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const progressBar = document.getElementById('scrollProgressBar');

    // 1. Top Scroll Progress Hairline
    let ticking = false;
    function updateProgress() {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
            const scrollY = window.scrollY || window.pageYOffset;
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;
            const progress = docHeight > 0 ? Math.min(1, Math.max(0, scrollY / docHeight)) : 0;
            if (progressBar) {
                progressBar.style.transform = `scaleX(${progress})`;
            }
            ticking = false;
        });
    }
    window.addEventListener('scroll', updateProgress, { passive: true });
    updateProgress();

    if (prefersReduced) return;

    // 2. GSAP Hero Entrance & ScrollTrigger Staggered Reveals
    function initMotion() {
        const hasGsap = typeof window.gsap !== 'undefined';
        const hasTrigger = typeof window.ScrollTrigger !== 'undefined';

        if (hasGsap && hasTrigger) {
            window.gsap.registerPlugin(window.ScrollTrigger);

            // Hero entrance stagger
            const heroTargets = document.querySelectorAll('[data-hero-anim], [data-hero-split]');
            if (heroTargets.length) {
                window.gsap.from(heroTargets, {
                    y: 26,
                    opacity: 0,
                    duration: 0.85,
                    stagger: 0.09,
                    ease: 'power3.out',
                    clearProps: 'transform,opacity'
                });
            }

            // Subtle parallax on hero photo card
            const parallaxCard = document.querySelector('[data-parallax-card] img');
            if (parallaxCard) {
                window.gsap.to(parallaxCard, {
                    yPercent: 8,
                    ease: 'none',
                    scrollTrigger: {
                        trigger: '.ms-hero-stage',
                        start: 'top bottom',
                        end: 'bottom top',
                        scrub: true
                    }
                });
            }

            // Scroll-triggered staggered reveals for cards & sections
            const batchTargets = document.querySelectorAll(
                '.ms-project-card, .ms-stack-card, .ms-timeline-card, .ms-cert-card, .ms-about-grid, .ms-contact-cta'
            );
            batchTargets.forEach((el, idx) => {
                window.gsap.from(el, {
                    y: 24,
                    opacity: 0,
                    duration: 0.65,
                    delay: (idx % 3) * 0.06,
                    ease: 'power2.out',
                    clearProps: 'transform,opacity',
                    scrollTrigger: {
                        trigger: el,
                        start: 'top 88%',
                        once: true
                    }
                });
            });
        } else if ('IntersectionObserver' in window) {
            // Fallback IntersectionObserver reveal
            const targets = document.querySelectorAll(
                '.ms-project-card, .ms-stack-card, .ms-timeline-card, .ms-cert-card, .ms-about-grid, .ms-contact-cta'
            );
            targets.forEach((el, idx) => {
                el.classList.add('reveal-on-scroll');
                el.style.setProperty('--reveal-delay', `${(idx % 3) * 70}ms`);
            });
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        observer.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.08 });
            targets.forEach(el => observer.observe(el));
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initMotion);
    } else {
        initMotion();
    }

    // 3. Magnetic CTA Buttons (desktop fine pointer)
    const isFinePointer = window.matchMedia && window.matchMedia('(pointer: fine)').matches;
    if (isFinePointer) {
        document.querySelectorAll('.magnetic-btn').forEach(btn => {
            btn.addEventListener('mousemove', (e) => {
                const rect = btn.getBoundingClientRect();
                const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.18;
                const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.18;
                btn.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
            });
            btn.addEventListener('mouseleave', () => {
                btn.style.transform = '';
            });
        });
    }
})();
