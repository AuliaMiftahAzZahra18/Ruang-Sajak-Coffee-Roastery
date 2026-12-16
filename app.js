import "dotenv/config";
import express from "express";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { GoogleGenAI, ThinkingLevel } from "@google/genai";
import { APP_CONFIG } from "./appConfig.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: "1mb" }));

function buildSystemInstruction() {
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
    "- Gunakan Bahasa Indonesia yang hangat, elegan, sopan, dan berpengetahuan luas.",
    "- Rekomendasikan produk spesifik dari katalog biji kopi atau menu Dine-In Slow Bar di atas sesuai kebutuhan pelanggan.",
    "- Sertakan saran rasio seduh atau suhu air singkat apabila relevan.",
    "- Tutup dengan ajakan halus untuk menambahkan produk ke tas belanja atau memesan meja Dine-In langsung.",
    "- Jawab ringkas dalam 2–4 paragraf pendek.",
  ].join("\n");
}

app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    brand: APP_CONFIG.brandName,
    runtime: "cpanel-production",
    timestamp: new Date().toISOString(),
  });
});

app.get("/api/config", (_req, res) => {
  res.json(APP_CONFIG);
});

app.post("/api/recommendation", async (req, res) => {
  try {
    const prompt = typeof req.body?.prompt === "string" ? req.body.prompt.trim() : "";
    const history = Array.isArray(req.body?.history) ? req.body.history : [];

    if (!prompt) {
      return res.status(400).json({
        error: "Mohon tuliskan preferensi kopi atau pertanyaan Anda terlebih dahulu.",
      });
    }

    if (prompt.length > 1000) {
      return res.status(400).json({
        error: "Pesan terlalu panjang. Ringkas pertanyaan Anda maksimal 1.000 karakter.",
      });
    }

    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      return res.status(503).json({
        error: "GEMINI_API_KEY belum diatur pada environment variables cPanel Node.js Selector.",
      });
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });

    const sanitizedHistory = history
      .filter(
        (turn) =>
          turn &&
          (turn.role === "user" || turn.role === "model") &&
          typeof turn.text === "string" &&
          turn.text.trim().length > 0
      )
      .slice(-8);

    const contents = [
      ...sanitizedHistory.map((turn) => ({
        role: turn.role,
        parts: [{ text: turn.text.trim() }],
      })),
      {
        role: "user",
        parts: [{ text: prompt }],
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

    const recommendedProductIds = APP_CONFIG.products
      .filter((p) => replyText.toLowerCase().includes(p.name.toLowerCase()))
      .map((p) => p.id);

    return res.json({
      reply: replyText,
      recommendedProductIds,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Terjadi gangguan pada server AI.";
    console.error("[Gemini API Error]", error);
    return res.status(500).json({
      error: `Gagal memproses rekomendasi kopi: ${message}`,
    });
  }
});

// Mendukung build output standar (/dist) maupun struktur (/client/dist)
const primaryDist = path.resolve(__dirname, "dist");
const fallbackClientDist = path.resolve(__dirname, "client", "dist");
const staticDir = fs.existsSync(primaryDist) ? primaryDist : fallbackClientDist;

if (fs.existsSync(staticDir)) {
  app.use(express.static(staticDir));
  app.get("*", (_req, res) => {
    res.sendFile(path.join(staticDir, "index.html"));
  });
} else {
  app.get("*", (_req, res) => {
    res.status(503).send("Build folder belum tersedia. Jalankan `npm run build` terlebih dahulu.");
  });
}

app.listen(PORT, "0.0.0.0", () => {
  console.log(`${APP_CONFIG.brandName} production server active on port ${PORT}`);
});
