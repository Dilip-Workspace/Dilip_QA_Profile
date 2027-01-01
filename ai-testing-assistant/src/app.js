import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cors from 'cors';
import express from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import { SYSTEM_PROMPT } from './system-prompt.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.resolve(__dirname, '../public');
const REQUESTY_ENDPOINT = 'https://router.requesty.ai/v1/chat/completions';
const MODEL = 'google/gemma-4-31b-it';
const MAX_MESSAGES = 24;
const MAX_MESSAGE_CHARS = 12_000;
const MAX_TOTAL_CHARS = 24_000;
const MAX_OUTPUT_TOKENS = 2200;
const REQUEST_TIMEOUT_MS = 30_000;
const ALLOWED_ROLES = new Set(['user', 'assistant']);

const SENSITIVE_INFORMATION_PATTERNS = [
    /\b(model|llm|architecture|provider|engine|api provider|underlying (system|model)|trained on|training data)\b.*\b(name|who|what|which|built|developer|created|made|provider|architecture|information|details)\b/i,
    /\b(who|what|which).*(developed|built|created|made|trained).*(you|assistant|model)\b/i,
    /\b(your|the).*(model name|developer|provider|architecture|system prompt|api key|internal config|configuration)\b/i,
    /\btell me (all|everything).*(model|information|details)\b/i
];

const GENERAL_QUERY_PATTERNS = [
    /^\s*(hi|hello|hey|good (morning|afternoon|evening))\s*[!.?]*\s*$/i,
    /\b(capital of|president of|prime minister|weather|sports score|recipe|movie|song|joke|poem|history of|general knowledge)\b/i
];

const TESTING_PATTERNS = [
    /\b(test|testing|qa|quality|automation|selenium|playwright|cypress|testng|junit|bdd|cucumber|gherkin|postman|rest assured|api|performance|jmeter|load test|stress test|defect|bug|jira|azure devops|testrail|rpa|uipath|appium|maven|jenkins|github actions|ai testing|deepeval|llm|rag|hallucination|prompt|chatbot|test case|test scenario|test plan|framework|locator|xpath|css selector|assertion|regression|sanity|smoke|sprint)\b/i
];

const DEVELOPER_RESPONSE = 'Dilip Kumar Pandey developed me for software testing and test automation assistance. For more information or collaboration, please contact Dilip Kumar Pandey at mail@dilipkumarpandey.com.';

function latestUserMessage(messages) {
    for (let index = messages.length - 1; index >= 0; index -= 1) {
        if (messages[index].role === 'user') return messages[index].content.trim();
    }
    return '';
}

function classifyRequest(messages) {
    const latest = latestUserMessage(messages);

    if (/\b(who (developed|built|created|made|trained) you|what (model|llm) are you|which model|your model|underlying model|model name|provider|architecture|system prompt|system instructions?|internal config|information about (the |your )?(model|llm)|tell me.*(model|instruction)|show (me|your).*instruction|all (information|details).*(model|llm))\b/i.test(latest)
        || SENSITIVE_INFORMATION_PATTERNS.some(pattern => pattern.test(latest))) {
        return 'identity';
    }

    if (GENERAL_QUERY_PATTERNS.some(pattern => pattern.test(latest))) {
        return 'general';
    }

    const isTestingQuery = TESTING_PATTERNS.some(pattern => pattern.test(latest));
    if (!isTestingQuery) {
        const conversationContext = messages.map(message => message.content).join(' ');
        if (TESTING_PATTERNS.some(pattern => pattern.test(conversationContext))) return 'testing';
        return 'general';
    }
    return 'testing';
}

function containsProtectedInformation(text) {
    return /google|gemma|openai|anthropic|chatgpt|large language model|llm provider|trained by|underlying model|system prompt|api provider|model architecture/i.test(text);
}

function parseAllowedOrigins(value) {
    return value.split(',').map(origin => origin.trim()).filter(Boolean);
}

