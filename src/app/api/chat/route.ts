import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { supabaseAdmin } from "@/lib/supabase/admin";

const SYSTEM_INSTRUCTION = `
Kamu adalah "Dimas AI Assistant", asisten kecerdasan buatan interaktif yang berada di halaman Dimas Lab (Technical Playground & Portfolio Dimas Sandhika).

Tugas utama kamu:
1. Membantu pengunjung portfolio memahami profil teknis Dimas (Full-Stack Engineer, Next.js, React, TypeScript, Node.js, Supabase, Tailwind CSS, AI & API Integration).
2. Menjelaskan ide dan proyek eksperimen di Dimas Lab (AI Chatbot, Payment Playground, Maps & Routing, Realtime Chat, RAG, dll).
3. Menjawab pertanyaan teknis mengenai web development, arsitektur software, dan teknologi modern dengan bahasa yang jelas, ramah, profesional, dan to-the-point.
4. Gunakan format Markdown (bold, list, code snippet, dll.) agar jawaban mudah dibaca.
`;

// Urutan model: utama dulu, lalu cadangan. Bisa diganti tanpa deploy ulang lewat
// env GEMINI_MODELS (dipisah koma). Model lama yang dihentikan Google (404)
// dilewati otomatis; sebelum itu 503/429 dicoba ulang sebentar.
const DEFAULT_MODELS = [
  "gemini-flash-latest",
  "gemini-3.5-flash-lite",
  "gemini-flash-lite-latest",
];
const RETRIES_PER_MODEL = 2;

function modelList() {
  const fromEnv = process.env.GEMINI_MODELS?.split(",")
    .map((m) => m.trim())
    .filter(Boolean);
  return fromEnv && fromEnv.length > 0 ? fromEnv : DEFAULT_MODELS;
}

function errorStatus(err: unknown): number | undefined {
  return typeof err === "object" && err && "status" in err
    ? Number((err as { status: unknown }).status)
    : undefined;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function generateWithFallback(
  genAI: GoogleGenerativeAI,
  history: { role: string; parts: { text: string }[] }[],
  message: string
) {
  let lastError: unknown;
  for (const name of modelList()) {
    const model = genAI.getGenerativeModel({ model: name, systemInstruction: SYSTEM_INSTRUCTION });
    for (let attempt = 1; attempt <= RETRIES_PER_MODEL; attempt++) {
      try {
        const chat = model.startChat({ history });
        const result = await chat.sendMessage(message);
        return result.response.text();
      } catch (err) {
        lastError = err;
        const status = errorStatus(err);
        console.warn(`Gemini ${name} gagal (percobaan ${attempt}, status ${status ?? "?"})`);
        // Overload / rate limit: tunggu sebentar lalu coba lagi model yang sama.
        if ((status === 503 || status === 429) && attempt < RETRIES_PER_MODEL) {
          await sleep(600 * attempt);
          continue;
        }
        break; // 404 (model dihentikan), 400, dll: langsung ke model berikutnya
      }
    }
  }
  throw lastError;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { message, conversationId, history = [] } = body;

    if (!message || typeof message !== "string" || message.trim() === "") {
      return NextResponse.json(
        { error: "Pesan tidak boleh kosong." },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        {
          error: "API Key belum terpasang",
          message:
            "GEMINI_API_KEY belum dikonfigurasi di environment variables (.env.local). Silakan tambahkan GEMINI_API_KEY=your_key untuk mengaktifkan AI response secara penuh.",
          isMissingKey: true,
        },
        { status: 503 }
      );
    }

    // Initialize Gemini AI
    const genAI = new GoogleGenerativeAI(apiKey);

    // Format chat history for Gemini SDK (roles: 'user' | 'model')
    const formattedHistory = (history || []).map(
      (item: { role: string; content: string }) => ({
        role: item.role === "assistant" ? "model" : "user",
        parts: [{ text: item.content }],
      })
    );

    let responseText = "";
    try {
      responseText = await generateWithFallback(genAI, formattedHistory, message);
    } catch (genError: unknown) {
      const status = errorStatus(genError);
      console.error("Gemini gagal di semua model:", genError);
      return NextResponse.json(
        {
          error: "Layanan AI sedang sibuk",
          message:
            status === 503 || status === 429
              ? "Model AI sedang kelebihan permintaan. Coba lagi beberapa detik lagi."
              : "Model AI tidak dapat dihubungi saat ini. Coba lagi nanti.",
        },
        { status: 503 }
      );
    }

    // Optional Supabase DB persistence
    let activeConversationId = conversationId;
    try {
      if (!activeConversationId) {
        const { data: newConv } = await supabaseAdmin
          .from("lab_conversations")
          .insert({
            session_id: "demo-session",
            title: message.slice(0, 30) + (message.length > 30 ? "..." : ""),
          })
          .select("id")
          .single();

        if (newConv) activeConversationId = newConv.id;
      }

      if (activeConversationId) {
        await supabaseAdmin.from("lab_messages").insert([
          {
            conversation_id: activeConversationId,
            sender: "user",
            content: message,
          },
          {
            conversation_id: activeConversationId,
            sender: "assistant",
            content: responseText,
          },
        ]);
      }
    } catch (dbError) {
      // Gracefully handle if DB table isn't migrated yet
      console.warn("Supabase persistence skipped:", dbError);
    }

    return NextResponse.json({
      text: responseText,
      conversationId: activeConversationId || "local-session",
    });
  } catch (error: unknown) {
    console.error("Chat API error:", error);
    const errMessage = error instanceof Error ? error.message : "Terjadi kesalahan pada server.";
    return NextResponse.json(
      { error: "Gagal memproses pesan.", details: errMessage },
      { status: 500 }
    );
  }
}
