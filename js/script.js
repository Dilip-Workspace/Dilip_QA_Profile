// Theme Toggle
function initTheme() {
    const themeToggle = document.getElementById('theme-toggle');
    const html = document.documentElement;
    const sunIcon = document.getElementById('sun-icon');
    const moonIcon = document.getElementById('moon-icon');

    // Check for saved theme preference or default to 'light'
    const savedTheme = localStorage.getItem('theme') || 'light';
    html.classList.toggle('dark', savedTheme === 'dark');
    updateThemeIcons(savedTheme === 'dark');

    themeToggle.addEventListener('click', () => {
        const isDark = html.classList.toggle('dark');
        localStorage.setItem('theme', isDark ? 'dark' : 'light');
        updateThemeIcons(isDark);
    });

    function updateThemeIcons(isDark) {
        if (isDark) {
            sunIcon.classList.remove('hidden');
            moonIcon.classList.add('hidden');
        } else {
            sunIcon.classList.add('hidden');
            moonIcon.classList.remove('hidden');
        }
    }
}

// Mobile Menu Toggle
function initMobileMenu() {
    const menuToggle = document.getElementById('menu-toggle');
    const mobileMenu = document.getElementById('mobile-menu');

    if (menuToggle && mobileMenu) {
        menuToggle.addEventListener('click', () => {
            mobileMenu.classList.toggle('hidden');
        });

        // Close menu when a link is clicked
        mobileMenu.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                mobileMenu.classList.add('hidden');
            });
        });
    }
}

// Update year in footer
function updateYear() {
    const yearElement = document.getElementById('year');
    if (yearElement) {
        yearElement.textContent = new Date().getFullYear();
    }
}

// Smooth scroll for anchor links
function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (href === '#') return;

            const target = document.querySelector(href);
            if (target) {
                e.preventDefault();
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// Load blog posts on homepage
function loadHomepageBlogPosts() {
    const blogPostsContainer = document.getElementById('blog-posts');
    if (!blogPostsContainer) return;

    // Fetch blog posts list
    fetch('content/blog/index.json')
        .then(response => response.json())
        .then(posts => {
            // Show only 3 latest posts
            const latestPosts = posts.slice(0, 3);
            blogPostsContainer.innerHTML = latestPosts.map(post => `
                <a href="pages/blog-post.html?slug=${post.slug}" class="bg-white dark:bg-slate-800 rounded-xl shadow-md p-6 hover:shadow-lg hover:scale-105 transition cursor-pointer">
                    <div class="text-sm text-gray-500 dark:text-gray-400 mb-2">${new Date(post.date).toLocaleDateString()}</div>
                    <h3 class="text-lg font-semibold mb-2 text-gray-900 dark:text-white">${post.title}</h3>
                    <p class="text-gray-600 dark:text-gray-400 text-sm line-clamp-2">${post.excerpt}</p>
                    <div class="mt-4 flex gap-2 flex-wrap">
                        ${post.tags.map(tag => `<span class="px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-300 rounded text-xs">${tag}</span>`).join('')}
                    </div>
                </a>
            `).join('');
        })
        .catch(error => {
            console.log('Blog posts not available yet:', error);
            // Show placeholder
            blogPostsContainer.innerHTML = '<p class="col-span-full text-center text-gray-500">Blog posts coming soon!</p>';
        });
}

// Initialize all scripts when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initMobileMenu();
    updateYear();
    initSmoothScroll();
    loadHomepageBlogPosts();
});

// Set initial theme on page load (before rendering to prevent flash)
(function() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    if (savedTheme === 'dark') {
        document.documentElement.classList.add('dark');
    }
})();
