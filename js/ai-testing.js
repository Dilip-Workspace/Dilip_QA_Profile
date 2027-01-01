(() => {
    const isLocalhost = ['localhost', '127.0.0.1'].includes(window.location.hostname);
    if (!isLocalhost) return;

    const localAssistantUrl = 'http://localhost:3000/';
    const assistantFrame = document.querySelector('#qa-assistant iframe');
    const assistantLink = document.querySelector('#qa-assistant a[target="_blank"]');

    if (assistantFrame) assistantFrame.src = localAssistantUrl;
    if (assistantLink) assistantLink.href = localAssistantUrl;
})();