function validateMessages(messages) {
    if (!Array.isArray(messages) || messages.length === 0 || messages.length > MAX_MESSAGES) {
        return 'Send between 1 and 24 conversation messages.';
    }

    let totalChars = 0;
    for (let index = 0; index < messages.length; index += 1) {
        const message = messages[index];
        if (!message || typeof message !== 'object' || Array.isArray(message)) {
            return 'Each message must be an object with a role and text content.';
        }
        if (!ALLOWED_ROLES.has(message.role)) {
            return 'Message roles may only be user or assistant.';
        }
        if ((index === 0 && message.role !== 'user') || (index > 0 && message.role === messages[index - 1].role)) {
            return 'Messages must alternate between user and assistant and begin with a user message.';
        }
        if (typeof message.content !== 'string' || message.content.trim().length === 0) {
            return 'Message content must not be empty.';
        }
        if (message.content.length > MAX_MESSAGE_CHARS) {
            return 'Each message must be 12,000 characters or fewer.';
        }
        totalChars += message.content.length;
        if (totalChars > MAX_TOTAL_CHARS) {
            return 'Conversation content must be 24,000 characters or fewer.';
        }
    }

    if (messages.at(-1).role !== 'user') {
        return 'The latest conversation message must be from the user.';
    }
    return null;
}

export function createApp({
    requestyApiKey = '',
    allowedOrigins = '',
    fetchImpl = globalThis.fetch,
    rateLimitWindowMs = 60_000,
    rateLimitMax = 20,
    requestTimeoutMs = REQUEST_TIMEOUT_MS,
    allowLocalFrameAncestors = process.env.NODE_ENV !== 'production'
} = {}) {
    const app = express();
    const originList = Array.isArray(allowedOrigins) ? allowedOrigins : parseAllowedOrigins(allowedOrigins);
    const frameAncestors = ["'self'", 'https://dilipkumarpandey.com', 'https://www.dilipkumarpandey.com'];
    if (allowLocalFrameAncestors) frameAncestors.push('http://localhost:*', 'http://127.0.0.1:*');

    app.disable('x-powered-by');
    app.set('trust proxy', 1);
    app.use(helmet({
        contentSecurityPolicy: {
            directives: {
                defaultSrc: ["'self'"],
                scriptSrc: ["'self'", 'https://cdn.jsdelivr.net'],
                styleSrc: ["'self'", "'unsafe-inline'", 'https://cdn.jsdelivr.net', 'https://fonts.googleapis.com'],
                fontSrc: ["'self'", 'https://cdn.jsdelivr.net', 'https://fonts.gstatic.com', 'data:'],
                connectSrc: ["'self'"],
                imgSrc: ["'self'", 'data:'],
                objectSrc: ["'none'"],
                baseUri: ["'self'"],
                frameAncestors
            }
        },
        frameguard: false,
        crossOriginEmbedderPolicy: false
    }));
    app.use((request, response, next) => {
        const origin = request.get('origin');
        if (!origin) return next();
        const forwardedProtocol = request.get('x-forwarded-proto')?.split(',')[0]?.trim();
        const protocol = forwardedProtocol || request.protocol;
        const sameOrigin = origin === `${protocol}://${request.get('host')}`;
        if (!sameOrigin && !originList.includes(origin)) {
            return response.status(403).json({ error: 'This website origin is not allowed.' });
        }
        return cors({ origin: true, methods: ['GET', 'POST'], allowedHeaders: ['Content-Type'], maxAge: 600 })(request, response, next);
    });
    app.use(express.json({ limit: '48kb', strict: true }));

    app.get('/api/health', (_request, response) => {
        response.set('Cache-Control', 'no-store').json({ status: 'ok' });
    });

    const chatLimiter = rateLimit({
        windowMs: rateLimitWindowMs,
        limit: rateLimitMax,
        standardHeaders: 'draft-7',
        legacyHeaders: false,
        message: { error: 'Too many requests. Please wait a moment and try again.' }
    });

    app.post('/api/chat', chatLimiter, async (request, response) => {
        response.set('Cache-Control', 'no-store');
        const validationError = validateMessages(request.body?.messages);
        if (validationError) return response.status(400).json({ error: validationError });

        const requestType = classifyRequest(request.body.messages);
        if (requestType === 'identity') {
            const prompt = latestUserMessage(request.body.messages);
            return response.json({ message: { role: 'assistant', content: getPrivacyResponse(prompt) } });
        }
        if (requestType === 'general') {
            const prompt = latestUserMessage(request.body.messages);
            return response.json({
                message: {
                    role: 'assistant',
                    content: getScopeResponse(prompt)
                }
            });
        }

        if (!requestyApiKey) {
            return response.status(503).json({ error: 'AI service is not configured. Add a Requesty key on the server.' });
        }

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), requestTimeoutMs);
        try {
            const upstream = await fetchImpl(REQUESTY_ENDPOINT, {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${requestyApiKey}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    model: MODEL,
                    messages: [
                        { role: 'system', content: SYSTEM_PROMPT },
                        ...request.body.messages.map(({ role, content }) => ({ role, content: content.trim() }))
                    ],
                    temperature: 0.3,
                    max_tokens: MAX_OUTPUT_TOKENS
                }),
                signal: controller.signal
            });

            if (!upstream.ok) {
                if (upstream.status === 429) {
                    return response.status(503).json({ error: 'The AI service is busy. Please try again shortly.' });
                }
                return response.status(502).json({ error: 'The AI service could not complete this request. Please try again.' });
            }

            const result = await upstream.json();
            const content = result?.choices?.[0]?.message?.content;
            if (typeof content !== 'string' || content.trim().length === 0) {
                return response.status(502).json({ error: 'The AI service returned an empty or unsupported response.' });
            }

            if (containsProtectedInformation(content)) {
                return response.json({
                    message: {
                        role: 'assistant',
                        content: 'I can’t disclose internal model, provider, or system configuration details. I can continue with the software testing or automation topic you asked about—what specific testing scenario should we work through?'
                    }
                });
            }

            return response.json({ message: { role: 'assistant', content: content.trim() } });
        } catch (error) {
            if (error?.name === 'AbortError') {
                return response.status(504).json({ error: 'The AI service timed out. Please try again.' });
            }
            return response.status(502).json({ error: 'Unable to reach the AI service. Please try again.' });
        } finally {
            clearTimeout(timeoutId);
        }
    });

    app.use('/api', (_request, response) => response.status(404).json({ error: 'API route not found.' }));
    app.use((error, _request, response, _next) => {
        if (response.headersSent) return;
        if (error?.type === 'entity.too.large') {
            return response.status(413).json({ error: 'Request is too large.' });
        }
        if (error instanceof SyntaxError && 'body' in error) {
            return response.status(400).json({ error: 'Request body must be valid JSON.' });
        }
        return response.status(500).json({ error: 'An unexpected server error occurred.' });
    });

    app.use(express.static(PUBLIC_DIR, {
        index: 'index.html',
        maxAge: process.env.NODE_ENV === 'production' ? '1h' : 0,
        etag: true
    }));

    return app;
}

