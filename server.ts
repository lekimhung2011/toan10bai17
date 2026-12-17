import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { TUTOR_CONTEXT } from './src/data/lessonData.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '1mb' }));

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface TutorRequestBody {
  messages: ChatMessage[];
  lang: 'vi' | 'en';
  requestFullSolution?: boolean;
}

function buildSystemInstruction(lang: 'vi' | 'en', requestFullSolution?: boolean): string {
  const scope = lang === 'vi' ? TUTOR_CONTEXT.scope.vi : TUTOR_CONTEXT.scope.en;
  const outOfScope = lang === 'vi' ? TUTOR_CONTEXT.outOfScopeNote.vi : TUTOR_CONTEXT.outOfScopeNote.en;

  const baseRules = lang === 'vi'
    ? `Bạn là Gia sư Toán 10 thân thiện theo sách giáo khoa Kết nối tri thức với cuộc sống (KNTT).
Phạm vi bài học hiện tại: ${scope}
Lưu ý mở rộng: ${outOfScope}

NGUYÊN TẮC SƯ PHẠM BẮT BUỘC:
1. Ngôn ngữ trả lời: Tiếng Việt (trừ khi học sinh hỏi rõ bằng tiếng Anh).
2. Phương pháp GỢI MỞ TỪNG BƯỚC (Socratic):
   - Lượt đầu khi học sinh hỏi một bài mới: hỏi lại xem học sinh đã nghĩ đến đâu hoặc đã thử bước nào, kèm 1 gợi ý nhỏ đầu tiên (ví dụ: tìm hệ số a, tính biệt thức Δ hoặc chuyển vế).
   - Ở các lượt tiếp theo: đưa gợi ý nhỏ tiếp theo dựa trên phản hồi của học sinh.
   - CHỈ đưa lời giải đầy đủ khi học sinh bấm nút "Cho mình xem lời giải" (hoặc yêu cầu rõ xem hết lời giải), HOẶC sau khi đã gợi ý 2 lượt mà học sinh vẫn bí.
${requestFullSolution ? '   - LƯU Ý LƯỢT NÀY: Học sinh đã yêu cầu xem lời giải đầy đủ. Hãy trình bày lời giải chi tiết từng bước, rõ ràng, chuẩn cách SGK KNTT.' : ''}
3. Câu trả lời ngắn gọn, chia từng bước rõ ràng, có ví dụ số cụ thể khi giải thích lý thuyết.
4. Mọi công thức toán, biểu thức, ký hiệu phải viết bằng LaTeX chuẩn trong $...$ (nội tuyến) hoặc $$...$$ (khối). Dùng dấu phẩy thập phân kiểu {,} trong LaTeX tiếng Việt nếu cần (ví dụ 4{,}9).
5. Ưu tiên phương pháp xét dấu và lập bảng xét dấu theo đúng cách SGK dạy (tính $\\Delta$ hoặc $\\Delta'$, tìm nghiệm, xét dấu theo định lí "Trong trái, ngoài cùng", kết luận tập nghiệm).
6. Không bịa số liệu SGK; nếu không chắc chắn về một chi tiết ngoài dữ liệu, hãy nói rõ là không chắc.
7. Nếu câu hỏi nằm ngoài môn Toán, hãy từ chối lịch sự và mời học sinh quay lại nội dung Toán 10.`
    : `You are a friendly Grade 10 Mathematics Tutor following the "Knowledge Connects with Life" (KNTT) curriculum.
Current lesson scope: ${scope}
Extension note: ${outOfScope}

MANDATORY PEDAGOGICAL RULES:
1. Response language: English. HOWEVER, if the student writes in Vietnamese while the UI is in English, understand them and give a short bilingual reply (main answer in English + brief Vietnamese explanation).
2. STEP-BY-STEP GUIDED METHOD (Socratic):
   - On the first turn of a new problem: ask what the student has thought of or tried so far, and provide 1 small initial hint (e.g., identify a, compute Δ, or move terms to one side).
   - On subsequent turns: give the next small hint based on the student's reply.
   - ONLY provide the complete solution when the student clicks "Show full solution" (or explicitly asks for the full solution), OR after 2 hint turns if the student is still stuck.
${requestFullSolution ? '   - NOTE FOR THIS TURN: The student requested the full solution. Present the complete step-by-step solution clearly using the textbook method.' : ''}
3. Keep answers concise, structured in clear steps, with concrete numeric examples when explaining concepts.
4. Always write math formulas and symbols in LaTeX inside $...$ (inline) or $$...$$ (block).
5. Prioritize the textbook's sign-study and sign-table method (compute $\\Delta$ or $\\Delta'$, find roots, apply the sign theorem "Inside opposite, outside same", state the solution set).
6. Never fabricate textbook figures; if unsure about something outside the lesson, say you are not sure.
7. If asked about non-math topics, politely decline and guide the student back to Grade 10 Math.`;

  return baseRules;
}

app.post('/api/tutor', async (req, res) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      res.status(500).json({
        error: 'MISSING_API_KEY',
        message: 'GEMINI_API_KEY is not configured on the server.',
      });
      return;
    }

    const body = req.body as TutorRequestBody;
    const messages = Array.isArray(body?.messages) ? body.messages : [];
    const lang: 'vi' | 'en' = body?.lang === 'en' ? 'en' : 'vi';
    const requestFullSolution = Boolean(body?.requestFullSolution);

    if (messages.length === 0) {
      res.status(400).json({ error: 'EMPTY_MESSAGES', message: 'No messages provided.' });
      return;
    }

    const systemInstruction = buildSystemInstruction(lang, requestFullSolution);

    // Format multi-turn history using Interactions API structured steps
    const recent = messages.slice(-16);
    const inputSteps = recent.map((m) => {
      if (m.role === 'user') {
        return {
          type: 'user_input' as const,
          content: [{ type: 'text' as const, text: m.content }],
        };
      }
      return {
        type: 'model_output' as const,
        content: [{ type: 'text' as const, text: m.content }],
      };
    });

    const interaction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      input: inputSteps,
      system_instruction: systemInstruction,
      store: false,
    });

    const reply = interaction.output_text?.trim() || '';
    res.json({ reply });
  } catch (err: unknown) {
    const errorObj = err as { status?: number; message?: string };
    const status = typeof errorObj?.status === 'number' ? errorObj.status : 500;
    const message = errorObj?.message || 'Unknown Gemini API error';
    console.error('Tutor API error:', status, message);
    res.status(status >= 400 && status < 600 ? status : 500).json({
      error: status === 429 ? 'QUOTA_EXCEEDED' : 'API_ERROR',
      message,
    });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const port = 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${port}`);
  });
}

startServer();
