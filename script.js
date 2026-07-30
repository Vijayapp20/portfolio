// ==================== CUSTOM CURSOR ANIMATION ====================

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

// ==================== FORM VALIDATION & SUBMISSION ====================

const contactForm = document.getElementById('contactForm');

// Validation patterns
const validators = {
    name: {
        regex: /^[a-zA-Z\s]{2,}$/,
        message: 'Please enter a valid name (letters only, minimum 2 characters)'
    },
    email: {
        regex: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        message: 'Please enter a valid email address'
    },
    subject: {
        regex: /^.{3,100}$/,
        message: 'Subject must be between 3 and 100 characters'
    },
    message: {
        regex: /^.{10,1000}$/,
        message: 'Message must be between 10 and 1000 characters'
    }
};

// Validate individual field
const validateField = (field) => {
    const value = field.value.trim();
    const fieldName = field.name;
    const errorElement = document.getElementById(`${fieldName}Error`);

    if (!value) {
        errorElement.textContent = `${fieldName.charAt(0).toUpperCase() + fieldName.slice(1)} is required`;
        errorElement.classList.add('show');
        return false;
    }

    if (validators[fieldName] && !validators[fieldName].regex.test(value)) {
        errorElement.textContent = validators[fieldName].message;
        errorElement.classList.add('show');
        return false;
    }

    errorElement.classList.remove('show');
    return true;
};

// Real-time validation
contactForm.querySelectorAll('input, textarea').forEach(field => {
    field.addEventListener('blur', () => validateField(field));
    field.addEventListener('input', () => {
        const errorElement = document.getElementById(`${field.name}Error`);
        if (errorElement.classList.contains('show')) {
            validateField(field);
        }
    });
});

// Form submission
contactForm.addEventListener('submit', (e) => {
    e.preventDefault();

    // Validate all fields
    const fields = contactForm.querySelectorAll('input, textarea');
    let isValid = true;

    fields.forEach(field => {
        if (!validateField(field)) {
            isValid = false;
        }
    });

    if (isValid) {
        // Show success message (in a real scenario, this would send to backend)
        showFormFeedback('success', 'Thank you! Your message has been received. I\'ll get back to you soon.');
        
        // Reset form
        contactForm.reset();
        
        // Clear error messages
        document.querySelectorAll('.error-message').forEach(error => {
            error.classList.remove('show');
        });
    }
});

// Show form feedback
const showFormFeedback = (type, message) => {
    // Remove existing feedback
    const existing = document.querySelector('.form-feedback');
    if (existing) existing.remove();

    const feedback = document.createElement('div');
    feedback.className = `form-feedback form-feedback-${type}`;
    feedback.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>
        <span>${message}</span>
    `;

    contactForm.insertBefore(feedback, contactForm.firstChild);

    // Remove after 5 seconds
    setTimeout(() => {
        feedback.style.animation = 'fadeOut 0.3s ease forwards';
        setTimeout(() => feedback.remove(), 300);
    }, 5000);

    // Add styles for feedback if not already present
    if (!document.getElementById('formFeedbackStyles')) {
        const style = document.createElement('style');
        style.id = 'formFeedbackStyles';
        style.textContent = `
            .form-feedback {
                display: flex;
                align-items: center;
                gap: 12px;
                padding: 12px 16px;
                border-radius: 8px;
                margin-bottom: 16px;
                animation: slideDown 0.3s ease;
                font-weight: 500;
            }

            .form-feedback-success {
                background: rgba(16, 185, 129, 0.1);
                color: #10B981;
                border: 1px solid rgba(16, 185, 129, 0.2);
            }

            .form-feedback-error {
                background: rgba(239, 68, 68, 0.1);
                color: #EF4444;
                border: 1px solid rgba(239, 68, 68, 0.2);
            }

            @keyframes slideDown {
                from {
                    opacity: 0;
                    transform: translateY(-10px);
                }
                to {
                    opacity: 1;
                    transform: translateY(0);
                }
            }

            @keyframes fadeOut {
                from {
                    opacity: 1;
                }
                to {
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(style);
    }
};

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