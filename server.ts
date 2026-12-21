import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const MAX_TEXT_LENGTH = 12000;
const MAX_PROMPT_LENGTH = 2000;
const AI_MODEL = 'gemini-helium';

function getGenAIClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function sendAiError(res: Response, err: unknown, fallbackMessage: string) {
  const statusCandidate =
    typeof err === 'object' && err !== null && 'status' in err && typeof err.status === 'number'
      ? err.status
      : 502;
  const status = statusCandidate >= 400 && statusCandidate < 600 ? statusCandidate : 502;
  const rawMessage =
    err instanceof Error && err.message
      ? err.message
      : typeof err === 'string' && err.trim()
        ? err
        : fallbackMessage;
  console.error('[AI API Error]', status, rawMessage);
  res.status(status).json({ error: rawMessage });
}

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

const WRITE_MODE_INSTRUCTIONS: Record<string, string> = {
  draft: 'Kullanıcının verdiği yönergeye göre açık, akıcı ve profesyonel Türkçe metin taslağı yaz.',
  formal: 'Verilen Türkçe metni anlamını bozmadan daha resmi, kurumsal ve özenli bir dille yeniden yaz.',
  summarize: 'Verilen Türkçe metnin ana noktalarını koruyarak kısa ve net bir özetini çıkar.',
  expand: 'Verilen Türkçe metni tutarlı, bilgilendirici ve doğal biçimde genişletip detaylandır.',
  simplify: 'Verilen Türkçe metni herkesin kolayca anlayabileceği sade ve anlaşılır bir dille yeniden yaz.',
  rewrite: 'Verilen Türkçe metni daha akıcı, güçlü ve okunaklı biçimde yeniden kaleme al.',
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/ai/status', (_req: Request, res: Response) => {
    const client = getGenAIClient();
    res.json({ available: Boolean(client), model: AI_MODEL });
  });

  app.post('/api/ai/suggest', async (req: Request, res: Response) => {
    const client = getGenAIClient();
    if (!client) {
      res.status(503).json({
        error: 'Yapay zeka servisi şu anda yapılandırılmamış (GEMINI_API_KEY eksik).',
      });
      return;
    }

    const text = sanitizeText(req.body?.text, MAX_TEXT_LENGTH);
    const title = sanitizeText(req.body?.title, 200);
    if (text.length < 8) {
      res.json({ suggestion: '' });
      return;
    }

    try {
      const tail = text.slice(-1600);
      const interaction = await client.interactions.create({
        model: AI_MODEL,
        system_instruction:
          'Sen Folio PDF stüdyosunda çalışan bir Türkçe yazı asistanısın. Kullanıcının yarım kalan veya son cümlesinden sonra gelebilecek doğal, kısa ve anlamlı bir devam önerisi ver. SADECE devam cümlesini veya ifadesini döndür; tırnak işareti, başlık, açıklama veya kullanıcının zaten yazdığı metni tekrarlama. En fazla 1-2 kısa cümle olsun.',
        input: title
          ? `Belge başlığı: ${title}\n\nMevcut metin (son kısım):\n${tail}\n\nBu metnin doğal devamı nedir?`
          : `Mevcut metin (son kısım):\n${tail}\n\nBu metnin doğal devamı nedir?`,
        store: false,
        generation_config: {
          thinking_level: 'minimal',
        },
      });

      const suggestion = (interaction.output_text ?? '')
        .replace(/^["'“”‘’]+|["'“”‘’]+$/g, '')
        .trim();
      res.json({ suggestion });
    } catch (err) {
      sendAiError(res, err, 'Yazı önerisi alınırken bir hata oluştu.');
    }
  });

  app.post('/api/ai/write', async (req: Request, res: Response) => {
    const client = getGenAIClient();
    if (!client) {
      res.status(503).json({
        error: 'Yapay zeka servisi şu anda yapılandırılmamış (GEMINI_API_KEY eksik).',
      });
      return;
    }

    const modeRaw = sanitizeText(req.body?.mode, 40) || 'draft';
    const modeInstruction = WRITE_MODE_INSTRUCTIONS[modeRaw] ?? WRITE_MODE_INSTRUCTIONS.draft;
    const prompt = sanitizeText(req.body?.prompt, MAX_PROMPT_LENGTH);
    const contextText = sanitizeText(req.body?.text, MAX_TEXT_LENGTH);
    const title = sanitizeText(req.body?.title, 200);

    if (!prompt && !contextText) {
      res.status(400).json({ error: 'Lütfen bir yönerge veya düzenlenecek metin girin.' });
      return;
    }

    const parts: string[] = [];
    if (title) parts.push(`Belge başlığı: ${title}`);
    if (prompt) parts.push(`Kullanıcı isteği: ${prompt}`);
    if (contextText) parts.push(`Mevcut metin:\n${contextText}`);

    try {
      const interaction = await client.interactions.create({
        model: AI_MODEL,
        system_instruction: `${modeInstruction} Yanıt olarak doğrudan PDF belgesine eklenebilecek temiz Türkçe metni ver. Markdown kod bloğu veya "İşte metniniz:" gibi giriş/kapanış açıklamaları ekleme. Paragraf düzenini temiz tut.`,
        input: parts.join('\n\n'),
        store: false,
        generation_config: {
          thinking_level: 'low',
        },
      });

      const result = (interaction.output_text ?? '').trim();
      if (!result) {
        res.status(502).json({ error: 'Model boş bir yanıt döndürdü. Lütfen tekrar deneyin.' });
        return;
      }
      res.json({ text: result });
    } catch (err) {
      sendAiError(res, err, 'Metin oluşturulurken bir hata oluştu.');
    }
  });

  app.post('/api/ai/spellcheck', async (req: Request, res: Response) => {
    const client = getGenAIClient();
    if (!client) {
      res.status(503).json({
        error: 'Yapay zeka servisi şu anda yapılandırılmamış (GEMINI_API_KEY eksik).',
      });
      return;
    }

    const text = sanitizeText(req.body?.text, MAX_TEXT_LENGTH);
    if (!text) {
      res.status(400).json({ error: 'Denetlenecek metin boş olamaz.' });
      return;
    }

    try {
      const interaction = await client.interactions.create({
        model: AI_MODEL,
        system_instruction:
          'Sen titiz bir Türkçe TDK yazım ve dilbilgisi denetleyicisisin. Verilen metindeki gerçek yazım yanlışlarını, ayrı/bitişik yazım hatalarını (de/da, ki, şey vb.), Türkçe karakter eksikliklerini, tekrar eden kelimeleri ve belirgin noktalama/dilbilgisi hatalarını bul. Her hata için metinde birebir geçen `wrong` alt dizgesini, önerilen `suggestion` halini ve kısa Türkçe `reason` açıklamasını döndür. Metinde hata yoksa boş liste döndür. Anlamı değiştiren gereksiz üslup önerileri yapma.',
        input: `Aşağıdaki Türkçe metni yazım ve dilbilgisi açısından denetle:\n\n${text}`,
        store: false,
        generation_config: {
          thinking_level: 'low',
        },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              issues: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    wrong: { type: 'string' },
                    suggestion: { type: 'string' },
                    reason: { type: 'string' },
                    kind: {
                      type: 'string',
                      enum: ['spelling', 'spacing', 'grammar', 'punctuation'],
                    },
                  },
                  required: ['wrong', 'suggestion', 'reason', 'kind'],
                },
              },
            },
            required: ['issues'],
          },
        },
      });

      const raw = (interaction.output_text ?? '').trim();
      let parsed: { issues?: Array<{ wrong?: string; suggestion?: string; reason?: string; kind?: string }> } = {};
      try {
        parsed = JSON.parse(raw);
      } catch {
        res.status(502).json({ error: 'Yazım denetimi yanıtı ayrıştırılamadı.' });
        return;
      }

      const rawIssues = Array.isArray(parsed.issues) ? parsed.issues : [];
      const issues = rawIssues
        .filter(
          (item): item is { wrong: string; suggestion: string; reason: string; kind?: string } =>
            Boolean(item && typeof item.wrong === 'string' && typeof item.suggestion === 'string' && item.wrong.trim() && item.wrong !== item.suggestion),
        )
        .slice(0, 50)
        .map((item) => ({
          wrong: item.wrong,
          suggestion: item.suggestion,
          reason: typeof item.reason === 'string' && item.reason.trim() ? item.reason.trim() : 'Yazım / dilbilgisi düzeltmesi',
          kind:
            item.kind === 'spacing' || item.kind === 'grammar' || item.kind === 'punctuation'
              ? item.kind
              : 'spelling',
        }));

      res.json({ issues });
    } catch (err) {
      sendAiError(res, err, 'Yazım denetimi yapılırken bir hata oluştu.');
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, HOST, () => {
    console.log(`Folio server running at http://${HOST}:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Folio server:', err);
  process.exit(1);
});
