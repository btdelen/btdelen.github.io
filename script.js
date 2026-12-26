// ==========================================================================
// Başar Toprak Delen — Layout 1 Split-Screen Runtime
// ==========================================================================

document.addEventListener('DOMContentLoaded', function () {
    initThemeToggle();
    initLanguageToggle();
    initMobileSidebar();
    initImageCarousels();
    initProjectFilters();
    initCVDownload();
    initCopyEmail();
});

// ==========================================================================
// Theme System (Light Warm Stone / Dark Warm Charcoal) with Labeled Pill
// ==========================================================================
function initThemeToggle() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    applyTheme(savedTheme);

    document.querySelectorAll('.js-theme-toggle').forEach(btn => {
        btn.addEventListener('click', function () {
            const current = document.documentElement.getAttribute('data-theme') || 'light';
            const next = current === 'dark' ? 'light' : 'dark';
            localStorage.setItem('theme', next);
            applyTheme(next);
        });
    });
}

function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    document.querySelectorAll('.js-theme-toggle').forEach(btn => {
        const sun = btn.querySelector('.sun-icon');
        const moon = btn.querySelector('.moon-icon');
        const label = btn.querySelector('.js-theme-label');
        if (sun && moon) {
            sun.style.display = theme === 'dark' ? 'block' : 'none';
            moon.style.display = theme === 'dark' ? 'none' : 'block';
        }
        if (label) {
            // Show what clicking will switch to (or current mode clearly): show target mode next to icon
            const key = theme === 'dark' ? 'util.light' : 'util.dark';
            const fallback = theme === 'dark' ? 'Light' : 'Dark';
            label.textContent = t(key, fallback);
        }
    });
}

// ==========================================================================
// Language Toggle (EN / TR)
// ==========================================================================
function initLanguageToggle() {
    const savedLang = localStorage.getItem('preferred-language') || 'en';
    setLanguage(savedLang);
    updateLangButtons(savedLang);

    document.querySelectorAll('.lang-btn').forEach(btn => {
        btn.addEventListener('click', function () {
            const lang = this.dataset.lang;
            localStorage.setItem('preferred-language', lang);
            setLanguage(lang);
            updateLangButtons(lang);
            // Refresh theme pill label in new language
            applyTheme(document.documentElement.getAttribute('data-theme') || 'light');
        });
    });
}

function setLanguage(lang) {
    if (typeof translations === 'undefined' || !translations[lang]) return;

    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.dataset.i18n;
        if (translations[lang][key]) {
            el.textContent = translations[lang][key];
        }
    });

    document.documentElement.lang = lang;
}

function updateLangButtons(activeLang) {
    document.querySelectorAll('.lang-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.lang === activeLang);
    });
}

function t(key, fallback) {
    const lang = localStorage.getItem('preferred-language') || 'en';
    if (typeof translations !== 'undefined' && translations[lang] && translations[lang][key]) {
        return translations[lang][key];
    }
    return fallback;
}

// ==========================================================================
// Mobile Slide-Out Sidebar (<= 980px)
// ==========================================================================
function initMobileSidebar() {
    const menuBtn = document.getElementById('mobile-menu-btn');
    const sidebar = document.getElementById('sidebar');
    if (!menuBtn || !sidebar) return;

    menuBtn.addEventListener('click', function () {
        const isOpen = sidebar.classList.toggle('open');
        this.classList.toggle('active', isOpen);
        document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    sidebar.querySelectorAll('a:not(.cv-btn)').forEach(link => {
        link.addEventListener('click', function () {
            sidebar.classList.remove('open');
            menuBtn.classList.remove('active');
            document.body.style.overflow = '';
        });
    });
}

// ==========================================================================
// Multi-Image Stage Carousels
// ==========================================================================
function initImageCarousels() {
    document.querySelectorAll('.image-carousel').forEach(carousel => {
        const images = carousel.querySelectorAll('.carousel-img');
        const dots = carousel.querySelectorAll('.dot');
        if (images.length <= 1) return;

        let index = 0;
        let timer = null;

        function render() {
            images.forEach((img, i) => img.classList.toggle('active', i === index));
            dots.forEach((dot, i) => dot.classList.toggle('active', i === index));
        }

        function start() {
            stop();
            timer = setInterval(() => {
                index = (index + 1) % images.length;
                render();
            }, 4400);
        }

        function stop() {
            if (timer) clearInterval(timer);
        }

        dots.forEach((dot, i) => {
            dot.addEventListener('click', function (e) {
                e.preventDefault();
                e.stopPropagation();
                index = i;
                render();
                start();
            });
        });

        carousel.addEventListener('mouseenter', stop);
        carousel.addEventListener('mouseleave', start);
        start();
    });
}

// ==========================================================================
// Project Category Filter Tabs
// ==========================================================================
function initProjectFilters() {
    const filterBtns = document.querySelectorAll('.filter-btn[data-filter]');
    const items = document.querySelectorAll('.filter-item[data-category]');
    if (!filterBtns.length || !items.length) return;

    filterBtns.forEach(btn => {
        btn.addEventListener('click', function () {
            const filter = this.dataset.filter;
            filterBtns.forEach(b => b.classList.toggle('active', b === this));

            items.forEach(item => {
                const cats = (item.dataset.category || '').split(/\s+/);
                const show = filter === 'all' || cats.includes(filter);
                item.style.display = show ? '' : 'none';
            });
        });
    });
}

// ==========================================================================
// Smart CV Download (EN -> CV_EN.pdf, TR -> CV_TR.pdf)
// ==========================================================================
function initCVDownload() {
    document.querySelectorAll('.cv-btn').forEach(btn => {
        btn.addEventListener('click', function (e) {
            e.preventDefault();
            const currentLang = localStorage.getItem('preferred-language') || 'en';
            const cvPath = currentLang === 'tr' ? 'assets/cv/CV_TR.pdf' : 'assets/cv/CV_EN.pdf';
            window.open(cvPath, '_blank', 'noopener');
            showToast(t('toast.cv', 'Opening PDF resume...'));
        });
    });
}

// ==========================================================================
// Copy Email Helper
// ==========================================================================
function initCopyEmail() {
    document.querySelectorAll('.copy-email-btn').forEach(btn => {
        btn.addEventListener('click', function (e) {
            e.preventDefault();
            const email = this.dataset.email || 'toprakdelen0@gmail.com';
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(email).then(() => {
                    showToast(t('toast.copied', 'Email copied to clipboard'));
                });
            } else {
                window.location.href = 'mailto:' + email;
            }
        });
    });
}

function showToast(message) {
    const existing = document.querySelector('.btd-toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.className = 'btd-toast';
    toast.textContent = message;
    document.body.appendChild(toast);

    setTimeout(() => {
        toast.remove();
    }, 2800);
}
