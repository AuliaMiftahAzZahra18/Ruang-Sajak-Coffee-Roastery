import { useEffect, useRef, useState, type FormEvent } from "react";
import { Coffee, Plus, Send, X } from "lucide-react";
import { APP_CONFIG } from "../../appConfig.js";
import { formatRupiah, type ChatMessage, type OrderableItem, type Product, type ServingVariant } from "../types";

interface SommelierDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onAddToCart: (product: OrderableItem, variant: ServingVariant) => void;
}

const STARTER_PROMPTS = [
  "Saya suka seduh V60 pagi hari dengan rasa buah yang segar",
  "Rekomendasi biji kopi untuk espresso dengan body tebal & cokelat",
  "Kopi siap minum dingin untuk bingkisan klien eksekutif",
];

export function SommelierDrawer({
  isOpen,
  onClose,
  onAddToCart,
}: SommelierDrawerProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "model",
      text: `Selamat datang di meja konsultasi ${APP_CONFIG.brandName}. Ceritakan alat seduh Anda atau karakter rasa yang sedang Anda cari, dan saya akan pilihkan biji kopi terbaik dari sangraian terbaru kami.`,
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const listRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isOpen && listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, isOpen, isLoading]);

  if (!isOpen) return null;

  const sendPrompt = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || isLoading) return;

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      text: trimmed,
    };

    const historyPayload = messages
      .filter((m) => m.id !== "welcome" && !m.error)
      .map((m) => ({ role: m.role, text: m.text }));

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/recommendation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: trimmed,
          history: historyPayload,
        }),
      });

      const data = (await response.json()) as {
        reply?: string;
        recommendedProductIds?: string[];
        error?: string;
      };

      if (!response.ok || !data.reply) {
        throw new Error(
          data.error || "Layanan Sommelier AI sedang mengalami kendala."
        );
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `model-${Date.now()}`,
          role: "model",
          text: data.reply!,
          recommendedProductIds: data.recommendedProductIds ?? [],
        },
      ]);
    } catch (err) {
      const errorMessage =
        err instanceof Error
          ? err.message
          : "Tidak dapat terhubung ke server rekomendasi.";
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: "model",
          text: errorMessage,
          error: true,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendPrompt(input);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#1A1615]/60 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Konsultan Barista AI"
    >
      <div className="flex h-full w-full max-w-md flex-col bg-[#FAF8F5] text-[#1A1615] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#1A1615]/10 bg-[#1A1615] px-6 py-5 text-[#FAF8F5]">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-sm border border-[#D4AF37]/50 bg-[#D4AF37]/10 text-[#D4AF37]">
              <Coffee className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-serif text-xl font-semibold tracking-tight text-[#FAF8F5]">
                Konsultan Barista AI
              </h2>
              <p className="text-xs text-[#FAF8F5]/65">
                Rekomendasi Seduh &amp; Biji Kopi Pribadi
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 w-10 items-center justify-center rounded-sm text-[#FAF8F5]/75 transition-colors hover:bg-[#FAF8F5]/10 hover:text-[#FAF8F5]"
            aria-label="Tutup Konsultan AI"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div ref={listRef} className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
          {messages.map((msg) => {
            const matchedProducts = (msg.recommendedProductIds ?? [])
              .map((id) => APP_CONFIG.products.find((p) => p.id === id))
              .filter((p): p is Product => Boolean(p));

            return (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.role === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[88%] px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                    msg.role === "user"
                      ? "bg-[#1A1615] text-[#FAF8F5]"
                      : msg.error
                        ? "border border-red-300 bg-red-50 text-red-900"
                        : "border border-[#1A1615]/10 bg-white text-[#1A1615]"
                  }`}
                >
                  {msg.text}
                </div>

                {matchedProducts.length > 0 && (
                  <div className="mt-2.5 w-full max-w-[88%] space-y-2">
                    {matchedProducts.map((product) => (
                      <div
                        key={product.id}
                        className="flex items-center justify-between gap-3 border border-[#1A1615]/10 bg-[#F3EFE8] px-3.5 py-2.5"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-[#1A1615]">
                            {product.name}
                          </p>
                          <p className="text-[11px] text-[#1A1615]/65 tabular-nums">
                            {formatRupiah(product.price)} · {product.roastLevel}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            onAddToCart(
                              {
                                id: product.id,
                                name: product.name,
                                price: product.price,
                                unit: product.unit,
                                image: product.image,
                                source: "retail",
                              },
                              "Whole Bean"
                            )
                          }
                          className="inline-flex shrink-0 items-center gap-1 bg-[#1A1615] px-3 py-1.5 text-xs font-medium text-[#FAF8F5] transition-colors hover:bg-[#2F2826]"
                        >
                          <Plus className="h-3.5 w-3.5 text-[#D4AF37]" />
                          Tambah
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}

          {isLoading && (
            <div className="flex items-start">
              <div className="border border-[#1A1615]/10 bg-white px-4 py-3 text-xs font-medium text-[#1A1615]/60">
                Meracik rekomendasi terbaik untuk Anda...
              </div>
            </div>
          )}

          {messages.length <= 1 && !isLoading && (
            <div className="space-y-2 pt-2">
              <p className="text-xs font-medium text-[#1A1615]/55">
                Contoh pertanyaan cepat:
              </p>
              <div className="flex flex-col gap-2">
                {STARTER_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => void sendPrompt(prompt)}
                    className="border border-[#1A1615]/15 bg-white px-3.5 py-2.5 text-left text-xs font-medium text-[#1A1615]/85 transition-colors hover:border-[#D4AF37] hover:bg-[#FAF8F5]"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <form
          onSubmit={handleSubmit}
          className="border-t border-[#1A1615]/10 bg-white px-5 py-4"
        >
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Tulis alat seduh atau selera rasa Anda..."
              disabled={isLoading}
              className="min-w-0 flex-1 border border-[#1A1615]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm text-[#1A1615] placeholder:text-[#1A1615]/40 focus:border-[#D4AF37] focus:outline-none disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center bg-[#1A1615] text-[#D4AF37] transition-colors hover:bg-[#2F2826] disabled:opacity-45"
              aria-label="Kirim pertanyaan"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
