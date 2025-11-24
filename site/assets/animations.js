/* ============================================
   TALENT INDEX - ANIMATION SYSTEM
   Scroll animations, count-ups, and micro-interactions
   ============================================ */

// ===== INTERSECTION OBSERVER FOR SCROLL ANIMATIONS =====
class ScrollAnimator {
  constructor() {
    this.observer = null;
    this.init();
  }

  init() {
    // Create intersection observer
    this.observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            
            // Trigger count-up animation if element has data-count attribute
            if (entry.target.hasAttribute('data-count')) {
              this.animateCount(entry.target);
            }
          }
        });
      },
      {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
      }
    );

    // Observe all animated elements
    this.observeElements();
  }

  observeElements() {
    // Only apply animations if user hasn't disabled them
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    
    if (prefersReducedMotion) {
      // Skip animations for accessibility
      return;
    }

    // Observe hero stats
    document.querySelectorAll('.hero-stat-value').forEach((el) => {
      this.observer.observe(el);
    });

    // Observe stat cards
    document.querySelectorAll('.stat-card').forEach((el, index) => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(30px)';
      el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
      el.style.transitionDelay = `${index * 0.08}s`;
      this.observer.observe(el);
    });

    // Observe sections
    document.querySelectorAll('.section').forEach((el) => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(30px)';
      el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
      this.observer.observe(el);
    });

    // Observe county cards (wait for them to be added to DOM)
    setTimeout(() => {
      document.querySelectorAll('.county-card').forEach((el, index) => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
        el.style.transitionDelay = `${(index % 8) * 0.05}s`;
        this.observer.observe(el);
      });
    }, 100);

    // Observe contributor cards (wait for them to be added to DOM)
    setTimeout(() => {
      document.querySelectorAll('.contributor-card').forEach((el, index) => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        el.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
        el.style.transitionDelay = `${(index % 12) * 0.05}s`;
        this.observer.observe(el);
      });
    }, 100);
  }

  animateCount(element) {
    const target = parseInt(element.getAttribute('data-count'));
    const duration = 1500; // 1.5 seconds
    const start = 0;
    const increment = target / (duration / 16); // 60fps
    let current = start;

    const timer = setInterval(() => {
      current += increment;
      if (current >= target) {
        element.textContent = this.formatNumber(target);
        clearInterval(timer);
      } else {
        element.textContent = this.formatNumber(Math.floor(current));
      }
    }, 16);
  }

  formatNumber(num) {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toLocaleString();
  }
}

// ===== HEADER SCROLL EFFECT =====
class HeaderScroller {
  constructor() {
    this.header = document.querySelector('header');
    this.lastScroll = 0;
    this.init();
  }

  init() {
    if (!this.header) return;

    window.addEventListener('scroll', () => {
      const currentScroll = window.pageYOffset;

      if (currentScroll > 50) {
        this.header.classList.add('scrolled');
      } else {
        this.header.classList.remove('scrolled');
      }

      this.lastScroll = currentScroll;
    });
  }
}

// ===== SMOOTH SCROLL TO ANCHOR =====
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const href = this.getAttribute('href');
      if (href === '#') return;
      
      e.preventDefault();
      const target = document.querySelector(href);
      
      if (target) {
        target.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      }
    });
  });
}

// ===== CARD HOVER GLOW EFFECT =====
function initCardGlowEffect() {
  document.querySelectorAll('.stat-card, .contributor-card, .county-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      card.style.setProperty('--mouse-x', `${x}px`);
      card.style.setProperty('--mouse-y', `${y}px`);
    });
  });
}

// ===== BUTTON RIPPLE EFFECT =====
function initButtonRipple() {
  document.querySelectorAll('.btn-primary, .btn-secondary').forEach(button => {
    button.addEventListener('click', function(e) {
      const ripple = document.createElement('span');
      const rect = this.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      const x = e.clientX - rect.left - size / 2;
      const y = e.clientY - rect.top - size / 2;

      ripple.style.width = ripple.style.height = size + 'px';
      ripple.style.left = x + 'px';
      ripple.style.top = y + 'px';
      ripple.classList.add('ripple');

      this.appendChild(ripple);

      setTimeout(() => ripple.remove(), 600);
    });
  });
}

