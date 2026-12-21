/* ==========================================================================
       RAHILA HASSAN — INTERACTIVE 3D PORTFOLIO ENGINE (VANILLA ES6+)
       ========================================================================== */
    document.addEventListener('DOMContentLoaded', () => {
      // Initialize Lucide icons
      if (window.lucide) {
        lucide.createIcons();
      }

      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

      /* ------------------------------------------------------------------------
         1. CUSTOM ANIMATED CURSOR (DESKTOP ONLY)
         ------------------------------------------------------------------------ */
      const cursorDot = document.getElementById('cursorDot');
      const cursorRing = document.getElementById('cursorRing');

      if (isFinePointer && !prefersReducedMotion && cursorDot && cursorRing) {
        let mouseX = window.innerWidth / 2;
        let mouseY = window.innerHeight / 2;
        let ringX = mouseX;
        let ringY = mouseY;

        window.addEventListener('mousemove', (e) => {
          mouseX = e.clientX;
          mouseY = e.clientY;
          cursorDot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;
        }, { passive: true });

        const renderCursorRing = () => {
          ringX += (mouseX - ringX) * 0.16;
          ringY += (mouseY - ringY) * 0.16;
          cursorRing.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
          requestAnimationFrame(renderCursorRing);
        };
        requestAnimationFrame(renderCursorRing);

        // Expand ring over interactive elements
        document.querySelectorAll('.interactive-hover, a, button').forEach((el) => {
          el.addEventListener('mouseenter', () => cursorRing.classList.add('is-hovering'));
          el.addEventListener('mouseleave', () => cursorRing.classList.remove('is-hovering'));
        });
      }

      /* ------------------------------------------------------------------------
         2. TOP SCROLL PROGRESS BAR, NAVBAR STATE & BACK-TO-TOP BUTTON
         ------------------------------------------------------------------------ */
      const scrollProgressBar = document.getElementById('scrollProgressBar');
      const navbar = document.getElementById('navbar');
      const backToTopBtn = document.getElementById('backToTopBtn');

      const updateScrollChrome = () => {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;

        if (scrollProgressBar) {
          scrollProgressBar.style.width = `${Math.min(100, Math.max(0, progress))}%`;
        }

        if (navbar) {
          navbar.classList.toggle('scrolled', scrollTop > 40);
        }

        if (backToTopBtn) {
          backToTopBtn.classList.toggle('visible', scrollTop > 480);
        }
      };

      window.addEventListener('scroll', updateScrollChrome, { passive: true });
      updateScrollChrome();

      if (backToTopBtn) {
        backToTopBtn.addEventListener('click', () => {
          window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        });
      }

      /* ------------------------------------------------------------------------
         3. MOBILE DRAWER & ACTIVE SECTION HIGHLIGHTING
         ------------------------------------------------------------------------ */
      const openMobileMenu = document.getElementById('openMobileMenu');
      const closeMobileMenu = document.getElementById('closeMobileMenu');
      const mobileDrawer = document.getElementById('mobileDrawer');
      const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');
      const desktopNavLinks = document.querySelectorAll('.nav-link');

      const toggleDrawer = (open) => {
        if (!mobileDrawer) return;
        mobileDrawer.classList.toggle('open', open);
        mobileDrawer.setAttribute('aria-hidden', String(!open));
        if (openMobileMenu) openMobileMenu.setAttribute('aria-expanded', String(open));
      };

      if (openMobileMenu) openMobileMenu.addEventListener('click', () => toggleDrawer(true));
      if (closeMobileMenu) closeMobileMenu.addEventListener('click', () => toggleDrawer(false));
      if (mobileDrawer) {
        mobileDrawer.addEventListener('click', (e) => {
          if (e.target === mobileDrawer) toggleDrawer(false);
        });
      }
      mobileNavLinks.forEach((link) => {
        link.addEventListener('click', () => toggleDrawer(false));
      });

      // Highlight active navigation link via IntersectionObserver
      const sections = document.querySelectorAll('main section[id]');
      const sectionObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const id = entry.target.getAttribute('id');
              desktopNavLinks.forEach((link) => {
                link.classList.toggle('active', link.dataset.section === id);
              });
              mobileNavLinks.forEach((link) => {
                link.classList.toggle('active', link.dataset.section === id);
              });
            }
          });
        },
        { rootMargin: '-35% 0px -45% 0px', threshold: 0.05 }
      );

      sections.forEach((sec) => sectionObserver.observe(sec));

      /* ------------------------------------------------------------------------
         4. INTERSECTION OBSERVER FOR SCROLL REVEALS
         ------------------------------------------------------------------------ */
      const revealElements = document.querySelectorAll('.reveal-up');
      const revealObserver = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.14, rootMargin: '0px 0px -40px 0px' }
      );

      revealElements.forEach((el) => revealObserver.observe(el));

      /* ------------------------------------------------------------------------
         5. 3D HERO PROFILE PARALLAX & AMBIENT ORB MOUSE RESPONSE
         ------------------------------------------------------------------------ */
      const profile3dCard = document.getElementById('profile3dCard');
      const heroVisualStage = document.getElementById('heroVisualStage');
      const ambientOrbs = document.querySelectorAll('.orb-3d');

      if (isFinePointer && !prefersReducedMotion) {
        if (heroVisualStage && profile3dCard) {
          heroVisualStage.addEventListener('mousemove', (e) => {
            const rect = heroVisualStage.getBoundingClientRect();
            const normX = (e.clientX - rect.left) / rect.width - 0.5;
            const normY = (e.clientY - rect.top) / rect.height - 0.5;

            const rotateY = normX * 22;
            const rotateX = -normY * 22;

            profile3dCard.style.transform = `rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateZ(12px)`;
          });

          heroVisualStage.addEventListener('mouseleave', () => {
            profile3dCard.style.transform = 'rotateX(0deg) rotateY(0deg) translateZ(0px)';
          });
        }

        // Subtle global parallax on ambient spheres
        window.addEventListener('mousemove', (e) => {
          const offsetX = e.clientX - window.innerWidth / 2;
          const offsetY = e.clientY - window.innerHeight / 2;

          ambientOrbs.forEach((orb) => {
            const speed = parseFloat(orb.dataset.parallaxSpeed || '0.02');
            orb.style.marginLeft = `${(offsetX * speed).toFixed(1)}px`;
            orb.style.marginTop = `${(offsetY * speed).toFixed(1)}px`;
          });
        }, { passive: true });
      }

      /* ------------------------------------------------------------------------
         6. SKILLS SECTION — 3D TILT CARDS WITH DYNAMIC LIGHT SHEEN
         ------------------------------------------------------------------------ */
      const tiltCards = document.querySelectorAll('.tilt-card');

      if (isFinePointer && !prefersReducedMotion) {
        tiltCards.forEach((card) => {
          card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            const normX = x / rect.width - 0.5;
            const normY = y / rect.height - 0.5;

            const rotateY = normX * 14;
            const rotateX = -normY * 14;

            card.style.setProperty('--mouse-x', `${x}px`);
            card.style.setProperty('--mouse-y', `${y}px`);
            card.style.transform = `rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-6px)`;
          });

          card.addEventListener('mouseleave', () => {
            card.style.transform = 'rotateX(0deg) rotateY(0deg) translateY(0px)';
          });
        });
      }

      /* ------------------------------------------------------------------------
         7. PROJECTS SECTION — STICKY SCROLL-BASED 3D PRESENTATION ENGINE
         ------------------------------------------------------------------------ */
      const projectsTrack = document.getElementById('projectsScrollTrack');
      const projectSlides = Array.from(document.querySelectorAll('.project-3d-slide'));
      const stepButtons = Array.from(document.querySelectorAll('.project-step-btn'));

      // Smooth cubic ease-in-out helper for organic, overlap-friendly motion
      const easeInOutCubic = (t) =>
        t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

      const updateProject3DStage = () => {
        if (!projectsTrack || projectSlides.length === 0) return;

        // On narrow screens or reduced motion, CSS handles clean vertical stacked cards
        if (window.innerWidth <= 900 || prefersReducedMotion) {
          projectSlides.forEach((slide) => {
            slide.style.transform = '';
            slide.style.opacity = '';
            slide.style.visibility = 'visible';
            slide.style.pointerEvents = 'auto';
          });
          return;
        }

        const trackRect = projectsTrack.getBoundingClientRect();
        const scrollableDistance = trackRect.height - window.innerHeight;
        if (scrollableDistance <= 0) return;

        // Normalized scroll progress across the 400vh sticky runway [0, 1]
        const rawProgress = -trackRect.top / scrollableDistance;
        const progress = Math.min(1, Math.max(0, rawProgress));

        const totalSlides = projectSlides.length;
        // Map progress [0, 1] smoothly across slides [0, 1, 2] (centers at 0, 0.5, 1.0)
        const continuousIndex = progress * (totalSlides - 1);
        const activeRounded = Math.round(continuousIndex);

        stepButtons.forEach((btn, idx) => {
          btn.classList.toggle('active', idx === activeRounded);
        });

        projectSlides.forEach((slide, index) => {
          // diff > 0: upcoming card below/behind; diff < 0: outgoing card above/behind
          const diff = index - continuousIndex;
          const absDiff = Math.abs(diff);

          // Keep overlapping neighbors visible up to 1.35 slide distance so there is never a blank gap
          if (absDiff > 1.35) {
            slide.style.opacity = '0';
            slide.style.visibility = 'hidden';
            slide.style.pointerEvents = 'none';
            return;
          }

          slide.style.visibility = 'visible';

          // Normalize distance [0, 1.35] -> [0, 1] and apply smooth cubic curve
          const norm = Math.min(1, absDiff / 1.15);
          const eased = easeInOutCubic(norm);

          let translateY = 0;
          let translateZ = 0;
          let rotateX = 0;
          let scale = 1;
          let opacity = 1;

          if (diff >= 0) {
            // Upcoming slide rising smoothly from beneath into center focus
            translateY = eased * 78;
            translateZ = -eased * 130;
            rotateX = -eased * 14;
            scale = 1 - eased * 0.07;
            // Smooth cross-fade: stays bright near center and fades gradually as next card takes over
            opacity = Math.max(0, 1 - Math.pow(Math.min(1, absDiff / 1.08), 1.8));
          } else {
            // Outgoing slide receding smoothly upward and back into depth
            translateY = -eased * 68;
            translateZ = -eased * 170;
            rotateX = eased * 13;
            scale = 1 - eased * 0.09;
            opacity = Math.max(0, 1 - Math.pow(Math.min(1, absDiff / 1.08), 1.8));
          }

          slide.style.transform = `perspective(1400px) translate3d(0, ${translateY.toFixed(2)}px, ${translateZ.toFixed(2)}px) rotateX(${rotateX.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
          slide.style.opacity = opacity.toFixed(3);
          slide.style.zIndex = String(30 - Math.round(absDiff * 12));
          slide.style.pointerEvents = index === activeRounded ? 'auto' : 'none';
        });
      };

      let isTicking = false;
      window.addEventListener('scroll', () => {
        if (!isTicking) {
          requestAnimationFrame(() => {
            updateProject3DStage();
            isTicking = false;
          });
          isTicking = true;
        }
      }, { passive: true });

      window.addEventListener('resize', updateProject3DStage);
      updateProject3DStage();

      // Clickable 01 / 02 / 03 step buttons smoothly scroll to exact center progress (0, 0.5, 1.0)
      stepButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
          const targetIdx = parseInt(btn.dataset.slideTarget || '0', 10);
          const trackRect = projectsTrack.getBoundingClientRect();
          const trackTop = window.scrollY + trackRect.top;
          const scrollableDistance = projectsTrack.offsetHeight - window.innerHeight;
          const targetProgress = projectSlides.length > 1 ? targetIdx / (projectSlides.length - 1) : 0;
          const targetScroll = trackTop + targetProgress * scrollableDistance;

          window.scrollTo({
            top: targetScroll,
            behavior: prefersReducedMotion ? 'auto' : 'smooth',
          });
        });
      });

      /* ------------------------------------------------------------------------
         8. PROJECT PREVIEW MODAL INTERACTIONS
         ------------------------------------------------------------------------ */
      const projectData = [
        {
          badge: 'Project 01 • Brand Website',
          title: 'Luvé Lips Website',
          description:
            'A beauty brand website created for Luvé Lips, my lip gloss brand. It showcases the product collection, customised gloss shades, product details, and a soft, feminine brand identity through a creative web design.',
          tags: ['HTML5', 'CSS3', 'JavaScript'],
        },
        {
          badge: 'Project 02 • Interactive Design',
          title: 'Interactive Flip Cards',
          description:
            'A set of interactive cards built using HTML, CSS, and JavaScript. The cards flip when clicked, including a login and sign-up card that switches between both forms with a smooth flipping effect.',
          tags: ['HTML5', 'CSS3', 'JavaScript'],
        },
        {
          badge: 'Project 03 • Web Interaction',
          title: 'Interactive Navigation Bar',
          description:
            'A website navigation bar enhanced with JavaScript and CSS hover effects. When a visitor moves the pointer over menu items such as Home or About, the text rises slightly to create a more interactive browsing experience.',
          tags: ['HTML5', 'CSS3', 'JavaScript'],
        },
        {
          badge: 'Project 04 • E-commerce website',
          title: 'Shopease',
          description:
            'Its an E-commerce website where we can add different products, make different updates ',
          tags: ['HTML5', 'CSS3', 'JavaScript'],
        },
      ];

      const projectModal = document.getElementById('projectModal');
      const closeProjectModal = document.getElementById('closeProjectModal');
      const modalDoneBtn = document.getElementById('modalDoneBtn');
      const modalProjectBadge = document.getElementById('modalProjectBadge');
      const modalProjectTitle = document.getElementById('modalProjectTitle');
      const modalProjectDesc = document.getElementById('modalProjectDesc');
      const modalProjectTags = document.getElementById('modalProjectTags');

      const openModalWithProject = (id) => {
        const data = projectData[id];
        if (!data || !projectModal) return;

        modalProjectBadge.textContent = data.badge;
        modalProjectTitle.textContent = data.title;
        modalProjectDesc.textContent = data.description;
        modalProjectTags.innerHTML = data.tags
          .map((tag) => `<span class="tech-tag">${tag}</span>`)
          .join('');

        projectModal.classList.add('open');
      };

      const closeModal = () => {
        if (projectModal) projectModal.classList.remove('open');
      };

      document.querySelectorAll('.open-project-modal').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = parseInt(btn.dataset.projectId || '0', 10);
          openModalWithProject(id);
        });
      });

      if (closeProjectModal) closeProjectModal.addEventListener('click', closeModal);
      if (modalDoneBtn) modalDoneBtn.addEventListener('click', closeModal);
      if (projectModal) {
        projectModal.addEventListener('click', (e) => {
          if (e.target === projectModal) closeModal();
        });
      }
      window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeModal();
      });

      /* ------------------------------------------------------------------------
         9. CONTACT COPY-TO-CLIPBOARD & SOCIAL PLACEHOLDER FEEDBACK
         ------------------------------------------------------------------------ */
      const copyEmailBtn = document.getElementById('copyEmailBtn');
      const copyStatusText = document.getElementById('copyStatusText');

      if (copyEmailBtn && copyStatusText) {
        copyEmailBtn.addEventListener('click', () => {
          const email = copyEmailBtn.dataset.email || 'rahila.hassan@example.com';

          // Cross-environment clipboard fallback
          const tempInput = document.createElement('input');
          tempInput.value = email;
          document.body.appendChild(tempInput);
          tempInput.select();
          try {
            document.execCommand('copy');
            copyStatusText.textContent = 'Copied!';
          } catch (err) {
            copyStatusText.textContent = 'Email ready';
          }
          document.body.removeChild(tempInput);

          setTimeout(() => {
            copyStatusText.textContent = 'Click to copy';
          }, 2400);
        });
      }

      document.querySelectorAll('.social-placeholder-link').forEach((link) => {
        link.addEventListener('click', (e) => {
          e.preventDefault();
          const platform = link.dataset.platform || 'Social';
          const labelSpan = link.querySelector('span');
          if (!labelSpan) return;
          const original = labelSpan.textContent;
          labelSpan.textContent = `Add your ${platform} URL in HTML`;
          setTimeout(() => {
            labelSpan.textContent = original;
          }, 2200);
        });
      });
    });
