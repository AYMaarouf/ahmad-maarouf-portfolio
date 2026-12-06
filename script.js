document.addEventListener('DOMContentLoaded', () => {

    /* ==========================================================================
       LOCALSTORAGE STATE INITIALIZATION
       ========================================================================== */
    const currentTheme = localStorage.getItem('theme') || 'dark';
    const currentAccent = localStorage.getItem('accent') || 'violet';

    document.documentElement.setAttribute('data-theme', currentTheme);
    document.documentElement.setAttribute('data-accent', currentAccent);

    const hero = document.getElementById('hero');
    if (hero && !location.hash && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        try {
            if (!sessionStorage.getItem('portfolio-hero-intro-seen')) {
                sessionStorage.setItem('portfolio-hero-intro-seen', 'true');
                hero.classList.add('play-intro');
            }
        } catch {
            // Keep the hero static when the browser blocks session storage.
        }
    }

    // Sync active states on customizer UI
    const themeBtn = document.getElementById('theme-toggle');
    const accentBtns = document.querySelectorAll('.accent-btn');
    
    accentBtns.forEach(btn => {
        btn.classList.remove('active');
        if (btn.getAttribute('data-accent-val') === currentAccent) {
            btn.classList.add('active');
        }
    });

    /* ==========================================================================
       STYLE CUSTOMIZER TOGGLE & ACCENT SETTER
       ========================================================================== */
    const customizer = document.getElementById('style-customizer');
    const customizerToggle = document.getElementById('customizer-toggle');

    if (customizerToggle && customizer) {
        const setCustomizer = (open) => {
            customizer.classList.toggle('active', open);
            customizerToggle.setAttribute('aria-expanded', String(open));
        };
        customizerToggle.addEventListener('click', () => {
            setCustomizer(!customizer.classList.contains('active'));
        });
        customizer.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && customizer.classList.contains('active')) {
                setCustomizer(false);
                customizerToggle.focus();
            }
        });

        // Close customizer if clicking outside
        document.addEventListener('click', (e) => {
            if (!customizer.contains(e.target) && customizer.classList.contains('active')) {
                setCustomizer(false);
            }
        });
    }

    // Set Accent Color Dynamic Change
    accentBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            accentBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const selectedAccent = btn.getAttribute('data-accent-val');
            document.documentElement.setAttribute('data-accent', selectedAccent);
            localStorage.setItem('accent', selectedAccent);
        });
    });

    /* ==========================================================================
       LIGHT & DARK THEME TOGGLE
       ========================================================================== */
    if (themeBtn) {
        themeBtn.addEventListener('click', () => {
            const currentThemeState = document.documentElement.getAttribute('data-theme');
            let newTheme = 'dark';
            if (currentThemeState === 'dark') {
                newTheme = 'light';
            }
            document.documentElement.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);
        });
    }

    /* ==========================================================================
       SCROLL PERFORMANCE: PROGRESS BAR & NAV HIGHLIGHT
       ========================================================================== */
    const progressBar = document.getElementById('scroll-progress');
    const header = document.querySelector('.header');
    const navLinks = document.querySelectorAll('#navbar .nav-link');
    const sections = Array.from(navLinks, link => document.getElementById(link.hash.slice(1))).filter(Boolean);

    const syncScrollState = () => {
        // 1. Scroll Progress Bar
        const windowHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        if (progressBar && windowHeight > 0) {
            const scrollPercentage = (window.scrollY / windowHeight) * 100;
            progressBar.style.width = scrollPercentage + '%';
        }

        // 2. Sticky Header shadow
        header?.classList.toggle('scrolled', window.scrollY > 50);

        // 3. Navigation link highlighting based on active section
        const scrollPadding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
        // The last section can be visible even when the page ends before its anchor reaches the top.
        const atBottom = windowHeight > 0 && window.scrollY >= windowHeight - 2;
        const currentSection = atBottom
            ? sections.at(-1)
            : sections.findLast(section => section.getBoundingClientRect().top <= scrollPadding + 2) || sections[0];

        navLinks.forEach(link => {
            const active = link.hash === `#${currentSection?.id}`;
            link.classList.toggle('active', active);
            if (active) link.setAttribute('aria-current', 'location');
            else link.removeAttribute('aria-current');
        });
    };
    window.addEventListener('scroll', syncScrollState, { passive: true });
    window.addEventListener('resize', syncScrollState);
    syncScrollState();

    /* ==========================================================================
       MOBILE MENU HAMBURGER NAVIGATION
       ========================================================================== */
    const menuToggle = document.getElementById('menu-toggle');
    const navbar = document.getElementById('navbar');

    if (menuToggle && navbar) {
        menuToggle.addEventListener('click', () => {
            menuToggle.classList.toggle('active');
            menuToggle.setAttribute('aria-expanded', String(navbar.classList.toggle('active')));
        });

        // Close mobile navbar on navLink click
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                menuToggle.classList.remove('active');
                navbar.classList.remove('active');
                menuToggle.setAttribute('aria-expanded', 'false');
            });
        });
    }

    /* ==========================================================================
       INTERACTIVE EXPERIENCE & EDUCATION TIMELINE SWITCHER
       ========================================================================== */
    const tabButtons = document.querySelectorAll('.tab-btn');
    const timelines = {
        work: document.getElementById('work-tab'),
        education: document.getElementById('education-tab')
    };

    tabButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            tabButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const tabTarget = btn.getAttribute('data-tab');
            Object.keys(timelines).forEach(key => {
                if (key === tabTarget) {
                    timelines[key].classList.add('active');
                } else {
                    timelines[key].classList.remove('active');
                }
            });
        });
    });

    // Expandable timeline detail drawer
    const detailToggles = document.querySelectorAll('.btn-detail-toggle');

    detailToggles.forEach(toggle => {
        toggle.addEventListener('click', () => {
            const card = toggle.closest('.timeline-content');
            const detailsList = card.querySelector('.timeline-details');
            
            if (detailsList) {
                const isVisible = detailsList.classList.contains('visible');
                detailsList.classList.toggle('visible');
                
                if (isVisible) {
                    toggle.textContent = 'Show Details';
                } else {
                    toggle.textContent = 'Hide Details';
                }
            }
        });
    });

    /* ==========================================================================
       PROJECT CARD GALLERY INTERACTIVE FILTER
       ========================================================================== */
    const filterBtns = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('.project-card');

    filterBtns.forEach(button => {
        button.addEventListener('click', () => {
            filterBtns.forEach(filter => {
                const selected = filter === button;
                filter.classList.toggle('active', selected);
                filter.setAttribute('aria-pressed', String(selected));
            });

            projectCards.forEach(card => {
                const show = button.dataset.filter === 'all' || card.dataset.category === button.dataset.filter;
                const entering = card.hidden && show;
                card.hidden = !show;
                card.classList.toggle('show', entering);
            });
        });
    });

    /* ==========================================================================
       INTERSECTION OBSERVER SCROLL ENTRANCE REVEAL
       ========================================================================== */
    const scrollRevealElements = document.querySelectorAll('.scroll-reveal');

    if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('active');
                    // Once revealed, no need to track again
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.06,
            rootMargin: '0px 0px -12px 0px'
        });

        scrollRevealElements.forEach(el => {
            if (el.getBoundingClientRect().top >= window.innerHeight) el.classList.add('will-reveal');
            revealObserver.observe(el);
        });
    } else {
        // Fallback if browser doesn't support IntersectionObserver
        scrollRevealElements.forEach(el => el.classList.add('active'));
    }

    /* ==========================================================================
       CONTACT FORM — EMAILJS (Gmail SMTP, no backend, no Outlook, no mailto)
       ============================================================
       ONE-TIME SETUP (5 minutes):

       STEP 1 — Create free account:
         → Go to https://www.emailjs.com and click "Sign Up Free"
         → Sign up using ahmanato789@gmail.com

       STEP 2 — Add Gmail as email service:
         → Dashboard → "Email Services" → "Add New Service"
         → Choose "Gmail" → Connect ahmanato789@gmail.com → Save
         → Copy the SERVICE ID shown (e.g. "service_abc123") → paste below

       STEP 3 — Create an email template:
         → Dashboard → "Email Templates" → "Create New Template"
         → Set "To Email" field to: ahmanato789@gmail.com
         → In the template body use these variables:
            From: {{from_name}} ({{from_email}})
            Subject: {{subject}}
            Message: {{message}}
         → Click Save → Copy the TEMPLATE ID → paste below

       STEP 4 — Get your Public Key:
         → Top-right menu → Account → "API Keys" tab
         → Copy the PUBLIC KEY → paste below

       STEP 5 — Save script.js. Done! Emails go straight to your Gmail inbox.
       ============================================================ */

    const EMAILJS_SERVICE_ID  = 'service_qzmtu62';   // e.g. 'service_abc123'
    const EMAILJS_TEMPLATE_ID = 'template_m924ab6';  // e.g. 'template_xyz456'
    const EMAILJS_PUBLIC_KEY  = 'IzyxDydnekyChTeHi';   // e.g. 'aBcDeFgHiJkLmNoP'

    // Initialize EmailJS
    if (typeof emailjs !== 'undefined') {
        emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY });
    }

    const contactForm    = document.getElementById('contact-form');
    const submitBtn      = document.getElementById('form-submit-btn');
    const feedbackBanner = document.getElementById('form-feedback');

    if (contactForm && submitBtn && feedbackBanner) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            // Client-side validation
            const nameVal    = document.getElementById('name').value.trim();
            const emailVal   = document.getElementById('email').value.trim();
            const subjectVal = document.getElementById('subject').value.trim();
            const messageVal = document.getElementById('message').value.trim();

            if (!nameVal || !emailVal || !subjectVal || !messageVal) {
                feedbackBanner.textContent = '⚠️ Please fill in all fields before sending.';
                feedbackBanner.className = 'form-feedback error';
                return;
            }

            // Show loading spinner
            const btnText    = submitBtn.querySelector('.btn-text');
            const btnSpinner = submitBtn.querySelector('.btn-spinner');
            btnText.classList.add('hidden');
            btnSpinner.classList.remove('hidden');
            submitBtn.disabled = true;
            feedbackBanner.className = 'form-feedback hidden';

            // Check if EmailJS keys have been filled in
            const isConfigured = !EMAILJS_PUBLIC_KEY.startsWith('YOUR_');

            if (!isConfigured || typeof emailjs === 'undefined') {
                btnText.classList.remove('hidden');
                btnSpinner.classList.add('hidden');
                submitBtn.disabled = false;
                feedbackBanner.innerHTML =
                    '⚙️ Email sending not activated yet. ' +
                    'Complete the 5-step EmailJS setup in <code>script.js</code> — ' +
                    'or reach Ahmad directly at <strong>ahmanato789@gmail.com</strong>.';
                feedbackBanner.className = 'form-feedback error';
                return;
            }

            try {
                await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, {
                    from_name:  nameVal,
                    from_email: emailVal,
                    subject:    subjectVal,
                    message:    messageVal,
                    reply_to:   emailVal,
                });

                btnText.classList.remove('hidden');
                btnSpinner.classList.add('hidden');
                submitBtn.disabled = false;
                feedbackBanner.textContent =
                    `✅ Message sent! Thanks ${nameVal} — I'll get back to you at ${emailVal} shortly.`;
                feedbackBanner.className = 'form-feedback success';
                contactForm.reset();

            } catch (error) {
                btnText.classList.remove('hidden');
                btnSpinner.classList.add('hidden');
                submitBtn.disabled = false;
                feedbackBanner.textContent =
                    `❌ Failed to send (${error.text || 'network error'}). Please email ahmanato789@gmail.com directly.`;
                feedbackBanner.className = 'form-feedback error';
            }
        });
    }
});
