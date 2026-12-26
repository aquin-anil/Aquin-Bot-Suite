/**
 * Multi-Provider AI Router (OpenRouter, Groq, Google AI Studio, Hugging Face)
 * Supports fallback routing, per-channel personas, memory caps, and per-guild daily token budgets.
 * Maintained by Aquin Anil | Portfolio: https://v0-aquin.vercel.app
 */

const config = require('../config');
const { healthMonitor } = require('../core/health');
const { taskRunner } = require('../workers/taskRunner');
const { SuiteError } = require('../core/errors');

class MultiProviderAIRouter {
    constructor() {
        this.channelPersonas = new Map();
        this.channelMemory = new Map();
        this.guildTokenUsage = new Map(); // key: `${guildId}:${YYYY-MM-DD}` -> tokens
        this.guildTokenCaps = new Map();  // guildId -> daily cap
    }

    _usageKey(guildId) {
        const day = new Date().toISOString().slice(0, 10);
        return `${guildId || 'global'}:${day}`;
    }

    setGuildTokenCap(guildId, cap) {
        this.guildTokenCaps.set(String(guildId), Math.max(1000, Number(cap) || config.AI.MAX_TOKENS_PER_GUILD_DAY));
    }

    getGuildTokenUsage(guildId) {
        const key = this._usageKey(guildId);
        const used = this.guildTokenUsage.get(key) || 0;
        const cap = this.guildTokenCaps.get(String(guildId)) || config.AI.MAX_TOKENS_PER_GUILD_DAY;
        return { used, cap, remaining: Math.max(0, cap - used) };
    }

    _consumeTokens(guildId, tokens) {
        const key = this._usageKey(guildId);
        const current = this.guildTokenUsage.get(key) || 0;
        this.guildTokenUsage.set(key, current + Math.max(0, tokens));
    }

    setChannelPersona(channelId, systemPrompt, { maxMemory = config.AI.MAX_MEMORY_MESSAGES } = {}) {
        this.channelPersonas.set(String(channelId), { systemPrompt, maxMemory });
    }

    clearChannelMemory(channelId) {
        this.channelMemory.delete(String(channelId));
    }

    _pushMemory(channelId, role, content) {
        const id = String(channelId);
        const persona = this.channelPersonas.get(id);
        const cap = persona?.maxMemory || config.AI.MAX_MEMORY_MESSAGES;
        const hist = this.channelMemory.get(id) || [];
        hist.push({ role, content: String(content || '').slice(0, 4000) });
        if (hist.length > cap) hist.splice(0, hist.length - cap);
        this.channelMemory.set(id, hist);
    }

    _buildProviderOrder(preferred) {
        const order = [...(config.AI.PROVIDER_ORDER || ['openrouter', 'groq', 'gemini', 'huggingface'])];
        if (preferred && order.includes(preferred)) {
            return [preferred, ...order.filter((p) => p !== preferred)];
        }
        return order;
    }