// Add ripple CSS
const rippleStyle = document.createElement('style');
rippleStyle.textContent = `
  .btn-primary, .btn-secondary {
    position: relative;
    overflow: hidden;
  }
  
  .ripple {
    position: absolute;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.3);
    transform: scale(0);
    animation: ripple-animation 0.6s ease-out;
    pointer-events: none;
  }
  
  @keyframes ripple-animation {
    to {
      transform: scale(4);
      opacity: 0;
    }
  }
  
  .is-visible {
    opacity: 1 !important;
    transform: translateY(0) !important;
  }
`;
document.head.appendChild(rippleStyle);

// ===== CHART ANIMATION HELPER =====
function animateChart(chart, duration = 1000) {
  if (!chart) return;

  const originalData = chart.data.datasets[0].data;
  const animatedData = new Array(originalData.length).fill(0);
  
  chart.data.datasets[0].data = animatedData;
  chart.update('none');

  const startTime = Date.now();
  
  function animate() {
    const elapsed = Date.now() - startTime;
    const progress = Math.min(elapsed / duration, 1);
    
    // Easing function (ease-out)
    const eased = 1 - Math.pow(1 - progress, 3);
    
    chart.data.datasets[0].data = originalData.map(val => val * eased);
    chart.update('none');
    
    if (progress < 1) {
      requestAnimationFrame(animate);
    }
  }
  
  requestAnimationFrame(animate);
}

// ===== LOADING ANIMATION =====
function showLoadingAnimation() {
  const overlay = document.getElementById('loading-overlay');
  if (overlay) {
    overlay.classList.remove('hidden');
  }
}

function hideLoadingAnimation() {
  const overlay = document.getElementById('loading-overlay');
  if (overlay) {
    setTimeout(() => {
      overlay.classList.add('hidden');
    }, 300);
  }
}

// ===== STAGGER ANIMATION HELPER =====
function staggerAnimation(elements, delay = 50) {
  elements.forEach((el, index) => {
    setTimeout(() => {
      el.classList.add('animate-fade-in-up');
    }, index * delay);
  });
}

// ===== PARALLAX EFFECT (SUBTLE) =====
function initParallax() {
  const parallaxElements = document.querySelectorAll('[data-parallax]');
  
  window.addEventListener('scroll', () => {
    const scrolled = window.pageYOffset;
    
    parallaxElements.forEach(el => {
      const speed = el.getAttribute('data-parallax') || 0.5;
      const yPos = -(scrolled * speed);
      el.style.transform = `translateY(${yPos}px)`;
    });
  });
}

// ===== INITIALIZE ALL ANIMATIONS =====
function initAnimations() {
  // Initialize scroll animator
  new ScrollAnimator();
  
  // Initialize header scroller
  new HeaderScroller();
  
  // Initialize smooth scroll
  initSmoothScroll();
  
  // Initialize card glow effect
  initCardGlowEffect();
  
  // Initialize button ripple
  initButtonRipple();
  
  // Initialize parallax (if needed)
  // initParallax();
  
  console.log('✨ Animations initialized');
}

// ===== EXPORT FOR USE IN MAIN SCRIPT =====
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    ScrollAnimator,
    HeaderScroller,
    animateChart,
    showLoadingAnimation,
    hideLoadingAnimation,
    staggerAnimation,
    initAnimations
  };
}

// Auto-initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initAnimations);
} else {
  initAnimations();
}

// Fallback: Show all elements after 3 seconds if they're still hidden
setTimeout(() => {
  document.querySelectorAll('[style*="opacity: 0"]').forEach(el => {
    el.style.opacity = '1';
    el.style.transform = 'translateY(0)';
  });
}, 3000);
