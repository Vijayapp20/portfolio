// ==================== CUSTOM CURSOR ANIMATION ====================
// Rewritten to:
//  - Run entirely on rAF (one ticking loop) instead of setTimeout-per-mousemove,
//    which used to spawn dozens of uncancelled timers per second and could
//    resolve out of order, causing the outline ring to stutter/jump.
//  - Move elements with transform: translate3d(...) instead of left/top, so the
//    browser can composite them on the GPU instead of triggering layout+paint
//    on every mousemove (this is what was causing lag on lower-end machines).
//  - Re-check touch/pointer support so a device that switches input mode
//    (e.g. a 2-in-1 laptop going tablet mode) doesn't get stuck with the
//    wrong cursor behavior.
//  - Use event delegation for hover states instead of binding a listener to
//    every matched element up front, so it keeps working if new interactive
//    elements are added to the page later.

(function initCustomCursor() {
    const prefersFinePointer = () =>
        window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    let cursor = null; // holds { dot, outline, destroy } while active

    function createCursor() {
        const cursorDot = document.createElement('div');
        const cursorOutline = document.createElement('div');

        cursorDot.className = 'cursor-dot';
        cursorOutline.className = 'cursor-outline';

        // Keep them invisible until the first real mousemove so they don't
        // flash at (0,0) in the top-left corner on page load.
        cursorDot.style.opacity = '0';
        cursorOutline.style.opacity = '0';

        document.body.appendChild(cursorDot);
        document.body.appendChild(cursorOutline);
        document.body.classList.add('custom-cursor-active');

        // Target = raw mouse position, current = eased/lerped position used
        // for the outline ring so it trails smoothly behind the dot.
        let targetX = 0;
        let targetY = 0;
        let outlineX = 0;
        let outlineY = 0;
        let hasMoved = false;
        let rafId = null;
        let lastParticleTime = 0;
        const PARTICLE_DELAY = 30; // ms between trail particles
        const EASE = 0.2; // outline lerp factor: higher = snappier follow

        function onMouseMove(e) {
            targetX = e.clientX;
            targetY = e.clientY;

            if (!hasMoved) {
                hasMoved = true;
                outlineX = targetX;
                outlineY = targetY;
                cursorDot.style.opacity = '1';
                cursorOutline.style.opacity = '1';
            }

            const now = performance.now();
            if (now - lastParticleTime > PARTICLE_DELAY) {
                createTrailParticle(targetX, targetY);
                lastParticleTime = now;
            }
        }

        function onMouseOut(e) {
            // Only hide when the pointer actually leaves the viewport,
            // not when it moves between child elements.
            if (!e.relatedTarget && !e.toElement) {
                cursorDot.style.opacity = '0';
                cursorOutline.style.opacity = '0';
            }
        }

        function onMouseOver() {
            if (hasMoved) {
                cursorDot.style.opacity = '1';
                cursorOutline.style.opacity = '1';
            }
        }

        // Event delegation: one pair of listeners handles hover state for
        // every current AND future interactive element, using the capture
        // phase since mouseenter/mouseleave don't bubble.
        const HOVER_SELECTOR = 'a, button, input, textarea, select, .btn, .nav-link, .skill-badge, .project-card, .link-btn';

        function onPointerOver(e) {
            if (e.target.closest && e.target.closest(HOVER_SELECTOR)) {
                cursorDot.classList.add('cursor-hover');
                cursorOutline.classList.add('cursor-outline-hover');
            }
        }

        function onPointerOut(e) {
            const leavingTarget = e.target.closest && e.target.closest(HOVER_SELECTOR);
            const enteringTarget = e.relatedTarget && e.relatedTarget.closest
                ? e.relatedTarget.closest(HOVER_SELECTOR)
                : null;
            if (leavingTarget && leavingTarget !== enteringTarget) {
                cursorDot.classList.remove('cursor-hover');
                cursorOutline.classList.remove('cursor-outline-hover');
            }
        }

        // Single rAF loop drives the outline's eased follow + GPU-accelerated
        // positioning for both elements, instead of a setTimeout per event.
        function tick() {
            cursorDot.style.transform = `translate3d(${targetX}px, ${targetY}px, 0) translate(-50%, -50%)`;

            outlineX += (targetX - outlineX) * EASE;
            outlineY += (targetY - outlineY) * EASE;
            cursorOutline.style.transform = `translate3d(${outlineX}px, ${outlineY}px, 0) translate(-50%, -50%)`;

            rafId = requestAnimationFrame(tick);
        }

        document.addEventListener('mousemove', onMouseMove);
        document.addEventListener('mouseout', onMouseOut);
        document.addEventListener('mouseover', onMouseOver);
        document.addEventListener('mouseover', onPointerOver);
        document.addEventListener('mouseout', onPointerOut);
        rafId = requestAnimationFrame(tick);

        return {
            destroy() {
                cancelAnimationFrame(rafId);
                document.removeEventListener('mousemove', onMouseMove);
                document.removeEventListener('mouseout', onMouseOut);
                document.removeEventListener('mouseover', onMouseOver);
                document.removeEventListener('mouseover', onPointerOver);
                document.removeEventListener('mouseout', onPointerOut);
                cursorDot.remove();
                cursorOutline.remove();
                document.body.classList.remove('custom-cursor-active');
            }
        };
    }

    function createTrailParticle(x, y) {
        const particle = document.createElement('div');
        particle.classList.add('cursor-particle');

        const size = Math.random() * 4 + 2;
        particle.style.width = size + 'px';
        particle.style.height = size + 'px';

        const colors = ['#6366F1', '#3B82F6', '#818CF8'];
        particle.style.background = colors[Math.floor(Math.random() * colors.length)];

        const offsetX = (Math.random() - 0.5) * 20;
        const offsetY = (Math.random() - 0.5) * 20;

        document.body.appendChild(particle);

        let opacity = 1;
        let offsetXCurrent = 0;
        let offsetYCurrent = 0;

        const animateParticle = () => {
            opacity -= 0.05;
            offsetXCurrent += offsetX * 0.1;
            offsetYCurrent += offsetY * 0.1;

            particle.style.opacity = opacity;
            particle.style.transform =
                `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) translate(${offsetXCurrent}px, ${offsetYCurrent}px)`;

            if (opacity > 0) {
                requestAnimationFrame(animateParticle);
            } else {
                particle.remove();
            }
        };

        animateParticle();
    }

    function syncCursorToInputMode() {
        const shouldRun = prefersFinePointer();

        if (shouldRun && !cursor) {
            cursor = createCursor();
        } else if (!shouldRun && cursor) {
            cursor.destroy();
            cursor = null;
        }
    }

    syncCursorToInputMode();

    // React if the input mode changes at runtime (2-in-1 devices, an
    // external mouse being plugged into a tablet, etc.) instead of only
    // checking once on page load.
    const pointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (pointerQuery.addEventListener) {
        pointerQuery.addEventListener('change', syncCursorToInputMode);
    } else if (pointerQuery.addListener) {
        // Safari < 14 fallback
        pointerQuery.addListener(syncCursorToInputMode);
    }
})();

