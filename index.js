/* ============================================================
   OSAKA — INTERACTIVE SCRIPT
   · Sticky header · Active nav spy · Menu filters
   · Dish detail overlay + staggered ingredient animation
   · Reservation modal · Mobile nav drawer + backdrop
   · Scroll reveal
============================================================ */

document.addEventListener('DOMContentLoaded', () => {

    /* ──────────────────────────────────────────────
       1. STICKY HEADER
    ────────────────────────────────────────────── */
    const header = document.getElementById('main-header');
    const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 50);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll(); // Run once on load


    /* ──────────────────────────────────────────────
       2. ACTIVE SECTION NAV SPY
    ────────────────────────────────────────────── */
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('section[id]');

    const spyObserver = new IntersectionObserver(entries => {
        entries.forEach(e => {
            if (e.isIntersecting) {
                navLinks.forEach(link => {
                    link.classList.toggle('active', link.getAttribute('href') === `#${e.target.id}`);
                });
            }
        });
    }, { rootMargin: '-20% 0px -55% 0px' });

    sections.forEach(s => spyObserver.observe(s));


    /* ──────────────────────────────────────────────
       3. MOBILE NAVIGATION DRAWER
    ────────────────────────────────────────────── */
    const menuToggle  = document.getElementById('menu-toggle');
    const navMenu     = document.getElementById('nav-menu');
    const navBackdrop = document.getElementById('nav-backdrop');

    const openMobileNav = () => {
        navMenu.classList.add('open');
        navBackdrop.classList.add('show');
        menuToggle.classList.add('open');
        menuToggle.setAttribute('aria-expanded', 'true');
        document.body.style.overflow = 'hidden';
        // Show backdrop div
        navBackdrop.style.display = 'block';
    };

    const closeMobileNav = () => {
        navMenu.classList.remove('open');
        navBackdrop.classList.remove('show');
        menuToggle.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
        setTimeout(() => { navBackdrop.style.display = ''; }, 350);
    };

    menuToggle.addEventListener('click', () => {
        navMenu.classList.contains('open') ? closeMobileNav() : openMobileNav();
    });

    // Close when clicking backdrop or a nav link
    navBackdrop.addEventListener('click', closeMobileNav);
    navLinks.forEach(link => link.addEventListener('click', closeMobileNav));


    /* ──────────────────────────────────────────────
       4. MENU FILTER SYSTEM (with staggered fade)
    ────────────────────────────────────────────── */
    const filterBtns = document.querySelectorAll('.filter-btn');
    const menuCards  = document.querySelectorAll('.menu-card');

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const filter = btn.dataset.filter;
            let visibleIndex = 0;

            menuCards.forEach(card => {
                const match = filter === 'all' || card.dataset.category === filter;
                if (match) {
                    card.classList.remove('hidden');
                    card.style.opacity    = '0';
                    card.style.transform  = 'translateY(12px)';
                    card.style.transition = 'none';
                    const delay = visibleIndex * 50;
                    setTimeout(() => {
                        card.style.transition = 'opacity .4s ease, transform .4s ease';
                        card.style.opacity    = '1';
                        card.style.transform  = 'translateY(0)';
                    }, delay + 20);
                    visibleIndex++;
                } else {
                    card.classList.add('hidden');
                }
            });
        });
    });


    /* ──────────────────────────────────────────────
       5. DISH DETAIL OVERLAY — Ingredient Animation
    ────────────────────────────────────────────── */
    const dishOverlay = document.getElementById('dish-overlay');
    const dishBg      = document.getElementById('dish-overlay-bg');
    const dishClose   = document.getElementById('dish-close');
    const dishImg     = document.getElementById('dish-detail-img');
    const dishPrice   = document.getElementById('dish-price-badge');
    const dishTag     = document.getElementById('dish-detail-tag');
    const dishTitle   = document.getElementById('dish-detail-title');
    const dishDesc    = document.getElementById('dish-detail-desc');
    const dishPrep    = document.getElementById('dish-prep-text');
    const ingList     = document.getElementById('ingredients-list');
    const dishReserve = document.getElementById('dish-reserve-btn');
    const dishPanel   = document.getElementById('dish-overlay-panel');

    const openDishOverlay = (card) => {
        // Populate
        dishImg.src           = card.dataset.img || '';
        dishImg.alt           = card.dataset.dish || '';
        dishPrice.textContent = card.dataset.price || '';
        dishTag.textContent   = card.dataset.tag   || '';
        dishTitle.textContent = card.dataset.dish  || '';
        dishDesc.textContent  = card.dataset.desc  || '';
        dishPrep.textContent  = card.dataset.prep  || '';

        // Build ingredient items (reset)
        ingList.innerHTML = '';
        const ingredients = (card.dataset.ingredients || '').split('|').filter(Boolean);
        ingredients.forEach(ing => {
            const li = document.createElement('li');
            li.textContent = ing.trim();
            ingList.appendChild(li);
        });

        // Open
        dishOverlay.classList.add('open');
        document.body.style.overflow = 'hidden';
        dishPanel.scrollTop = 0;

        // Staggered ingredient animation
        const items = ingList.querySelectorAll('li');
        items.forEach((item, i) => {
            setTimeout(() => item.classList.add('visible'), 380 + i * 85);
        });
    };

    const closeDishOverlay = () => {
        dishOverlay.classList.remove('open');
        document.body.style.overflow = '';
        setTimeout(() => {
            ingList.querySelectorAll('li').forEach(li => li.classList.remove('visible'));
        }, 500);
    };

    // Card click opens overlay
    menuCards.forEach(card => {
        card.addEventListener('click', () => openDishOverlay(card));
    });

    dishClose.addEventListener('click', closeDishOverlay);
    dishBg.addEventListener('click', closeDishOverlay);

    // "Reservar para probar" → close overlay → open modal
    dishReserve.addEventListener('click', () => {
        closeDishOverlay();
        setTimeout(openModal, 320);
    });

    // ESC key
    window.addEventListener('keydown', e => {
        if (e.key === 'Escape') {
            if (dishOverlay.classList.contains('open')) {
                closeDishOverlay();
            } else if (reservationModal.classList.contains('open')) {
                closeModal();
            } else if (navMenu.classList.contains('open')) {
                closeMobileNav();
            }
        }
    });

    // Swipe-down to close overlay on mobile (bottom sheet)
    let touchStartY = 0;
    dishPanel.addEventListener('touchstart', e => { touchStartY = e.touches[0].clientY; }, { passive: true });
    dishPanel.addEventListener('touchend', e => {
        const deltaY = e.changedTouches[0].clientY - touchStartY;
        if (deltaY > 80 && dishPanel.scrollTop === 0) closeDishOverlay();
    }, { passive: true });


    /* ──────────────────────────────────────────────
       6. RESERVATION MODAL
    ────────────────────────────────────────────── */
    const reservationModal = document.getElementById('reservation-modal');
    const modalOverlay     = document.getElementById('modal-overlay');
    const modalClose       = document.getElementById('modal-close');
    const reserveForm      = document.getElementById('reservation-form');
    const successState     = document.getElementById('success-state');
    const btnCloseSuccess  = document.getElementById('btn-close-success');

    const openTriggers = [
        document.getElementById('btn-open-reserve-nav'),
        document.getElementById('btn-open-reserve-hero'),
    ];

    const openModal = () => {
        reservationModal.classList.add('open');
        document.body.style.overflow = 'hidden';

        // Pre-set date to tomorrow
        const dateInput = document.getElementById('booking-date');
        if (dateInput && !dateInput.value) {
            const tomorrow = new Date();
            tomorrow.setDate(tomorrow.getDate() + 1);
            const iso = tomorrow.toISOString().split('T')[0];
            dateInput.min   = new Date().toISOString().split('T')[0];
            dateInput.value = iso;
        }
    };

    const closeModal = () => {
        reservationModal.classList.remove('open');
        document.body.style.overflow = '';
        setTimeout(() => {
            reserveForm.classList.remove('hidden');
            successState.classList.remove('active');
            reserveForm.reset();
        }, 400);
    };

    openTriggers.forEach(btn => btn && btn.addEventListener('click', openModal));
    modalClose.addEventListener('click', closeModal);
    modalOverlay.addEventListener('click', closeModal);
    btnCloseSuccess && btnCloseSuccess.addEventListener('click', closeModal);

    // Swipe-down to close modal on mobile
    const modalWrapper = document.querySelector('.modal-wrapper');
    let modalTouchStartY = 0;
    modalWrapper.addEventListener('touchstart', e => { modalTouchStartY = e.touches[0].clientY; }, { passive: true });
    modalWrapper.addEventListener('touchend', e => {
        const deltaY = e.changedTouches[0].clientY - modalTouchStartY;
        if (deltaY > 90 && modalWrapper.scrollTop === 0) closeModal();
    }, { passive: true });

    // Form submission
    reserveForm.addEventListener('submit', e => {
        e.preventDefault();

        const fields = ['booking-name','booking-email','booking-phone','booking-sede','booking-date','booking-time','booking-guests'];
        const allFilled = fields.every(id => document.getElementById(id)?.value?.trim());

        if (!allFilled) {
            shakeModal();
            return;
        }

        // Simulate send → success
        const btn = document.getElementById('btn-submit-reservation');
        if (btn) {
            btn.textContent = 'Enviando…';
            btn.disabled = true;
        }
        setTimeout(() => {
            reserveForm.classList.add('hidden');
            successState.classList.add('active');
        }, 800);
    });

    const shakeModal = () => {
        modalWrapper.style.animation = 'none';
        void modalWrapper.offsetWidth; // reflow
        modalWrapper.style.animation = 'shake .4s ease';
    };

    // Inject shake keyframes
    if (!document.getElementById('osaka-shake-style')) {
        const style = document.createElement('style');
        style.id = 'osaka-shake-style';
        style.textContent = `
            @keyframes shake {
                0%,100%{transform:translateY(0)}
                20%{transform:translateY(0) translateX(-7px)}
                40%{transform:translateY(0) translateX(7px)}
                60%{transform:translateY(0) translateX(-4px)}
                80%{transform:translateY(0) translateX(4px)}
            }
            @media(max-width:480px){
                @keyframes shake{
                    0%,100%{transform:translateY(0)}
                    20%{transform:translateY(-4px)}
                    60%{transform:translateY(4px)}
                }
            }
        `;
        document.head.appendChild(style);
    }


    /* ──────────────────────────────────────────────
       7. SCROLL REVEAL
    ────────────────────────────────────────────── */
    const revealSelectors = [
        '.section-tag', '.section-title', '.section-subtitle',
        '.section-text', '.stats-row', '.menu-card', '.review-card',
        '.chef-quote-card', '.cert', '.footer-col', '.footer-brand',
        '.reviews-rating-bar'
    ];

    revealSelectors.forEach(sel => {
        document.querySelectorAll(sel).forEach(el => {
            el.classList.add('reveal-el');
        });
    });

    const revealObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                setTimeout(() => entry.target.classList.add('visible'), 40);
                revealObserver.unobserve(entry.target);
            }
        });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.05 });

    document.querySelectorAll('.reveal-el').forEach(el => revealObserver.observe(el));

});
