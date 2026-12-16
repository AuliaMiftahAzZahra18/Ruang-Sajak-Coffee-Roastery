import "dotenv/config";
import express, { type Request, type Response } from "express";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { GoogleGenAI, ThinkingLevel } from "@google/genai";
import { APP_CONFIG } from "./appConfig.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === "production";

interface ChatTurn {
  role: "user" | "model";
  text: string;
}

function buildSystemInstruction(): string {
  const productCatalog = APP_CONFIG.products
    .map(
      (item, index) =>
        `${index + 1}. ${item.name} (${item.category}) — Harga: Rp ${item.price.toLocaleString("id-ID")} / ${item.unit}. Asal: ${item.origin}. Proses: ${item.process}. Sangrai: ${item.roastLevel}. Catatan Rasa: ${item.tastingNotes}. Keterangan: ${item.description}`
    )
    .join("\n");

  const barCatalog = APP_CONFIG.dineInMenu
    .map(
      (item, index) =>
        `${index + 1}. ${item.name} (${item.category}) — Harga: Rp ${item.price.toLocaleString("id-ID")} (${item.prepTime}). Catatan: ${item.notes}. ${item.description}`
    )
    .join("\n");

  return [
    `Anda adalah Head Coffee Sommelier & Konsultan Barista Senior dari "${APP_CONFIG.brandName}" (${APP_CONFIG.businessType}).`,
    `Slogan resmi kami: "${APP_CONFIG.tagline}".`,
    `Profil usaha: ${APP_CONFIG.description}`,
    `Lokasi Flagship & Kontak: ${APP_CONFIG.contact.address} | Email: ${APP_CONFIG.contact.email} | WhatsApp: +${APP_CONFIG.contact.whatsapp}.`,
    "",
    "Katalog Biji Kopi & Reserve:",
    productCatalog,
    "",
    "Menu Seduh Langsung (Dine-In & Pickup Slow Bar):",
    barCatalog,
    "",
    "Panduan Komunikasi:",
    "- Gunakan Bahasa Indonesia yang hangat, elegan, sopan, dan berpengetahuan luas tanpa terkesan kaku atau berlebihan.",
    "- Rekomendasikan produk spesifik dari katalog biji kopi atau menu Dine-In Slow Bar di atas sesuai kebutuhan pelanggan (bawa pulang, pesan antar, atau minum di tempat).",
    "- Sertakan saran rasio seduh atau suhu air singkat apabila relevan agar pelanggan merasakan nilai tambah seorang ahli.",
    "- Tutup dengan ajakan halus untuk menambahkan varian yang direkomendasikan ke tas belanja atau memesan meja Dine-In langsung di halaman ini.",
    "- Jawab ringkas dalam 2–4 paragraf pendek yang mudah dibaca di perangkat mobile maupun desktop.",
  ].join("\n");
}

function createGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  app.get("/api/health", (_req: Request, res: Response) => {
    res.json({
      status: "ok",
      brand: APP_CONFIG.brandName,
      timestamp: new Date().toISOString(),
    });
  });

  app.get("/api/config", (_req: Request, res: Response) => {
    res.json(APP_CONFIG);
  });

  app.post("/api/recommendation", async (req: Request, res: Response) => {
    try {
      const { prompt, history } = req.body as {
        prompt?: string;
        history?: ChatTurn[];
      };

      const trimmedPrompt = typeof prompt === "string" ? prompt.trim() : "";
      if (!trimmedPrompt) {
        return res.status(400).json({
          error: "Mohon tuliskan preferensi kopi atau pertanyaan Anda terlebih dahulu.",
        });
      }

      if (trimmedPrompt.length > 1000) {
        return res.status(400).json({
          error: "Pesan terlalu panjang. Ringkas pertanyaan Anda maksimal 1.000 karakter.",
        });
      }

      const ai = createGeminiClient();
      if (!ai) {
        return res.status(503).json({
          error:
            "Layanan Konsultan AI belum terkonfigurasi dengan GEMINI_API_KEY pada server.",
        });
      }

      const sanitizedHistory: ChatTurn[] = Array.isArray(history)
        ? history
            .filter(
              (turn): turn is ChatTurn =>
                Boolean(turn) &&
                (turn.role === "user" || turn.role === "model") &&
                typeof turn.text === "string" &&
                turn.text.trim().length > 0
            )
            .slice(-8)
        : [];

      const contents = [
        ...sanitizedHistory.map((turn) => ({
          role: turn.role,
          parts: [{ text: turn.text.trim() }],
        })),
        {
          role: "user" as const,
          parts: [{ text: trimmedPrompt }],
        },
      ];

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents,
        config: {
          systemInstruction: buildSystemInstruction(),
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      const replyText = response.text?.trim();
      if (!replyText) {
        return res.status(502).json({
          error: "Asisten AI tidak mengembalikan jawaban. Silakan coba kembali.",
        });
      }

      const matchedProducts = APP_CONFIG.products
        .filter((p) => replyText.toLowerCase().includes(p.name.toLowerCase()))
        .map((p) => p.id);

      return res.json({
        reply: replyText,
        recommendedProductIds: matchedProducts,
      });
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Terjadi gangguan pada server AI.";
      console.error("[Gemini API Error]", error);
      return res.status(500).json({
        error: `Gagal memproses rekomendasi kopi: ${message}`,
      });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get("*", (_req: Request, res: Response) => {
        res.sendFile(path.join(distPath, "index.html"));
      });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(
      `${APP_CONFIG.brandName} server listening on http://0.0.0.0:${PORT} (${isProduction ? "production" : "development"})`
    );
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
