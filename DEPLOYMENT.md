# Professional Portfolio Website - Dilip Kumar Pandey

A modern, responsive portfolio website built with HTML, CSS (Tailwind), and JavaScript. Showcasing test automation expertise including Java Selenium, Playwright TypeScript, and modern QA practices.

## 🌟 Features

### Pages
- **Home**: Hero section with quick project overview and latest blog posts
- **Skills**: Comprehensive skill showcase with detailed guides for each technology
- **Projects**: Featured projects with GitHub links and detailed descriptions
- **Blog**: Technical articles about test automation best practices
- **Contact**: Contact form and social media links

### Technology
- **Responsive Design**: Works on all devices and screen sizes
- **Dark/Light Mode**: Toggle between themes with persistent storage
- **Tailwind CSS**: Modern, utility-first styling framework
- **Markdown Blog**: Write blog posts in Markdown with automatic HTML conversion
- **SEO Optimized**: Meta tags, semantic HTML, Open Graph support
- **Performance**: Fast loading, optimized assets, no build step required

## 📁 Project Structure

```
portfolio/
├── index.html                 # Homepage
├── pages/
│   ├── skills.html           # Skills overview
│   ├── skill-detail.html      # Detailed skill guides
│   ├── projects.html          # Project showcase
│   ├── blog.html              # Blog listing
│   ├── blog-post.html         # Individual blog post
│   └── contact.html           # Contact page
├── content/
│   └── blog/
│       ├── index.json         # Blog posts metadata
│       └── blog-posts/        # (Future) Individual markdown files
├── css/
│   └── style.css              # Custom styles + Tailwind extensions
├── js/
│   ├── script.js              # Core functionality (theme, navigation, blog loading)
│   └── markdown.js            # Markdown to HTML parser
├── assets/
│   ├── images/                # Image assets
│   └── icons/                 # SVG icons
├── package.json               # Project metadata
├── .gitignore                 # Git ignore rules
└── README.md                  # This file
```

## 🚀 Getting Started

### Local Development

1. **Clone the repository**
   ```bash
   git clone https://github.com/dilipkumarpandey/portfolio.git
   cd portfolio
   ```

2. **Start local server** (Python 3)
   ```bash
   python3 -m http.server 8000
   ```
   Visit `http://localhost:8000`

   Or with Node.js:
   ```bash
   npx http-server
   ```

3. **Edit files**
   - Modify HTML files directly in `pages/` folder
   - Update styles in `css/style.css`
   - Add JavaScript functionality in `js/` folder
   - Update blog posts in `content/blog/index.json`

## 📝 Adding Blog Posts

### Blog Data Structure (content/blog/index.json)

```json
{
  "slug": "unique-post-slug",
  "title": "Post Title",
  "excerpt": "Short description for listing",
  "date": "2026-02-10",
  "author": "Your Name",
  "tags": ["tag1", "tag2"],
  "image": "emoji or image url",
  "content": "# Markdown content here..."
}
```

### Supported Markdown Features
- Headers (h1-h3)
- Bold and italic text
- Code blocks with syntax highlighting
- Inline code
- Links and images
- Lists (ordered and unordered)
- Blockquotes
- Horizontal rules

### Example Blog Post Addition

1. Open `content/blog/index.json`
2. Add new post object to the array
3. Blog will automatically appear on blog listing page

## 🎨 Customization

### Theme Colors
Edit CSS variables in `css/style.css`:
```css
:root {
    --primary: #2563eb;        /* Blue */
    --primary-dark: #1e40af;
    --secondary: #10b981;      /* Green */
    --dark-bg: #0f172a;
    --light-bg: #f8fafc;
}
```

### Update Personal Information
Replace these throughout all HTML files:
- Name: "Dilip Kumar Pandey"
- Email: "mail@dilipkumarpandey.com"
- GitHub: "dilipkumarpandey"
- LinkedIn: "dilipkumarpandey"

### Skills Section
Edit the skill cards in `pages/skills.html` and add new skill guides in `pages/skill-detail.html`

### Projects
Update projects in `pages/projects.html` with your GitHub repository links

## 🌐 Deployment

### GitHub Pages (Free)

1. **Push to GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/username/portfolio.git
   git push -u origin main
   ```

2. **Enable GitHub Pages**
   - Go to repository Settings
   - Navigate to Pages section
   - Select `main` branch as source
   - Wait 1-2 minutes for deployment

3. **Access your site**
   - `https://username.github.io/portfolio/`

### Vercel (Recommended)

1. **Sign up at vercel.com**

2. **Import from GitHub**
   - Click "New Project"
   - Select your portfolio repository
   - Click "Deploy"

3. **Custom Domain**
   - In Project Settings → Domains
   - Add your custom domain
   - Update DNS records as instructed

### Netlify

1. **Sign up at netlify.com**

2. **Connect Git Repository**
   - Click "New site from Git"
   - Connect GitHub account
   - Select repository

3. **Deploy Settings**
   - Build command: (leave empty - static site)
   - Publish directory: `./` (root)

## ✨ Features Details

### Dark/Light Mode
- Automatic detection of system preference
- Manual toggle button in navigation
- Persistent storage using localStorage
- Smooth transitions between modes

### Blog System
- Markdown support with automatic parsing
- Blog posts loaded from JSON
- Filter by tags
- Related posts suggestions
- Share buttons (Twitter, LinkedIn, Copy Link)
- Reading time estimation

### Responsive Navigation
- Mobile-first design
- Hamburger menu on small screens
- Active page indicator
- Smooth scrolling

### SEO Optimization
- Meta descriptions and keywords
- Open Graph tags for social sharing
- Semantic HTML structure
- Proper heading hierarchy
- Schema markup ready

## 🔧 Technical Details

### No Build Step Required
This is a static website with no build dependencies. All CSS is loaded from Tailwind CDN for instant deployment.

### Browser Support
- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
- Mobile browsers

### Performance
- ~50KB total CSS (Tailwind CDN)
- ~15KB JavaScript (minified)
- ~5KB custom CSS
- Static HTML pages (no runtime overhead)

## 📊 Analytics (Optional)

Add Google Analytics to `index.html` and other pages:

```html
<script async src="https://www.googletagmanager.com/gtag/js?id=GA_ID"></script>
<script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', 'GA_ID');
</script>
```

## 🤝 Contributing

This is a personal portfolio, but feel free to use it as a template for your own site!

### Steps to Customize
1. Fork the repository
2. Update personal information
3. Modify colors and branding
4. Add your projects and blog posts
5. Deploy to your preferred platform

## 📞 Contact

- Email: mail@dilipkumarpandey.com
- LinkedIn: [linkedin.com/in/dilipkumarpandey](https://linkedin.com/in/dilipkumarpandey)
- GitHub: [github.com/dilipkumarpandey](https://github.com/dilipkumarpandey)

## 📄 License

This project is open source and available under the MIT License.

## 🎯 Future Enhancements

- [ ] Comments section on blog posts
- [ ] Newsletter subscription
- [ ] Search functionality
- [ ] Tags archive
- [ ] Reading progress indicator
- [ ] Code syntax highlighting with Prism.js
- [ ] Video tutorials section
- [ ] Case studies section

## 🙏 Acknowledgments

- [Tailwind CSS](https://tailwindcss.com/) - Utility-first CSS framework
- [Google Fonts](https://fonts.google.com/) - Typography

---

**Last Updated**: February 2026
**Version**: 1.0.0
