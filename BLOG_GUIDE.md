## Blog System Guide

Your portfolio includes a complete blog system. Here's how to use it:

### 📝 Adding Blog Posts

#### Step 1: Edit `content/blog/index.json`

Add a new object to the array with this structure:

```json
{
  "slug": "my-blog-post-title",           // URL-friendly slug (no spaces, lowercase)
  "title": "My Blog Post Title",          // Full title shown on page
  "excerpt": "A brief description...",    // 1-2 sentence summary for listing
  "date": "2026-02-15",                   // Publication date (YYYY-MM-DD)
  "author": "Dilip Kumar Pandey",         // Your name
  "tags": ["Selenium", "Java"],           // Categories for filtering
  "image": "📝",                          // Emoji or image URL
  "content": "# Markdown content here..." // Full blog post in Markdown
}
```

#### Step 2: Write Markdown Content

Your blog posts support full Markdown:

```markdown
# Main Heading
## Sub Heading
### Sub Sub Heading

**Bold text** and *italic text*

- Bullet point 1
- Bullet point 2

1. Numbered item
2. Another item

[Link text](https://example.com)

\`\`\`java
// Code block (specify language)
public class Example {
    public static void main(String[] args) {
        System.out.println("Hello World");
    }
}
\`\`\`

\`inline code example\`

> This is a blockquote

---

Horizontal rule above
```

#### Step 3: Publish

Save the file and your blog post automatically appears on:
- Blog listing page: `pages/blog.html`
- Individual post: `pages/blog-post.html?slug=my-blog-post-title`
- Homepage: Latest posts section

### 🏷️ Tag System

Tags are used for:
- Filtering blog posts
- Categorizing content
- Grouping related posts

Common tags to use:
- `Selenium`
- `Java`
- `Playwright`
- `TypeScript`
- `Testing`
- `Automation`
- `Best Practices`
- `BDD`
- `Cucumber`
- `API`
- `Performance`

### 📊 Blog Features

#### Automatic Features
✅ Reading time estimation
✅ Social sharing buttons (Twitter, LinkedIn, Copy Link)
✅ Related posts suggestions
✅ Tag-based filtering
✅ Author information
✅ Publication date formatting

#### Blog Post Components

**Header Section**
- Title
- Author name
- Publication date
- Reading time
- Tags

**Content Section**
- Full HTML rendered from Markdown
- Code syntax highlighting
- Images support
- Links in new tabs

**Footer Section**
- Author bio
- Share buttons
- Related posts

### 💡 Example: Creating a New Post

1. Open `content/blog/index.json`

2. Add this entry to the array:

```json
{
  "slug": "selenium-locator-strategies",
  "title": "Mastering Selenium Locator Strategies",
  "excerpt": "Learn the best practices for selecting elements in Selenium WebDriver using ID, CSS selectors, XPath and more.",
  "date": "2026-02-15",
  "author": "Dilip Kumar Pandey",
  "tags": ["Selenium", "Java", "Web Testing"],
  "image": "🎯",
  "content": "# Mastering Selenium Locator Strategies\n\n## Why Locators Matter\n\nProper element locators are crucial for reliable automation...\n\n## Types of Locators\n\n### ID\n\n```java\nWebElement element = driver.findElement(By.id(\"elementId\"));\n```\n\n### CSS Selector\n\n```java\nWebElement element = driver.findElement(By.cssSelector(\"div.class\"));\n```\n\n## Best Practices\n\n1. Prefer unique IDs\n2. Use CSS selectors over XPath\n3. Keep selectors simple\n4. Test selectors before automation\n"
}
```

3. Save the file - Your post is live!

4. It appears at:
   - `http://yoursite.com/pages/blog.html`
   - `http://yoursite.com/pages/blog-post.html?slug=selenium-locator-strategies`

### 🔍 Blog Post URL Format

Blog posts use a "slug" parameter in the URL:

```
pages/blog-post.html?slug=my-blog-post-title
```

The slug should be:
- Lowercase
- No spaces (use hyphens instead)
- URL-friendly
- Unique

### 📅 Date Format

Always use YYYY-MM-DD format:
```
"2026-02-15"   ✅ Correct
"02-15-2026"   ❌ Wrong
"2026/02/15"   ❌ Wrong
```

### 🎨 Using Emojis

Use emojis for visual appeal in blog post image field:

```json
"image": "📝"    // Writing/documentation
"image": "☕"    // Java
"image": "🎭"    // Playwright
"image": "🧪"    // Testing
"image": "🚀"    // Launch/deployment
"image": "📊"    // Data/analytics
"image": "🔧"    // Tools
"image": "💾"    // Database
```

### 🔗 Linking Between Posts

Create internal links in markdown:

```markdown
[Read about Selenium here](../pages/blog-post.html?slug=selenium-pom-best-practices)
```

### 📱 Blog on Mobile

Blog pages are fully responsive:
- Readable on small screens
- Touch-friendly buttons
- Mobile navigation works
- Optimized images

### 🚀 Tips for Great Blog Posts

1. **Use Clear Titles** - Make it searchable and descriptive
2. **Write Good Excerpts** - 1-2 sentences that hook readers
3. **Use Code Examples** - Show practical implementation
4. **Add Images** - Use markdown image syntax
5. **Format Well** - Use headers and lists
6. **Tag Properly** - Use 2-4 relevant tags
7. **Update Date** - Always set current date
8. **Keep It Fresh** - Update old posts with new info

### ❓ FAQ

**Q: Can I edit blog posts later?**
A: Yes! Just edit the JSON entry and save.

**Q: Do I need to rebuild anything?**
A: No! Changes appear instantly.

**Q: Can I schedule posts?**
A: Not automatically. Just add them when ready.

**Q: What's the maximum post length?**
A: No limit! Long-form content is fine.

**Q: Can I delete old posts?**
A: Yes, just remove the entry from the JSON array.

**Q: Do links open in new tabs?**
A: Yes, automatically configured.

**Q: Can I include HTML in blog posts?**
A: Yes, Markdown supports HTML.

**Q: How do tags work?**
A: Blog listing page lets users filter by tags.

---

**Happy blogging!** ✍️📚
