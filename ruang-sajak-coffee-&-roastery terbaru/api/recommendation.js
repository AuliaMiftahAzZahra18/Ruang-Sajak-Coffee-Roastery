import { GoogleGenAI, ThinkingLevel } from "@google/genai";
import { APP_CONFIG } from "../appConfig.js";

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
    "Menu Seduh Langsung & Hidangan (Dine-In / Pickup):",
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

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const rawBody = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
    const prompt = typeof rawBody.prompt === "string" ? rawBody.prompt.trim() : "";
    const history = Array.isArray(rawBody.history) ? rawBody.history : [];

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
        error: "GEMINI_API_KEY belum diatur pada Environment Variables Vercel Anda.",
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

    return res.status(200).json({
      reply: replyText,
      recommendedProductIds,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Terjadi gangguan pada server AI.";
    console.error("[Vercel Gemini API Error]", error);
    return res.status(500).json({
      error: `Gagal memproses rekomendasi kopi: ${message}`,
    });
  }
}
