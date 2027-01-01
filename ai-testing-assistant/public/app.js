const STORAGE_KEY = 'qa-copilot-conversations-v1';
const THEME_KEY = 'qa-copilot-theme-v1';
const MAX_HISTORY_MESSAGES = 20;
const ICON_COPY = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/></svg>';
const ICON_CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg>';

const elements = {
    sidebar: document.querySelector('#sidebar'),
    chatList: document.querySelector('#chat-list'),
    messages: document.querySelector('#messages'),
    welcome: document.querySelector('#welcome'),
    form: document.querySelector('#chat-form'),
    input: document.querySelector('#message-input'),
    send: document.querySelector('#send-button'),
    scrollAnchor: document.querySelector('#scroll-anchor'),
    toast: document.querySelector('#toast'),
    scrim: document.querySelector('#mobile-scrim'),
    themeToggle: document.querySelector('#theme-toggle')
};

let conversations = loadConversations();
let activeChatId = conversations[0]?.id ?? null;
let isSending = false;
let toastTimer;
let currentError = null;

function loadConversations() {
    try {
        const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
        if (!Array.isArray(parsed)) return [];
        return parsed.filter(chat => chat && typeof chat.id === 'string' && Array.isArray(chat.messages))
            .map(chat => ({
                id: chat.id,
                title: typeof chat.title === 'string' ? chat.title.slice(0, 90) : 'New conversation',
                updatedAt: Number.isFinite(chat.updatedAt) ? chat.updatedAt : Date.now(),
                messages: chat.messages.filter(message => message && ['user', 'assistant'].includes(message.role) && typeof message.content === 'string')
                    .slice(-MAX_HISTORY_MESSAGES)
            })).slice(0, 50);
    } catch {
        return [];
    }
}

function saveConversations() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations));
    } catch {
        showToast('Browser storage is full. Delete some old chats.');
    }
}

function activeConversation() {
    return conversations.find(chat => chat.id === activeChatId) ?? null;
}

function createConversation() {
    const chat = { id: crypto.randomUUID(), title: 'New conversation', updatedAt: Date.now(), messages: [] };
    conversations.unshift(chat);
    activeChatId = chat.id;
    saveConversations();
    render();
    closeSidebar();
    elements.input.focus();
}

function render() {
    renderHistory();
    renderMessages();
}

function renderHistory() {
    if (!conversations.length) {
        elements.chatList.innerHTML = '<p class="history-empty">Your conversations will appear here.</p>';
        return;
    }
    elements.chatList.innerHTML = conversations.map(chat => `
        <div class="history-item ${chat.id === activeChatId ? 'active' : ''}" role="listitem">
            <button type="button" class="history-select" data-chat-id="${escapeAttribute(chat.id)}" title="${escapeAttribute(chat.title)}">${escapeHtml(chat.title)}</button>
            <button type="button" class="history-delete" data-delete-id="${escapeAttribute(chat.id)}" aria-label="Delete ${escapeAttribute(chat.title)}">×</button>
        </div>
    `).join('');
}

function renderMessages() {
    const chat = activeConversation();
    const hasMessages = Boolean(chat?.messages.length);
    elements.welcome.hidden = hasMessages;
    elements.messages.innerHTML = '';
    if (chat) {
        for (const message of chat.messages) elements.messages.append(makeMessage(message));
    }
    if (currentError && chat?.id === currentError.chatId) {
        const banner = document.createElement('div');
        banner.className = 'error-banner';
        banner.setAttribute('role', 'alert');
        banner.textContent = currentError.message;
        elements.messages.append(banner);
    }
    elements.scrollAnchor.scrollIntoView({ block: 'end', behavior: 'smooth' });
}

function makeMessage(message) {
    const wrapper = document.createElement('article');
    wrapper.className = `message ${message.role}`;
    const avatar = document.createElement('div');
    avatar.className = 'message-avatar';
    avatar.setAttribute('aria-hidden', 'true');
    avatar.textContent = message.role === 'assistant' ? 'QA' : '●';

    const content = document.createElement('div');
    content.className = 'message-content';
    const heading = document.createElement('h2');
    heading.className = 'message-heading';
    heading.append(document.createTextNode(message.role === 'assistant' ? 'AI Testing Assistant' : 'You'));
    const time = document.createElement('span');
    time.className = 'message-time';
    time.textContent = formatTime(message.createdAt);
    heading.append(time);

    const body = document.createElement('div');
    body.className = 'message-body';
    if (message.role === 'assistant') {
        body.innerHTML = renderMarkdown(message.content);
        decorateCodeBlocks(body);
    } else {
        body.textContent = message.content;
    }
    content.append(heading, body);

    if (message.role === 'assistant') {
        const tools = document.createElement('div');
        tools.className = 'message-tools';
        const copy = document.createElement('button');
        copy.type = 'button';
        copy.className = 'copy-response';
        copy.innerHTML = `${ICON_COPY}<span>Copy response</span>`;
        copy.addEventListener('click', () => copyText(message.content, copy));
        tools.append(copy);
        content.append(tools);
    }
    wrapper.append(avatar, content);
    return wrapper;
}