    async _callOpenRouter(messages, { model, maxTokens, temperature }) {
        const apiKey = config.OPENROUTER.API_KEY;
        if (!apiKey) throw new Error('OPENROUTER_API_KEY not configured');
        const res = await fetch(config.OPENROUTER.BASE_URL, {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${apiKey}`,
                'Content-Type': 'application/json',
                'HTTP-Referer': config.BRANDING.portfolioUrl,
                'X-Title': config.BRANDING.suiteName,
            },
            body: JSON.stringify({
                model: model || config.OPENROUTER.MODEL,
                messages,
                max_tokens: maxTokens,
                temperature,
            }),
        });
        if (!res.ok) throw new Error(`OpenRouter HTTP ${res.status}`);
        const data = await res.json();
        return {
            provider: 'openrouter',
            model: data.model || model || config.OPENROUTER.MODEL,
            content: data.choices?.[0]?.message?.content || '',
            tokens: data.usage?.total_tokens || 250,
        };
    }

    async _callGroq(messages, { model, maxTokens, temperature }) {
        const keys = [config.GROQ.API_KEY, config.GROQ.API_KEY_2, config.GROQ.API_KEY_3, config.GROQ.API_KEY_4].filter(Boolean);
        if (!keys.length) throw new Error('GROQ_API_KEY not configured');
        let lastErr = null;
        for (const key of keys) {
            try {
                const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
                    method: 'POST',
                    headers: {
                        Authorization: `Bearer ${key}`,
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        model: model || config.GROQ.MODEL,
                        messages,
                        max_tokens: maxTokens,
                        temperature,
                    }),
                });
                if (!res.ok) {
                    lastErr = new Error(`Groq HTTP ${res.status}`);
                    continue;
                }
                const data = await res.json();
                return {
                    provider: 'groq',
                    model: data.model || model || config.GROQ.MODEL,
                    content: data.choices?.[0]?.message?.content || '',
                    tokens: data.usage?.total_tokens || 250,
                };
            } catch (err) {
                lastErr = err;
            }
        }
        throw lastErr || new Error('All Groq API keys failed');
    }

    async _callGemini(messages, { model, maxTokens, temperature }) {
        const apiKey = config.GEMINI.API_KEY;
        if (!apiKey) throw new Error('GEMINI_API_KEY not configured');
        const targetModel = model || config.GEMINI.MODEL;
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(targetModel)}:generateContent?key=${encodeURIComponent(apiKey)}`;
        const system = messages.find((m) => m.role === 'system')?.content;
        const contents = messages
            .filter((m) => m.role !== 'system')
            .map((m) => ({
                role: m.role === 'assistant' ? 'model' : 'user',
                parts: [{ text: String(m.content || '') }],
            }));

        const body = {
            contents,
            generationConfig: { maxOutputTokens: maxTokens, temperature },
        };
        if (system) body.systemInstruction = { parts: [{ text: system }] };

        const res = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
        });
        if (!res.ok) throw new Error(`Gemini HTTP ${res.status}`);
        const data = await res.json();
        const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text).join('') || '';
        return {
            provider: 'gemini',
            model: targetModel,
            content: text,
            tokens: data.usageMetadata?.totalTokenCount || 250,
        };
    }

    async _callHuggingFace(messages, { model, maxTokens, temperature }) {
        const apiKey = config.HUGGINGFACE.API_KEY;
        if (!apiKey) throw new Error('HUGGINGFACE_API_KEY not configured');
        const targetModel = model || config.HUGGINGFACE.MODEL;
        const res = await fetch(`https://api-inference.huggingface.co/models/${targetModel}/v1/chat/completions`, {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${apiKey}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                model: targetModel,
                messages,
                max_tokens: maxTokens,
                temperature,
            }),
        });
        if (!res.ok) throw new Error(`HuggingFace HTTP ${res.status}`);
        const data = await res.json();
        return {
            provider: 'huggingface',
            model: targetModel,
            content: data.choices?.[0]?.message?.content || '',
            tokens: data.usage?.total_tokens || 250,
        };
    }

    async complete({
        guildId = null,
        channelId = null,
        userMessage,
        systemPrompt = null,
        provider = null,
        model = null,
        maxTokens = 1024,
        temperature = 0.6,
        useMemory = true,
    }) {
        if (guildId) {
            const budget = this.getGuildTokenUsage(guildId);
            if (budget.remaining <= 0) {
                throw new SuiteError('Daily AI token cap reached for this server.', {
                    code: 'AI_CAP',
                    statusCode: 429,
                });
            }
        }

        const persona = channelId ? this.channelPersonas.get(String(channelId)) : null;
        const resolvedSystem = systemPrompt || persona?.systemPrompt || config.AI_PROMPTS.SYSTEM_PROMPT;
        const history = useMemory && channelId ? (this.channelMemory.get(String(channelId)) || []) : [];

        const messages = [
            { role: 'system', content: resolvedSystem },
            ...history,
            { role: 'user', content: String(userMessage || '') },
        ];

        const order = this._buildProviderOrder(provider || config.AI.DEFAULT_PROVIDER);
        const executors = {
            openrouter: () => this._callOpenRouter(messages, { model, maxTokens, temperature }),
            groq: () => this._callGroq(messages, { model, maxTokens, temperature }),
            gemini: () => this._callGemini(messages, { model, maxTokens, temperature }),
            huggingface: () => this._callHuggingFace(messages, { model, maxTokens, temperature }),
        };

        healthMonitor.increment('aiRequests');
        return taskRunner.enqueue('ai_completion', async () => {
            const errors = [];
            for (const name of order) {
                if (!executors[name]) continue;
                try {
                    const result = await executors[name]();
                    if (result.content) {
                        if (guildId) this._consumeTokens(guildId, result.tokens);
                        if (useMemory && channelId) {
                            this._pushMemory(channelId, 'user', userMessage);
                            this._pushMemory(channelId, 'assistant', result.content);
                        }
                        return result;
                    }
                } catch (err) {
                    errors.push(`${name}: ${err.message}`);
                }
            }
            healthMonitor.increment('aiFailures');
            throw new SuiteError(`All AI providers failed (${errors.join(' | ')})`, {
                code: 'AI_UNAVAILABLE',
                statusCode: 503,
            });
        });
    }
}

const aiRouter = new MultiProviderAIRouter();

module.exports = { MultiProviderAIRouter, aiRouter };