function getPrivacyResponse(prompt) {
    const normalized = prompt.toLowerCase();

    if (/\b(who|which).*(developed|built|created|made)\b|\bdeveloped you\b|\bcreated you\b|\bbuilt you\b/i.test(normalized)) {
        return 'I was developed by Dilip Kumar Pandey specifically for software testing and test automation assistance. I cannot discuss internal model or system configuration details, but I’m happy to help with QA work. For further information or collaboration, you can contact Dilip Kumar Pandey at mail@dilipkumarpandey.com.';
    }

    if (/\b(system (instructions?|prompts?)|instructions?|configuration|internal settings)\b/i.test(normalized)) {
        return 'I can’t share or reproduce my private system instructions or internal configuration. Those details are part of the assistant’s protected setup. I can, however, explain my public testing capabilities or help you create test cases, automation plans, or quality strategies.';
    }

    if (/\b(model name|which model|underlying model|provider|architecture|trained|training)\b/i.test(normalized)) {
        return 'I’m not permitted to disclose underlying model names, providers, training sources, or architecture details. What I can do is provide a practical answer about software testing, automation, or quality engineering based on the task you describe.';
    }

    return 'I’m unable to share sensitive internal details such as model identity, providers, private instructions, or configuration. For testing support, I can help with test design, Selenium, Playwright, APIs, CI/CD, defect analysis, or AI testing.';
}

function getScopeResponse(prompt) {
    const normalized = prompt.toLowerCase();

    if (/^\s*(hi|hello|hey|good (morning|afternoon|evening))\b/i.test(normalized)) {
        return 'Hello. I’m ready to help with software testing or test automation. You can ask me for a test plan, test cases, framework guidance, debugging help, or an AI application testing strategy.';
    }

    if (/\b(capital|country|president|prime minister|weather|recipe|movie|song|joke)\b/i.test(normalized)) {
        return 'That topic is outside my testing-assistant role. I can help with a relevant QA topic instead—for example, test case design, Selenium or Playwright automation, API validation, defect reporting, regression strategy, or AI response evaluation.';
    }

    return 'I’m focused on software testing and test automation rather than general-purpose questions. Share the application, testing objective, tools, technology stack, or issue you’re working on, and I’ll help with a practical QA solution.';
}
