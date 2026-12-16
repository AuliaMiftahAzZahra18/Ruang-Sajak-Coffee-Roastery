import { useState, type FormEvent } from "react";
import {
  CheckCircle2,
  Coffee,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from "lucide-react";
import { APP_CONFIG } from "../../appConfig.js";
import { SafeImage } from "./SafeImage";
import {
  formatRupiah,
  type CartItem,
  type DineInBooking,
  type OrderMode,
  type SeatingSpot,
  type ServingVariant,
} from "../types";

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  orderMode: OrderMode;
  booking: DineInBooking;
  onChangeOrderMode: (mode: OrderMode) => void;
  onUpdateBooking: (next: DineInBooking) => void;
  onClose: () => void;
  onUpdateQty: (
    productId: string,
    variant: ServingVariant,
    delta: number
  ) => void;
  onRemoveItem: (productId: string, variant: ServingVariant) => void;
  onClearCart: () => void;
}

const MODE_LABELS: { id: OrderMode; label: string }[] = [
  { id: "dine-in", label: "Dine-In" },
  { id: "pickup", label: "Ambil di Bar" },
  { id: "delivery", label: "Kirim Kurir" },
];

export function CartDrawer({
  isOpen,
  items,
  orderMode,
  booking,
  onChangeOrderMode,
  onUpdateBooking,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
}: CartDrawerProps) {
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");
  const [confirmedOrder, setConfirmedOrder] = useState<{
    orderNumber: string;
    mode: OrderMode;
    total: number;
    customerName: string;
    itemCount: number;
    tableLabel?: string;
    arrivalWindow: string;
    baristaNote?: string;
  } | null>(null);

  if (!isOpen) return null;

  const seatingSpots = APP_CONFIG.seatingAreas as SeatingSpot[];
  const selectedSpot =
    seatingSpots.find((s) => s.id === booking.tableId) ?? seatingSpots[0];

  const subtotal = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const freeShippingThreshold = 300000;
  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - subtotal);

  const canSubmitEmptyDineIn = orderMode === "dine-in" && items.length === 0;

  const buildWhatsAppOrderUrl = () => {
    const modeHeader =
      orderMode === "dine-in"
        ? `DINE-IN · Meja ${selectedSpot.id} (${selectedSpot.area}) · ${booking.guestCount} Tamu · ${booking.arrivalWindow}`
        : orderMode === "pickup"
          ? `AMBIL DI BAR (PICKUP) · ${booking.arrivalWindow}`
          : "PENGIRIMAN KURIR";

    const lines =
      items.length > 0
        ? items.map(
            (item, idx) =>
              `${idx + 1}. ${item.product.name} (${item.variant}) x${item.quantity} — ${formatRupiah(
                item.product.price * item.quantity
              )}`
          )
        : ["(Reservasi tempat duduk terlebih dahulu, menu dipesan saat tiba)"];

    const message = [
      `Halo ${APP_CONFIG.brandName}, saya ingin membuat pesanan:`,
      `Layanan: ${modeHeader}`,
      "",
      ...lines,
      "",
      items.length > 0 ? `Total: ${formatRupiah(subtotal)}` : "",
      customerName ? `Nama: ${customerName}` : "",
      customerPhone ? `No. Telepon: ${customerPhone}` : "",
      orderMode === "delivery" && customerAddress
        ? `Alamat: ${customerAddress}`
        : "",
      booking.baristaNote ? `Catatan Barista: ${booking.baristaNote}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    return `https://wa.me/${APP_CONFIG.contact.whatsapp}?text=${encodeURIComponent(
      message
    )}`;
  };

  const handleConfirmOrder = (e: FormEvent) => {
    e.preventDefault();
    if (
      (items.length === 0 && orderMode !== "dine-in") ||
      !customerName.trim() ||
      !customerPhone.trim()
    ) {
      return;
    }
    if (orderMode === "delivery" && !customerAddress.trim()) {
      return;
    }

    const prefix =
      orderMode === "dine-in"
        ? "DINE"
        : orderMode === "pickup"
          ? "PICK"
          : "RS";
    const orderNumber = `${prefix}-${String(
      Math.floor(1000 + Math.random() * 9000)
    )}`;

    setConfirmedOrder({
      orderNumber,
      mode: orderMode,
      total: subtotal,
      customerName: customerName.trim(),
      itemCount: totalCount,
      tableLabel:
        orderMode === "dine-in"
          ? `${selectedSpot.id} · ${selectedSpot.area} (${booking.guestCount} Tamu)`
          : undefined,
      arrivalWindow: booking.arrivalWindow,
      baristaNote: booking.baristaNote.trim() || undefined,
    });
    onClearCart();
  };

  const handleClose = () => {
    setConfirmedOrder(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#1A1615]/60 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Tas & Pesanan Langsung"
    >
      <div className="flex h-full w-full max-w-md flex-col bg-[#FAF8F5] text-[#1A1615] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#1A1615]/10 px-6 py-5">
          <div className="flex items-center gap-3">
            <ShoppingBag className="h-5 w-5 text-[#1A1615]" />
            <h2 className="font-serif text-2xl font-semibold tracking-tight">
              Pesanan Anda
            </h2>
            <span className="text-xs font-medium text-[#1A1615]/60 tabular-nums">
              ({totalCount})
            </span>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="inline-flex h-10 w-10 items-center justify-center rounded-sm text-[#1A1615]/70 transition-colors hover:bg-[#1A1615]/5 hover:text-[#1A1615]"
            aria-label="Tutup Pesanan"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {confirmedOrder ? (
            <div className="border border-[#1A1615]/10 bg-white p-6">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-sm bg-[#1A1615] text-[#D4AF37]">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#8A6D1B]">
                {confirmedOrder.mode === "dine-in"
                  ? "Tiket Meja & Barista Aktif"
                  : confirmedOrder.mode === "pickup"
                    ? "Tiket Pengambilan Bar"
                    : "Konfirmasi Pengiriman"}
              </p>
              <h3 className="mt-1 font-serif text-2xl font-semibold text-[#1A1615]">
                Tiket #{confirmedOrder.orderNumber} Diterima
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#1A1615]/75">
                Terima kasih,{" "}
                <span className="font-semibold">
                  {confirmedOrder.customerName}
                </span>
                .{" "}
                {confirmedOrder.mode === "dine-in" ? (
                  <>
                    Meja{" "}
                    <span className="font-semibold">
                      {confirmedOrder.tableLabel}
                    </span>{" "}
                    ({confirmedOrder.arrivalWindow}) telah kami tandai.{" "}
                    {confirmedOrder.itemCount > 0
                      ? `Barista sedang menyiapkan ${confirmedOrder.itemCount} item pesanan Anda.`
                      : "Silakan pesan seduhan saat tiba atau tambah menu kapan saja."}
                  </>
                ) : confirmedOrder.mode === "pickup" ? (
                  <>
                    Sebanyak {confirmedOrder.itemCount} item akan siap di meja
                    Pick-Up Senopati pada{" "}
                    <span className="font-semibold">
                      {confirmedOrder.arrivalWindow}
                    </span>
                    .
                  </>
                ) : (
                  <>
                    Tim roastery kami menyiapkan {confirmedOrder.itemCount} item
                    dengan total{" "}
                    <span className="font-semibold tabular-nums">
                      {formatRupiah(confirmedOrder.total)}
                    </span>
                    .
                  </>
                )}
              </p>

              {confirmedOrder.total > 0 && (
                <div className="mt-4 flex items-center justify-between border-t border-[#1A1615]/10 pt-3 text-sm">
                  <span className="text-[#1A1615]/70">Total Tagihan</span>
                  <span className="font-semibold text-[#1A1615] tabular-nums">
                    {formatRupiah(confirmedOrder.total)}
                  </span>
                </div>
              )}

              {confirmedOrder.baristaNote && (
                <p className="mt-2 text-xs text-[#1A1615]/65">
                  Catatan Barista: {confirmedOrder.baristaNote}
                </p>
              )}

              <button
                type="button"
                onClick={handleClose}
                className="mt-6 w-full bg-[#1A1615] px-5 py-3 text-sm font-medium text-[#FAF8F5] transition-colors hover:bg-[#2F2826]"
              >
                Kembali ke Beranda
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Fulfillment Mode Selector */}
              <div>
                <p className="mb-2 text-[11px] font-semibold tracking-[0.12em] uppercase text-[#1A1615]/60">
                  Metode Pemesanan
                </p>
                <div
                  className="grid grid-cols-3 gap-1 bg-[#EAE3D7] p-1"
                  role="tablist"
                  aria-label="Pilih metode pemesanan"
                >
                  {MODE_LABELS.map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      role="tab"
                      aria-selected={orderMode === mode.id}
                      onClick={() => onChangeOrderMode(mode.id)}
                      className={`py-2 text-xs font-semibold transition-colors ${
                        orderMode === mode.id
                          ? "bg-[#1A1615] text-[#FAF8F5]"
                          : "text-[#1A1615]/75 hover:text-[#1A1615]"
                      }`}
                    >
                      {mode.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Mode-Specific Summary Banner */}
              {orderMode === "dine-in" && (
                <div className="border border-[#D4AF37]/40 bg-[#F3EFE8] p-3.5 text-xs text-[#1A1615]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold">
                      Meja {selectedSpot.id} · {selectedSpot.area}
                    </span>
                    <span className="text-[#8A6D1B] tabular-nums">
                      {booking.guestCount} Tamu · {booking.arrivalWindow}
                    </span>
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    <select
                      value={booking.tableId}
                      onChange={(e) =>
                        onUpdateBooking({ ...booking, tableId: e.target.value })
                      }
                      aria-label="Pilih meja"
                      className="border border-[#1A1615]/15 bg-white px-2.5 py-1.5 text-xs text-[#1A1615]"
                    >
                      {seatingSpots
                        .filter((s) => s.status === "Tersedia")
                        .map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.id} — {s.area}
                          </option>
                        ))}
                    </select>
                    <select
                      value={booking.arrivalWindow}
                      onChange={(e) =>
                        onUpdateBooking({
                          ...booking,
                          arrivalWindow: e.target.value,
                        })
                      }
                      aria-label="Pilih waktu tiba"
                      className="border border-[#1A1615]/15 bg-white px-2.5 py-1.5 text-xs text-[#1A1615]"
                    >
                      {["Sudah di Meja", "+15 Menit", "+30 Menit", "+60 Menit"].map(
                        (win) => (
                          <option key={win} value={win}>
                            {win}
                          </option>
                        )
                      )}
                    </select>
                  </div>
                </div>
              )}

              {orderMode === "pickup" && (
                <div className="border border-[#1A1615]/10 bg-[#F3EFE8] p-3.5 text-xs text-[#1A1615]">
                  <p className="font-semibold">
                    Ambil Langsung di Slow Bar Senopati
                  </p>
                  <select
                    value={booking.arrivalWindow}
                    onChange={(e) =>
                      onUpdateBooking({
                        ...booking,
                        arrivalWindow: e.target.value,
                      })
                    }
                    aria-label="Waktu pengambilan"
                    className="mt-2 w-full border border-[#1A1615]/15 bg-white px-2.5 py-1.5 text-xs text-[#1A1615]"
                  >
                    {["15 Menit Lagi", "30 Menit Lagi", "45 Menit Lagi", "60 Menit Lagi"].map(
                      (win) => (
                        <option key={win} value={win}>
                          Siap dalam {win}
                        </option>
                      )
                    )}
                  </select>
                </div>
              )}

              {orderMode === "delivery" && items.length > 0 && (
                <div className="border border-[#1A1615]/10 bg-[#F3EFE8] px-4 py-3 text-xs text-[#1A1615]/80">
                  {remainingForFreeShipping === 0 ? (
                    <span>
                      Pengiriman prioritas Jakarta gratis telah aktif untuk pesanan ini.
                    </span>
                  ) : (
                    <span>
                      Tambah{" "}
                      <strong className="tabular-nums">
                        {formatRupiah(remainingForFreeShipping)}
                      </strong>{" "}
                      lagi untuk kurir prioritas tanpa biaya kirim.
                    </span>
                  )}
                </div>
              )}

              {items.length === 0 ? (
                <div className="border border-[#1A1615]/10 bg-white p-6 text-center">
                  <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-sm bg-[#F3EFE8] text-[#1A1615]/55">
                    <Coffee className="h-5 w-5" />
                  </div>
                  <p className="font-serif text-xl font-medium text-[#1A1615]">
                    {canSubmitEmptyDineIn
                      ? "Reservasi Meja Siap Dikonfirmasi"
                      : "Tas pesanan masih kosong"}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#1A1615]/65">
                    {canSubmitEmptyDineIn
                      ? "Anda dapat langsung mengisi nama di bawah untuk mengamankan kursi, atau memilih minuman dari Menu Seduh Langsung."
                      : "Pilih biji kopi atau menu seduh Slow Bar terlebih dahulu untuk melanjutkan."}
                  </p>
                </div>
              ) : (
                <ul className="divide-y divide-[#1A1615]/10">
                  {items.map((item) => (
                    <li
                      key={`${item.product.id}-${item.variant}`}
                      className="flex gap-4 py-4 first:pt-0"
                    >
                      {item.product.image ? (
                        <SafeImage
                          src={item.product.image}
                          alt={item.product.name}
                          containerClassName="h-18 w-18 shrink-0 rounded-sm"
                          fallbackTitle={item.product.name}
                        />
                      ) : (
                        <div className="flex h-18 w-18 shrink-0 items-center justify-center rounded-sm bg-[#1A1615] text-[#D4AF37]">
                          <Coffee className="h-5 w-5" />
                        </div>
                      )}
                      <div className="flex flex-1 flex-col justify-between">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-sm font-semibold text-[#1A1615]">
                              {item.product.name}
                            </p>
                            <p className="mt-0.5 text-xs text-[#1A1615]/60">
                              {item.variant} · {item.product.unit}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              onRemoveItem(item.product.id, item.variant)
                            }
                            className="p-1 text-[#1A1615]/45 transition-colors hover:text-[#1A1615]"
                            aria-label={`Hapus ${item.product.name}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                          <div className="inline-flex items-center border border-[#1A1615]/15 bg-white">
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateQty(item.product.id, item.variant, -1)
                              }
                              className="flex h-8 w-8 items-center justify-center text-[#1A1615]/75 hover:bg-[#1A1615]/5"
                              aria-label="Kurangi jumlah"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="w-8 text-center text-xs font-semibold tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateQty(item.product.id, item.variant, 1)
                              }
                              className="flex h-8 w-8 items-center justify-center text-[#1A1615]/75 hover:bg-[#1A1615]/5"
                              aria-label="Tambah jumlah"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <span className="text-sm font-semibold text-[#1A1615] tabular-nums">
                            {formatRupiah(item.product.price * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}

              {(items.length > 0 || canSubmitEmptyDineIn) && (
                <form
                  onSubmit={handleConfirmOrder}
                  className="space-y-3 border-t border-[#1A1615]/10 pt-5"
                >
                  <p className="text-xs font-semibold tracking-[0.12em] uppercase text-[#1A1615]/70">
                    {orderMode === "dine-in"
                      ? "Identitas Tamu Dine-In"
                      : orderMode === "pickup"
                        ? "Identitas Pengambil Pesanan"
                        : "Data Pengiriman & Verifikasi"}
                  </p>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Nama Lengkap"
                    className="w-full border border-[#1A1615]/15 bg-white px-3.5 py-2.5 text-sm text-[#1A1615] placeholder:text-[#1A1615]/40 focus:border-[#D4AF37] focus:outline-none"
                  />
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="Nomor WhatsApp Aktif (mis. 0812...)"
                    className="w-full border border-[#1A1615]/15 bg-white px-3.5 py-2.5 text-sm text-[#1A1615] placeholder:text-[#1A1615]/40 focus:border-[#D4AF37] focus:outline-none"
                  />
                  {orderMode === "delivery" ? (
                    <textarea
                      rows={2}
                      required
                      value={customerAddress}
                      onChange={(e) => setCustomerAddress(e.target.value)}
                      placeholder="Alamat Pengiriman Lengkap & Kode Pos"
                      className="w-full border border-[#1A1615]/15 bg-white px-3.5 py-2.5 text-sm text-[#1A1615] placeholder:text-[#1A1615]/40 focus:border-[#D4AF37] focus:outline-none"
                    />
                  ) : (
                    <input
                      type="text"
                      value={booking.baristaNote}
                      onChange={(e) =>
                        onUpdateBooking({
                          ...booking,
                          baristaNote: e.target.value,
                        })
                      }
                      placeholder="Catatan khusus untuk barista (opsional)"
                      className="w-full border border-[#1A1615]/15 bg-white px-3.5 py-2.5 text-sm text-[#1A1615] placeholder:text-[#1A1615]/40 focus:border-[#D4AF37] focus:outline-none"
                    />
                  )}

                  {items.length > 0 && (
                    <div className="flex items-center justify-between border-t border-[#1A1615]/10 pt-4">
                      <span className="text-sm text-[#1A1615]/75">
                        Subtotal Pesanan
                      </span>
                      <span className="text-lg font-semibold text-[#1A1615] tabular-nums">
                        {formatRupiah(subtotal)}
                      </span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-2.5 pt-2">
                    <button
                      type="submit"
                      className="w-full bg-[#1A1615] px-5 py-3.5 text-sm font-medium text-[#FAF8F5] transition-colors hover:bg-[#2E2725]"
                    >
                      {orderMode === "dine-in"
                        ? "Kirim Tiket Dine-In ke Barista"
                        : orderMode === "pickup"
                          ? "Konfirmasi Ambil di Bar"
                          : "Konfirmasi Pesanan (COD / Transfer)"}
                    </button>
                    <a
                      href={buildWhatsAppOrderUrl()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex w-full items-center justify-center border border-[#1A1615]/20 bg-white px-5 py-3 text-sm font-medium text-[#1A1615] transition-colors hover:border-[#1A1615]"
                    >
                      Kirim Langsung via WhatsApp Barista
                    </a>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
