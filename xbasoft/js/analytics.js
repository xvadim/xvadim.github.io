(function () {
    const GA_MEASUREMENT_ID = 'G-9L07ZVRC0C';

    window.dataLayer = window.dataLayer || [];
    function gtag() {
        window.dataLayer.push(arguments);
    }
    window.gtag = gtag;

    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_MEASUREMENT_ID;
    document.head.appendChild(script);

    gtag('js', new Date());
    gtag('config', GA_MEASUREMENT_ID);

    function trackEvent(eventName, params) {
        if (typeof window.gtag === 'function') {
            window.gtag('event', eventName, params);
        }
    }

    document.addEventListener('click', function (e) {
        const target = e.target;
        if (!(target instanceof Element)) return;

        // 1. Main page app card or archive tile clicks
        const appLink = target.closest('a.app-card, a.archive-tile');
        if (appLink) {
            trackEvent('app_card_click', {
                app_path: appLink.getAttribute('href') || '',
                category: appLink.getAttribute('data-category') || 'archive',
                section: appLink.classList.contains('app-card') ? 'featured' : 'archive'
            });
            return;
        }

        // 2. Store badge clicks (Google Play / App Store) on app landing pages
        const storeLink = target.closest('a[href*="play.google.com"], a[href*="apps.apple.com"]');
        if (storeLink) {
            const href = storeLink.getAttribute('href') || '';
            trackEvent('store_badge_click', {
                store: href.includes('apps.apple.com') ? 'app_store' : 'google_play',
                app_page: window.location.pathname
            });
            return;
        }

        // 3. Language switcher clicks
        const langBtn = target.closest('.lang-btn');
        if (langBtn) {
            trackEvent('language_switch', {
                lang: langBtn.getAttribute('data-lang') || '',
                page: window.location.pathname
            });
            return;
        }

        // 4. Category filter clicks on main page
        const filterBtn = target.closest('.filter-btn');
        if (filterBtn) {
            trackEvent('category_filter', {
                filter: filterBtn.getAttribute('data-filter') || ''
            });
        }
    });
})();