function renderMarkdown(markdown) {
    if (window.marked && window.DOMPurify) {
        const rendered = window.marked.parse(markdown, { gfm: true, breaks: true });
        const safeHtml = window.DOMPurify.sanitize(rendered, {
            USE_PROFILES: { html: true },
            ADD_ATTR: ['target', 'rel']
        });
        const fragment = document.createElement('template');
        fragment.innerHTML = safeHtml;
        fragment.content.querySelectorAll('a[href]').forEach(link => {
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
        });
        return fragment.innerHTML;
    }
    return `<p>${escapeHtml(markdown).replace(/\n/g, '<br>')}</p>`;
}

function decorateCodeBlocks(container) {
    container.querySelectorAll('pre').forEach(pre => {
        const code = pre.querySelector('code');
        if (!code) return;
        if (window.hljs && !code.dataset.highlighted) window.hljs.highlightElement(code);
        const shell = document.createElement('div');
        shell.className = 'code-block';
        const header = document.createElement('div');
        header.className = 'code-header';
        const language = [...code.classList].find(name => name.startsWith('language-'))?.replace('language-', '') || 'code';
        const label = document.createElement('span');
        label.textContent = language;
        const button = document.createElement('button');
        button.type = 'button';
        button.innerHTML = `${ICON_COPY}<span>Copy code</span>`;
        button.addEventListener('click', () => copyText(code.innerText, button));
        header.append(label, button);
        pre.replaceWith(shell);
        shell.append(header, pre);
    });
}

function showTyping() {
    const wrapper = document.createElement('article');
    wrapper.className = 'message assistant';
    wrapper.id = 'typing-indicator';
    wrapper.innerHTML = '<div class="message-avatar" aria-hidden="true">QA</div><div class="message-content"><h2 class="message-heading">AI Testing Assistant <span class="message-time">Thinking…</span></h2><div class="loading-dots" role="status" aria-label="Assistant is generating a response"><span></span><span></span><span></span></div></div>';
    elements.messages.append(wrapper);
    elements.scrollAnchor.scrollIntoView({ block: 'end', behavior: 'smooth' });
}

function removeTyping() {
    document.querySelector('#typing-indicator')?.remove();
}

async function sendMessage(rawText) {
    const text = rawText.trim();
    if (!text || isSending) return;
    let chat = activeConversation();
    if (!chat) {
        createConversation();
        chat = activeConversation();
    }

    currentError = null;
    const userMessage = { role: 'user', content: text, createdAt: Date.now() };
    chat.messages.push(userMessage);
    if (chat.title === 'New conversation') chat.title = text.replace(/\s+/g, ' ').slice(0, 56) || 'New conversation';
    chat.updatedAt = Date.now();
    activeChatId = chat.id;
    isSending = true;
    elements.input.value = '';
    resizeInput();
    updateSendButton();
    saveConversations();
    render();
    showTyping();

    let historyStart = Math.max(0, chat.messages.length - MAX_HISTORY_MESSAGES);
    if (chat.messages[historyStart]?.role === 'assistant') historyStart += 1;
    const history = chat.messages.slice(historyStart).map(({ role, content }) => ({ role, content }));
    try {
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ messages: history }),
            signal: AbortSignal.timeout(35_000)
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(result.error || `Request failed (${response.status}).`);
        if (!result.message || result.message.role !== 'assistant' || typeof result.message.content !== 'string') {
            throw new Error('The server returned an invalid response. Please try again.');
        }
        chat.messages.push({ ...result.message, createdAt: Date.now() });
        chat.updatedAt = Date.now();
        currentError = null;
        saveConversations();
    } catch (error) {
        const message = error.name === 'TimeoutError' || error.name === 'AbortError'
            ? 'The response took too long. Please try sending your message again.'
            : (error.message || 'Unable to reach the assistant. Check your connection and try again.');
        chat.messages = chat.messages.filter(entry => entry !== userMessage);
        elements.input.value = text;
        currentError = { chatId: chat.id, message };
        saveConversations();
    } finally {
        isSending = false;
        removeTyping();
        updateSendButton();
        render();
        elements.input.focus();
    }
}


