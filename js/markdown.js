/**
 * Simple Markdown Parser
 * Converts markdown to HTML for blog posts
 */

class MarkdownParser {
    static parse(markdown) {
        let html = markdown;

        // Escape HTML special characters
        html = this.escapeHtml(html);

        // Headers
        html = html.replace(/^### (.*?)$/gm, '<h3 class="blog-post h3">$1</h3>');
        html = html.replace(/^## (.*?)$/gm, '<h2 class="blog-post h2">$1</h2>');
        html = html.replace(/^# (.*?)$/gm, '<h1 class="blog-post h1">$1</h1>');

        // Horizontal rule
        html = html.replace(/^---$/gm, '<hr class="my-8">');

        // Code blocks
        html = html.replace(/```([\s\S]*?)```/g, (match, code) => {
            return '<pre><code>' + code.trim() + '</code></pre>';
        });

        // Inline code
        html = html.replace(/`([^`]+)`/g, '<code>$1</code>');

        // Bold
        html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        html = html.replace(/__(.*?)__/g, '<strong>$1</strong>');

        // Italic
        html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');
        html = html.replace(/_(.*?)_/g, '<em>$1</em>');

        // Links
        html = html.replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2">$1</a>');

        // Images
        html = html.replace(/!\[(.*?)\]\((.*?)\)/g, '<img src="$2" alt="$1">');

        // Blockquotes
        html = html.replace(/^> (.*?)$/gm, '<blockquote class="blog-blockquote">$1</blockquote>');

        // Unordered lists
        html = html.replace(/^\* (.*?)$/gm, '<li>$1</li>');
        html = html.replace(/^\- (.*?)$/gm, '<li>$1</li>');
        html = html.replace(/(<li>.*?<\/li>)/s, (match) => {
            return '<ul class="blog-list">' + match + '</ul>';
        });

        // Ordered lists
        html = html.replace(/^\d+\. (.*?)$/gm, '<li>$1</li>');

        // Paragraphs
        html = html.split('\n\n').map(paragraph => {
            if (paragraph.startsWith('<')) {
                return paragraph;
            }
            return '<p>' + paragraph.replace(/\n/g, '<br>') + '</p>';
        }).join('\n\n');

        // Remove extra p tags around block elements
        html = html.replace(/<p><(h[1-6]|ul|ol|pre|blockquote)/g, '<$1');
        html = html.replace(/<\/(h[1-6]|ul|ol|pre|blockquote)><\/p>/g, '</$1>');

        return html;
    }

    static escapeHtml(text) {
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return text.replace(/[&<>"']/g, m => map[m]);
    }
}

// Export for use in pages
if (typeof module !== 'undefined' && module.exports) {
    module.exports = MarkdownParser;
}