// ==================== MOBILE NAVIGATION ====================

const navToggle = document.getElementById('navToggle');
const navMenu = document.getElementById('navMenu');
const navLinks = document.querySelectorAll('.nav-link');

// Toggle mobile menu
navToggle.addEventListener('click', () => {
    navMenu.classList.toggle('active');
    navToggle.classList.toggle('active');
});

// Close menu when a link is clicked
navLinks.forEach(link => {
    link.addEventListener('click', () => {
        navMenu.classList.remove('active');
        navToggle.classList.remove('active');
    });
});

// ==================== ACTIVE NAVIGATION ====================

const updateActiveNav = () => {
    const sections = document.querySelectorAll('section');
    const navItems = document.querySelectorAll('.nav-link');

    window.addEventListener('scroll', () => {
        let current = '';

        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            
            if (pageYOffset >= sectionTop - 200) {
                current = section.getAttribute('id');
            }
        });

        navItems.forEach(item => {
            item.classList.remove('active');
            if (item.getAttribute('data-section') === current) {
                item.classList.add('active');
            }
        });
    });
};

updateActiveNav();

// ==================== SCROLL REVEAL ANIMATIONS ====================

const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -100px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('active');
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);

// Observe all elements with reveal class
const revealElements = document.querySelectorAll('.skill-category', '.experience-card', '.project-card', '.education-card');

// Add reveal class to elements that should animate
document.addEventListener('DOMContentLoaded', () => {
    const skillCategories = document.querySelectorAll('.skill-category');
    const experienceCards = document.querySelectorAll('.experience-card');
    const projectCards = document.querySelectorAll('.project-card');

    [...skillCategories, ...experienceCards, ...projectCards].forEach(el => {
        el.classList.add('reveal');
        observer.observe(el);
    });
});

// ==================== BACK TO TOP BUTTON ====================

const backToTopBtn = document.getElementById('backToTop');

window.addEventListener('scroll', () => {
    if (window.pageYOffset > 300) {
        backToTopBtn.classList.add('show');
    } else {
        backToTopBtn.classList.remove('show');
    }
});

