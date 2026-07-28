import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import crypto from 'crypto';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '15mb' }));

// Health Check API
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'Bonem Pharm Telegram Mini App API',
    timestamp: new Date().toISOString(),
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
    telegramBotConfigured: Boolean(process.env.TELEGRAM_BOT_TOKEN),
  });
});

// Telegram initData HMAC cryptographic validation endpoint
app.post('/api/telegram/validate', (req, res) => {
  const { initData } = req.body;
  const botToken = process.env.TELEGRAM_BOT_TOKEN;

  if (!initData) {
    return res.status(400).json({ valid: false, error: 'initData is required' });
  }

  if (!botToken) {
    // If bot token is not configured on server, return true in dev mode with warning
    return res.json({
      valid: true,
      warning: 'TELEGRAM_BOT_TOKEN is not set on server. Skipping signature validation.',
    });
  }

  try {
    const urlParams = new URLSearchParams(initData);
    const hash = urlParams.get('hash');
    urlParams.delete('hash');

    const paramsArray: string[] = [];
    for (const [key, value] of urlParams.entries()) {
      paramsArray.push(`${key}=${value}`);
    }
    paramsArray.sort();

    const dataCheckString = paramsArray.join('\n');
    const secretKey = crypto
      .createHmac('sha256', 'WebAppData')
      .update(botToken)
      .digest();

    const calculatedHash = crypto
      .createHmac('sha256', secretKey)
      .update(dataCheckString)
      .digest('hex');

    const isValid = calculatedHash === hash;
    return res.json({ valid: isValid });
  } catch (error) {
    console.error('Telegram validation error:', error);
    return res.status(500).json({ valid: false, error: 'Validation failed' });
  }
});

// Gemini AI Pharmacist Consultation Endpoint
app.post('/api/gemini/consult', async (req, res) => {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({
        error: 'GEMINI_API_KEY environment variable is not configured.',
      });
    }

    const { prompt, chatHistory } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    const ai = new GoogleGenAI({ apiKey });

    const systemInstruction = `You are the official Senior Licensed Pharmacist AI Assistant for Bonem Pharm (Bonem Pharmacy), a premium digital pharmacy service in Uzbekistan and Central Asia.
Your mission is to provide professional, helpful, accurate, and trustworthy medical and pharmaceutical advice in clear, empathetic language.

Key Guidelines:
1. Always maintain a professional, trustworthy, medical tone.
2. Provide concise explanations of drug active ingredients, dosages, contraindications, and potential side effects.
3. If a medicine requires a prescription (e.g. antibiotics, heart drugs, strong analgesics), remind the user that a doctor's prescription is legally required at Bonem Pharm.
4. When appropriate, recommend real general categories of medicines (e.g., Pain Relief, Antibiotics, Immunity, Cold & Flu).
5. Always include a brief medical disclaimer: "This AI consultation is for informational guidance only and does not replace a doctor's physical diagnosis."
6. Support multi-language responses (Uzbek, Russian, English) matching the user's input query language.`;

    const contents = [];
    if (Array.isArray(chatHistory)) {
      for (const msg of chatHistory) {
        contents.push({
          role: msg.sender === 'user' ? 'user' : 'model',
          parts: [{ text: msg.text }],
        });
      }
    }
    contents.push({
      role: 'user',
      parts: [{ text: prompt }],
    });

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents,
      config: {
        systemInstruction,
        temperature: 0.3,
        maxOutputTokens: 800,
      },
    });

    const replyText = response.text || 'I am sorry, I could not generate a response at this time.';

    return res.json({
      success: true,
      reply: replyText,
    });
  } catch (error: unknown) {
    console.error('Gemini consult error:', error);
    const errMessage = error instanceof Error ? error.message : 'Failed to consult AI Pharmacist';
    return res.status(500).json({ error: errMessage });
  }
});

// Gemini AI Prescription Image Analyzer Endpoint
app.post('/api/gemini/analyze-prescription', async (req, res) => {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({
        error: 'GEMINI_API_KEY environment variable is missing.',
      });
    }

    const { imageBase64, mimeType = 'image/jpeg' } = req.body;
    if (!imageBase64) {
      return res.status(400).json({ error: 'imageBase64 image string is required' });
    }

    const cleanBase64 = imageBase64.replace(/^data:image\/\w+;base64,/, '');

    const ai = new GoogleGenAI({ apiKey });

    const promptText = `Examine this medical prescription or doctor's note image for Bonem Pharm.
Identify and extract:
1. Prescribed Medication Names and Strengths (e.g., Amoxicillin 500mg, Paracetamol 500mg, Bisoprolol 5mg).
2. Specified Dosage and Frequency instructions.
3. Doctor or Clinic Name if visible.
4. Any critical warnings or prescription requirements.

Format your response clearly as a structured medical report with bullet points.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: [
        {
          role: 'user',
          parts: [
            { text: promptText },
            {
              inlineData: {
                mimeType,
                data: cleanBase64,
              },
            },
          ],
        },
      ],
      config: {
        temperature: 0.2,
      },
    });

    return res.json({
      success: true,
      analysis: response.text || 'Unable to scan prescription text clearly.',
    });
  } catch (error: unknown) {
    console.error('Prescription analysis error:', error);
    const errMessage = error instanceof Error ? error.message : 'Prescription analysis failed';
    return res.status(500).json({ error: errMessage });
  }
});

// Vite & Static File Handling
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Bonem Pharm server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
