import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApp } from './src/app.js';

const projectDirectory = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(projectDirectory, '.env') });

const port = Number.parseInt(process.env.PORT ?? '3000', 10);
const app = createApp({
    requestyApiKey: process.env.REQUESTY_API_KEY,
    allowedOrigins: process.env.ALLOWED_ORIGINS ?? '',
    rateLimitWindowMs: Number.parseInt(process.env.RATE_LIMIT_WINDOW_MS ?? '60000', 10),
    rateLimitMax: Number.parseInt(process.env.RATE_LIMIT_MAX ?? '20', 10)
});

if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be a valid TCP port.');
}

app.listen(port, '0.0.0.0', () => {
    console.info(`AI Software Testing Assistant listening on port ${port}`);
});