backToTopBtn.addEventListener('click', () => {
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
});

// ==================== SMOOTH SCROLL BEHAVIOR ====================

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (href !== '#' && document.querySelector(href)) {
            e.preventDefault();
            const target = document.querySelector(href);
            const offsetTop = target.offsetTop - 70; // Account for navbar height
            
            window.scrollTo({
                top: offsetTop,
                behavior: 'smooth'
            });
        }
    });
});

// ==================== PARALLAX EFFECT (Optional) ====================

const parallaxElements = document.querySelectorAll('[data-parallax]');

if (parallaxElements.length > 0) {
    window.addEventListener('scroll', () => {
        parallaxElements.forEach(element => {
            const speed = element.getAttribute('data-parallax');
            const yPos = window.pageYOffset * speed;
            element.style.transform = `translateY(${yPos}px)`;
        });
    });
}

// ==================== KEYBOARD NAVIGATION ====================

// Accessibility: Allow Tab navigation through interactive elements
document.addEventListener('keydown', (e) => {
    // Escape key closes mobile menu
    if (e.key === 'Escape') {
        navMenu.classList.remove('active');
        navToggle.classList.remove('active');
    }
});

// ==================== PRELOAD OPTIMIZATION ====================

// Lazy load images if any
if ('IntersectionObserver' in window) {
    const images = document.querySelectorAll('img[data-src]');
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.getAttribute('data-src');
                img.removeAttribute('data-src');
                imageObserver.unobserve(img);
            }
        });
    });

    images.forEach(img => imageObserver.observe(img));
}

// ==================== PERFORMANCE: DEBOUNCE SCROLL EVENTS ====================

let scrollTimeout;
const debounceScroll = (callback, delay = 100) => {
    return function () {
        clearTimeout(scrollTimeout);
        scrollTimeout = setTimeout(callback, delay);
    };
};

// ==================== DYNAMIC YEAR IN FOOTER ====================

const updateYear = () => {
    const yearElement = document.querySelector('.footer-content p');
    if (yearElement) {
        const currentYear = new Date().getFullYear();
        yearElement.textContent = `© ${currentYear} Vijayprasanth Punniyamoorthy. All rights reserved.`;
    }
};

document.addEventListener('DOMContentLoaded', updateYear);

// ==================== COPY EMAIL TO CLIPBOARD ====================

const emailLinks = document.querySelectorAll('a[href^="mailto:"]');

emailLinks.forEach(link => {
    link.addEventListener('click', function (e) {
        const email = this.href.replace('mailto:', '');
        
        // Show toast notification
        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.textContent = 'Email copied to clipboard!';
        document.body.appendChild(toast);

        setTimeout(() => {
            toast.classList.add('show');
        }, 10);

        setTimeout(() => {
            toast.remove();
        }, 3000);
    });
});

// Toast styles (if not already present)
if (!document.getElementById('toastStyles')) {
    const style = document.createElement('style');
    style.id = 'toastStyles';
    style.textContent = `
        .toast {
            position: fixed;
            bottom: 30px;
            right: 30px;
            background: linear-gradient(135deg, #6366F1 0%, #3B82F6 100%);
            color: white;
            padding: 12px 20px;
            border-radius: 8px;
            box-shadow: 0 4px 15px rgba(99, 102, 241, 0.3);
            font-weight: 500;
            opacity: 0;
            transform: translateY(20px);
            transition: all 0.3s ease;
            pointer-events: none;
            z-index: 1000;
        }

        .toast.show {
            opacity: 1;
            transform: translateY(0);
        }

        @media (max-width: 480px) {
            .toast {
                bottom: 20px;
                right: 20px;
                left: 20px;
                right: auto;
            }
        }
    `;
    document.head.appendChild(style);
}

// ==================== RESUME DOWNLOAD FEEDBACK ====================

document.querySelectorAll('a[download]').forEach(link => {
    link.addEventListener('click', () => {
        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.textContent = 'Resume download started!';
        document.body.appendChild(toast);

        setTimeout(() => {
            toast.classList.add('show');
        }, 10);

        setTimeout(() => {
            toast.remove();
        }, 3000);
    });
});

// ==================== INITIALIZATION ====================

console.log('Portfolio loaded successfully! 🚀');

// Track page load performance
window.addEventListener('load', () => {
    if (window.performance && window.performance.timing) {
        const perfData = window.performance.timing;
        const pageLoadTime = perfData.loadEventEnd - perfData.navigationStart;
        console.log(`Page loaded in ${pageLoadTime}ms`);
    }
});
