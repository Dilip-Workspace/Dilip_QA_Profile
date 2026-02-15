/**
 * SEO Configuration and Analytics Setup
 * This file handles Google Analytics initialization and SEO tracking
 */

// Google Analytics Configuration
window.dataLayer = window.dataLayer || [];

function gtag() {
    dataLayer.push(arguments);
}

// Set Google Analytics ID
gtag('js', new Date());
gtag('config', 'G-390686TPVD', {
    'page_path': window.location.pathname,
    'page_title': document.title
});

// Track page views
function trackPageView(pageName, pageTitle) {
    gtag('event', 'page_view', {
        'page_title': pageTitle,
        'page_path': pageName
    });
}

// Track events
function trackEvent(category, action, label, value) {
    gtag('event', action, {
        'event_category': category,
        'event_label': label,
        'value': value
    });
}

// Track link clicks
document.addEventListener('click', function(event) {
    const link = event.target.closest('a');
    if (link && link.href) {
        if (link.target === '_blank' || link.href.startsWith('http')) {
            trackEvent('outbound', 'click', link.href);
        }
    }
});

// Track form submissions
document.addEventListener('submit', function(event) {
    const form = event.target;
    if (form.id) {
        trackEvent('form', 'submit', form.id);
    }
});

// Track scroll depth
let scrollDepthTracked = {};
window.addEventListener('scroll', function() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const scrollPercent = (scrollTop / docHeight) * 100;

    if (scrollPercent >= 25 && !scrollDepthTracked['25']) {
        trackEvent('engagement', 'scroll_depth', '25%');
        scrollDepthTracked['25'] = true;
    }
    if (scrollPercent >= 50 && !scrollDepthTracked['50']) {
        trackEvent('engagement', 'scroll_depth', '50%');
        scrollDepthTracked['50'] = true;
    }
    if (scrollPercent >= 75 && !scrollDepthTracked['75']) {
        trackEvent('engagement', 'scroll_depth', '75%');
        scrollDepthTracked['75'] = true;
    }
    if (scrollPercent >= 100 && !scrollDepthTracked['100']) {
        trackEvent('engagement', 'scroll_depth', '100%');
        scrollDepthTracked['100'] = true;
    }
});

// Track time on page
let timeOnPage = 0;
setInterval(function() {
    timeOnPage++;
}, 1000);

// Send time on page before leaving
window.addEventListener('beforeunload', function() {
    if (timeOnPage > 0) {
        gtag('event', 'engagement', {
            'event_category': 'user_engagement',
            'event_label': 'time_on_page',
            'value': timeOnPage
        });
    }
});

// Export functions for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        trackPageView: trackPageView,
        trackEvent: trackEvent
    };
}
