// ==================== CUSTOM CURSOR ANIMATION ====================

// Detect touch/mobile devices - custom cursor should only run on devices
// that actually have a mouse pointer. Without this check, mobile devices
// never fire 'mousemove', so the cursor dot/ring stayed stuck at the
// top-left corner of the screen permanently.
const isTouchDevice = window.matchMedia('(hover: none), (pointer: coarse)').matches
    || 'ontouchstart' in window
    || navigator.maxTouchPoints > 0;

if (!isTouchDevice) {
    // Create cursor elements
    const cursorDot = document.createElement('div');
    const cursorOutline = document.createElement('div');

    cursorDot.classList.add('cursor-dot');
    cursorOutline.classList.add('cursor-outline');

    document.body.appendChild(cursorDot);
    document.body.appendChild(cursorOutline);

    // Track mouse position
    let mouseX = 0;
    let mouseY = 0;
    let outlineX = 0;
    let outlineY = 0;

    // Update cursor position
    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;

        // Move dot immediately
        cursorDot.style.left = mouseX + 'px';
        cursorDot.style.top = mouseY + 'px';

        // Smooth outline follow (with delay)
        setTimeout(() => {
            outlineX = mouseX;
            outlineY = mouseY;
            cursorOutline.style.left = outlineX + 'px';
            cursorOutline.style.top = outlineY + 'px';
        }, 50);
    });

    // Hide cursor when leaving window
    document.addEventListener('mouseout', () => {
        cursorDot.style.opacity = '0';
        cursorOutline.style.opacity = '0';
    });

    // Show cursor when back in window
    document.addEventListener('mouseover', () => {
        cursorDot.style.opacity = '1';
        cursorOutline.style.opacity = '1';
    });

    // Expand cursor on interactive elements
    const interactiveElements = document.querySelectorAll('a, button, input, textarea, .btn, .nav-link, .skill-badge, .project-card, .link-btn');

    interactiveElements.forEach(el => {
        el.addEventListener('mouseenter', () => {
            cursorDot.classList.add('cursor-hover');
            cursorOutline.classList.add('cursor-outline-hover');
        });

        el.addEventListener('mouseleave', () => {
            cursorDot.classList.remove('cursor-hover');
            cursorOutline.classList.remove('cursor-outline-hover');
        });
    });

    // Hide default cursor
    document.documentElement.style.cursor = 'none';

    // ==================== CURSOR TRAIL PARTICLES ====================

    let lastParticleTime = 0;
    const particleDelay = 30; // Milliseconds between particles

    document.addEventListener('mousemove', (e) => {
        const now = Date.now();

        if (now - lastParticleTime > particleDelay) {
            createTrailParticle(e.clientX, e.clientY);
            lastParticleTime = now;
        }
    });
}

const createTrailParticle = (x, y) => {
    const particle = document.createElement('div');
    particle.classList.add('cursor-particle');
    
    // Random size
    const size = Math.random() * 4 + 2;
    particle.style.width = size + 'px';
    particle.style.height = size + 'px';
    
    // Random color from accent colors
    const colors = ['#6366F1', '#3B82F6', '#818CF8'];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];
    particle.style.background = randomColor;
    
    // Position
    particle.style.left = x + 'px';
    particle.style.top = y + 'px';
    
    // Random offset
    const offsetX = (Math.random() - 0.5) * 20;
    const offsetY = (Math.random() - 0.5) * 20;
    
    document.body.appendChild(particle);
    
    // Animate particle
    let opacity = 1;
    let offsetXCurrent = 0;
    let offsetYCurrent = 0;
    
    const animateParticle = () => {
        opacity -= 0.05;
        offsetXCurrent += offsetX * 0.1;
        offsetYCurrent += offsetY * 0.1;
        
        particle.style.opacity = opacity;
        particle.style.transform = `translate(${offsetXCurrent}px, ${offsetYCurrent}px)`;
        
        if (opacity > 0) {
            requestAnimationFrame(animateParticle);
        } else {
            particle.remove();
        }
    };
    
    animateParticle();
};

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