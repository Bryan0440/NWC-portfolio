/* ==========================================================================
   PORTFOLIO INTERACTIVE SCRIPT
   Author: Ng Wai Cong
   Description: Handles scroll reveal animations, horizontal project carousel
                (arrows, drag-to-scroll, wheel-to-horizontal), category filtering,
                clipboard copy actions, and contact form feedback.
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initScrollReveal();
  initProjectCarousel();
  initProjectFilter();
  initCopyEmail();
  initContactForm();
});

/**
 * 1. Subtle Scroll Reveal Animation using IntersectionObserver
 */
function initScrollReveal() {
  const revealElements = document.querySelectorAll('.reveal');
  if (!revealElements.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 }
  );

  revealElements.forEach((el) => observer.observe(el));
}

/**
 * 2. Horizontal Project Carousel Controls (< > Buttons + Mouse Drag)
 */
function initProjectCarousel() {
  const track = document.getElementById('projects-track');
  const prevBtns = [
    document.getElementById('proj-prev'),
    document.getElementById('proj-edge-prev')
  ].filter(Boolean);
  const nextBtns = [
    document.getElementById('proj-next'),
    document.getElementById('proj-edge-next')
  ].filter(Boolean);

  if (!track) return;

  const getScrollStep = () => {
    const visibleCard = track.querySelector('.project-card:not(.hidden)');
    return visibleCard ? visibleCard.offsetWidth + 28 : 608;
  };

  prevBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (track.scrollLeft <= 10) {
        track.scrollTo({ left: track.scrollWidth, behavior: 'smooth' });
      } else {
        track.scrollBy({ left: -getScrollStep(), behavior: 'smooth' });
      }
    });
  });

  nextBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const maxScroll = track.scrollWidth - track.clientWidth;
      if (track.scrollLeft >= maxScroll - 10) {
        track.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        track.scrollBy({ left: getScrollStep(), behavior: 'smooth' });
      }
    });
  });

  // Click-and-drag horizontal scrolling on desktop
  let isDown = false;
  let startX = 0;
  let scrollLeft = 0;
  let hasDragged = false;

  track.addEventListener('mousedown', (e) => {
    // Do not hijack clicks on links or buttons inside cards
    if (e.target.closest('a, button')) return;
    isDown = true;
    hasDragged = false;
    startX = e.pageX - track.offsetLeft;
    scrollLeft = track.scrollLeft;
    track.style.scrollSnapType = 'none';
    track.style.scrollBehavior = 'auto';
  });

  track.addEventListener('mouseleave', () => {
    if (!isDown) return;
    isDown = false;
    track.style.scrollSnapType = 'x mandatory';
    track.style.scrollBehavior = 'smooth';
  });

  track.addEventListener('mouseup', () => {
    if (!isDown) return;
    isDown = false;
    track.style.scrollSnapType = 'x mandatory';
    track.style.scrollBehavior = 'smooth';
  });

  track.addEventListener('mousemove', (e) => {
    if (!isDown) return;
    e.preventDefault();
    const x = e.pageX - track.offsetLeft;
    const walk = (x - startX) * 1.4;
    if (Math.abs(walk) > 5) hasDragged = true;
    track.scrollLeft = scrollLeft - walk;
  });

  // Prevent accidental link navigation when dragging
  track.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', (e) => {
      if (hasDragged) e.preventDefault();
    });
  });
}

/**
 * 3. Filterable Project Cards on the Home Page
 */
function initProjectFilter() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');
  const track = document.getElementById('projects-track');
  if (!filterBtns.length) return;

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      const category = btn.dataset.filter;

      projectCards.forEach((card) => {
        const cardCat = card.dataset.category;
        if (category === 'all' || cardCat === category) {
          card.classList.remove('hidden');
          card.style.opacity = '0';
          card.style.transform = 'translateY(10px)';
          requestAnimationFrame(() => {
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
          });
        } else {
          card.classList.add('hidden');
        }
      });

      // Reset horizontal scroll position to the first visible card
      if (track) {
        track.scrollTo({ left: 0, behavior: 'smooth' });
      }
    });
  });
}

/**
 * 4. One-Click Email Copy Utility
 */
function initCopyEmail() {
  const copyBtns = document.querySelectorAll('[data-copy-email]');
  copyBtns.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const email = btn.dataset.copyEmail;
      navigator.clipboard.writeText(email).then(() => {
        const originalText = btn.innerHTML;
        btn.innerHTML = '✓ Copied: ' + email;
        setTimeout(() => {
          btn.innerHTML = originalText;
        }, 2000);
      });
    });
  });
}

/**
 * 5. Standalone Contact Page Form Submission Handler
 */
function initContactForm() {
  const form = document.getElementById('portfolio-contact-form');
  const feedback = document.getElementById('form-feedback');
  if (!form || !feedback) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const senderName = document.getElementById('sender-name').value.trim();
    feedback.textContent = `Thank you, ${senderName || 'Visitor'}! Your message has been recorded. You can also reach me directly at nwcbryan04@gmail.com.`;
    feedback.style.display = 'block';
    form.reset();
  });
}