function updateSendButton() {
    elements.send.disabled = isSending || !elements.input.value.trim();
}

function resizeInput() {
    elements.input.style.height = 'auto';
    elements.input.style.height = `${Math.min(elements.input.scrollHeight, 190)}px`;
}

function formatTime(timestamp) {
    if (!timestamp) return '';
    return new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).format(timestamp);
}

function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
}

function escapeAttribute(value) {
    return escapeHtml(value).replace(/`/g, '&#96;');
}

async function copyText(text, button) {
    try {
        await navigator.clipboard.writeText(text);
        const old = button.innerHTML;
        button.innerHTML = `${ICON_CHECK}<span>Copied</span>`;
        showToast('Copied to clipboard');
        setTimeout(() => { if (button.isConnected) button.innerHTML = old; }, 1400);
    } catch {
        showToast('Clipboard access was blocked by the browser.');
    }
}

function showToast(message) {
    elements.toast.textContent = message;
    elements.toast.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => elements.toast.classList.remove('visible'), 2200);
}

function selectConversation(id) {
    activeChatId = id;
    render();
    closeSidebar();
}

function deleteConversation(id) {
    conversations = conversations.filter(chat => chat.id !== id);
    if (activeChatId === id) activeChatId = conversations[0]?.id ?? null;
    saveConversations();
    render();
}

function clearCurrentConversation() {
    if (!activeConversation()) return;
    if (!window.confirm('Clear this conversation? This only removes its saved messages from this browser.')) return;
    deleteConversation(activeChatId);
}

function openSidebar() {
    elements.sidebar.classList.add('open');
    elements.scrim.classList.add('visible');
}

function closeSidebar() {
    elements.sidebar.classList.remove('open');
    elements.scrim.classList.remove('visible');
}

function setTheme(theme) {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem(THEME_KEY, theme); } catch { /* Theme remains active for this page view. */ }
    const isDark = theme === 'dark';
    elements.themeToggle.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
    elements.themeToggle.title = isDark ? 'Switch to light theme' : 'Switch to dark theme';
    document.querySelector('#highlight-theme').href = isDark
        ? 'https://cdn.jsdelivr.net/npm/highlight.js@11.11.1/styles/github-dark.min.css'
        : 'https://cdn.jsdelivr.net/npm/highlight.js@11.11.1/styles/github.min.css';
}

function initialize() {
    const savedTheme = localStorage.getItem(THEME_KEY);
    setTheme(savedTheme === 'light' ? 'light' : 'dark');
    render();
    elements.input.addEventListener('input', () => { resizeInput(); updateSendButton(); });
    elements.input.addEventListener('keydown', event => {
        if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
            event.preventDefault();
            elements.form.requestSubmit();
        }
    });
    elements.form.addEventListener('submit', event => {
        event.preventDefault();
        void sendMessage(elements.input.value);
    });
    document.querySelector('#new-chat').addEventListener('click', createConversation);
    document.querySelector('#clear-chat').addEventListener('click', clearCurrentConversation);
    document.querySelector('#clear-all').addEventListener('click', () => {
        if (!conversations.length) return;
        if (!window.confirm('Delete all saved conversations from this browser?')) return;
        conversations = [];
        activeChatId = null;
        saveConversations();
        render();
    });
    document.querySelector('#theme-toggle').addEventListener('click', () => {
        setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
    });
    document.querySelector('#open-sidebar').addEventListener('click', openSidebar);
    document.querySelector('#close-sidebar').addEventListener('click', closeSidebar);
    elements.scrim.addEventListener('click', closeSidebar);
    elements.chatList.addEventListener('click', event => {
        const deleteButton = event.target.closest('[data-delete-id]');
        if (deleteButton) return deleteConversation(deleteButton.dataset.deleteId);
        const selectButton = event.target.closest('[data-chat-id]');
        if (selectButton) selectConversation(selectButton.dataset.chatId);
    });
    document.querySelectorAll('.suggestion-card').forEach(button => {
        button.addEventListener('click', () => {
            elements.input.value = button.dataset.prompt;
            resizeInput();
            updateSendButton();
            elements.input.focus();
        });
    });
    document.addEventListener('keydown', event => {
        if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
            event.preventDefault();
            createConversation();
        }
        if (event.key === 'Escape') closeSidebar();
    });
}

document.addEventListener('DOMContentLoaded', initialize);
