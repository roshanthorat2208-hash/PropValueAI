/**
 * PropValueAI — Interactive Frontend Controller
 * Modern 3D Real Estate Valuation Interface (White & Blue Edition)
 * Author: Frontend Team
 */

document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  /* --------------------------------------------------------------------------
     1. Navigation & Header Behavior
     -------------------------------------------------------------------------- */
  const navbar = document.getElementById('navbar');
  const mobileToggle = document.getElementById('mobileNavToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const navLinks = document.querySelectorAll('.nav-link, .mobile-nav-link');

  // Sticky Navbar on Scroll
  const handleScroll = () => {
    if (window.scrollY > 40) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  };
  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  // Mobile Menu Toggle
  if (mobileToggle && mobileDrawer) {
    mobileToggle.addEventListener('click', () => {
      const isOpen = mobileDrawer.classList.toggle('open');
      mobileToggle.innerHTML = isOpen 
        ? '<i class="fas fa-times"></i>' 
        : '<i class="fas fa-bars"></i>';
      mobileToggle.setAttribute('aria-expanded', isOpen);
    });

    // Close mobile drawer when clicking a link
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        mobileDrawer.classList.remove('open');
        if (mobileToggle) {
          mobileToggle.innerHTML = '<i class="fas fa-bars"></i>';
          mobileToggle.setAttribute('aria-expanded', 'false');
        }
      });
    });
  }

  /* --------------------------------------------------------------------------
     2. Interactive 3D Tilt on Floating House Stage
     -------------------------------------------------------------------------- */
  const heroStage = document.getElementById('heroVisualStage');
  const houseWrapper = document.getElementById('house3dWrapper');

  if (heroStage && houseWrapper) {
    let mouseX = 0;
    let mouseY = 0;
    let currentX = 0;
    let currentY = 0;
    let isHovering = false;

    heroStage.addEventListener('mouseenter', () => {
      isHovering = true;
    });

    heroStage.addEventListener('mousemove', (e) => {
      const rect = heroStage.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      // Normalize offsets between -1 and 1
      mouseX = (e.clientX - centerX) / (rect.width / 2);
      mouseY = (e.clientY - centerY) / (rect.height / 2);
    });

    heroStage.addEventListener('mouseleave', () => {
      isHovering = false;
      mouseX = 0;
      mouseY = 0;
    });

    // Smooth physics loop using requestAnimationFrame
    const animate3DHouse = () => {
      // Lerp (Linear interpolation) for buttery smoothness
      const damping = isHovering ? 0.08 : 0.04;
      currentX += (mouseX - currentX) * damping;
      currentY += (mouseY - currentY) * damping;

      const tiltX = -currentY * 16; // Max 16 deg pitch
      const tiltY = currentX * 20;  // Max 20 deg yaw

      houseWrapper.style.transform = `perspective(1000px) rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg)`;
      requestAnimationFrame(animate3DHouse);
    };

    requestAnimationFrame(animate3DHouse);
  }

  /* --------------------------------------------------------------------------
     3. Form Field Interactive Enhancements
     -------------------------------------------------------------------------- */
  const areaInput = document.getElementById('areaInput');
  const quickAreaBtns = document.querySelectorAll('.quick-tag-btn');

  // Quick Area preset click handlers
  quickAreaBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const val = btn.getAttribute('data-value');
      if (areaInput && val) {
        areaInput.value = val;
        areaInput.focus();
        // Trigger subtle flash animation in theme blue
        areaInput.style.borderColor = 'var(--primary-blue)';
        setTimeout(() => {
          areaInput.style.borderColor = '';
        }, 400);
      }
    });
  });

  // Stepper inputs (e.g. Floors)
  const stepperBoxes = document.querySelectorAll('.stepper-box');
  stepperBoxes.forEach(box => {
    const decBtn = box.querySelector('.stepper-btn.decrement');
    const incBtn = box.querySelector('.stepper-btn.increment');
    const input = box.querySelector('.stepper-input');

    if (decBtn && incBtn && input) {
      decBtn.addEventListener('click', (e) => {
        e.preventDefault();
        const min = parseInt(input.getAttribute('min') || '1', 10);
        let curr = parseInt(input.value || min, 10);
        if (curr > min) {
          input.value = curr - 1;
        }
      });

      incBtn.addEventListener('click', (e) => {
        e.preventDefault();
        const max = parseInt(input.getAttribute('max') || '20', 10);
        let curr = parseInt(input.value || 1, 10);
        if (curr < max) {
          input.value = curr + 1;
        }
      });
    }
  });

  /* --------------------------------------------------------------------------
     4. Form Submission Handling (Ready for Flask Route)
     -------------------------------------------------------------------------- */
  const predictionForm = document.getElementById('predictionForm');
  const calculateBtn = document.getElementById('calculateBtn');

  if (predictionForm && calculateBtn) {
    predictionForm.addEventListener('submit', (e) => {
      // Validate form fields
      if (!predictionForm.checkValidity()) {
        return; // Native HTML5 validation will prompt user
      }

      // Enter visual loading state on submit
      calculateBtn.classList.add('loading');
      calculateBtn.setAttribute('disabled', 'true');
      
      const btnText = calculateBtn.querySelector('.btn-text-default');
      const btnLoading = calculateBtn.querySelector('.btn-text-loading');
      
      if (btnText && btnLoading) {
        btnText.style.display = 'none';
        btnLoading.style.display = 'inline-flex';
      }

      // Allow natural POST submission to Flask endpoint
    });
  }

  /* --------------------------------------------------------------------------
     5. Prediction Result Auto-Scroll & Recalculate
     -------------------------------------------------------------------------- */
  const resultCard = document.getElementById('predictionResultDisplay');
  const isResultActive = document.querySelector('.result-card.active-result');

  // If a prediction result was rendered by Flask, smoothly bring it into view
  if (isResultActive && resultCard) {
    setTimeout(() => {
      resultCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 300);
  }

  // Recalculate Button (Smoothly focus on form)
  const recalculateBtn = document.getElementById('recalculateBtn');
  if (recalculateBtn) {
    recalculateBtn.addEventListener('click', () => {
      const firstInput = document.getElementById('locationInput') || areaInput;
      if (firstInput) {
        firstInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
        firstInput.focus();
      }
    });
  }

  // Print Report Action
  const printReportBtn = document.getElementById('printReportBtn');
  if (printReportBtn) {
    printReportBtn.addEventListener('click', () => {
      window.print();
    });
  }

  /* --------------------------------------------------------------------------
     6. Ambient Particle Constellation Canvas (Eye-Friendly Blue & Sky)
     -------------------------------------------------------------------------- */
  const canvas = document.getElementById('particleCanvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let width = canvas.width = window.innerWidth;
    let height = canvas.height = window.innerHeight;

    let particles = [];
    const maxParticles = Math.min(Math.floor(window.innerWidth / 24), 55);

    class Particle {
      constructor() {
        this.reset();
      }

      reset() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.vx = (Math.random() - 0.5) * 0.45;
        this.vy = (Math.random() - 0.5) * 0.45;
        this.radius = Math.random() * 1.8 + 0.8;
        this.color = Math.random() > 0.5 ? 'rgba(37, 99, 235, ' : 'rgba(14, 165, 233, ';
        this.alpha = Math.random() * 0.35 + 0.15;
      }

      update() {
        this.x += this.vx;
        this.y += this.vy;

        if (this.x < 0 || this.x > width) this.vx *= -1;
        if (this.y < 0 || this.y > height) this.vy *= -1;
      }

      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = this.color + this.alpha + ')';
        ctx.fill();
      }
    }

    const initParticles = () => {
      particles = [];
      for (let i = 0; i < maxParticles; i++) {
        particles.push(new Particle());
      }
    };

    const drawLines = () => {
      const maxDistance = 140;
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < maxDistance) {
            const lineAlpha = (1 - dist / maxDistance) * 0.15;
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(37, 99, 235, ${lineAlpha * 0.6})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      }
    };

    let animationFrameId;
    const renderLoop = () => {
      ctx.clearRect(0, 0, width, height);
      
      for (let i = 0; i < particles.length; i++) {
        particles[i].update();
        particles[i].draw();
      }
      
      drawLines();
      animationFrameId = requestAnimationFrame(renderLoop);
    };

    window.addEventListener('resize', () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      initParticles();
    }, { passive: true });

    initParticles();
    renderLoop();
  }
});
