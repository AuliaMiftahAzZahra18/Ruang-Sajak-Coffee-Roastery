import { useEffect, useState, type FormEvent } from "react";
import {
  Building2,
  Check,
  CheckCircle2,
  Coffee,
  Copy,
  Minus,
  Plus,
  QrCode,
  ShoppingBag,
  Trash2,
  Wallet,
  X,
} from "lucide-react";
import { APP_CONFIG } from "../../appConfig.js";
import { SafeImage } from "./SafeImage";
import {
  formatRupiah,
  type CartItem,
  type DineInBooking,
  type MemberAccount,
  type OrderMode,
  type PaymentMethod,
  type SavedOrder,
  type SeatingSpot,
  type ServingVariant,
} from "../types";

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  orderMode: OrderMode;
  booking: DineInBooking;
  seatingSpots: SeatingSpot[];
  currentUser: MemberAccount | null;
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
  onOrderConfirmed: (order: SavedOrder) => void;
}

const MODE_LABELS: { id: OrderMode; label: string }[] = [
  { id: "dine-in", label: "Dine-In" },
  { id: "pickup", label: "Ambil di Bar" },
  { id: "delivery", label: "Kirim Kurir" },
];

function getPaymentLabel(method: PaymentMethod, mode: OrderMode): string {
  if (method === "qris") return "QRIS";
  if (method === "transfer") return "Transfer Bank";
  return mode === "delivery" ? "COD (Bayar di Tempat)" : "Bayar di Kasir";
}

export function CartDrawer({
  isOpen,
  items,
  orderMode,
  booking,
  seatingSpots,
  currentUser,
  onChangeOrderMode,
  onUpdateBooking,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onOrderConfirmed,
}: CartDrawerProps) {
  const [customerName, setCustomerName] = useState(currentUser?.name ?? "");
  const [customerPhone, setCustomerPhone] = useState(currentUser?.phone ?? "");
  const [customerAddress, setCustomerAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("qris");
  const [copiedAccount, setCopiedAccount] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<SavedOrder | null>(null);

  useEffect(() => {
    if (currentUser) {
      setCustomerName((prev) => prev || currentUser.name);
      setCustomerPhone((prev) => prev || currentUser.phone);
    }
  }, [currentUser]);

  if (!isOpen) return null;

  const selectedSpot =
    seatingSpots.find((s) => s.id === booking.tableId) ??
    seatingSpots.find((s) => s.status === "Tersedia") ??
    seatingSpots[0];

  const subtotal = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const freeShippingThreshold = 300000;
  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - subtotal);

  const canSubmitEmptyDineIn = orderMode === "dine-in" && items.length === 0;

  const handleCopyAccount = async (accountNumber: string) => {
    try {
      await navigator.clipboard.writeText(accountNumber.replace(/-/g, ""));
      setCopiedAccount(accountNumber);
      window.setTimeout(() => setCopiedAccount(null), 1600);
    } catch {
      setCopiedAccount(accountNumber);
      window.setTimeout(() => setCopiedAccount(null), 1600);
    }
  };

  const buildWhatsAppOrderUrl = (order?: SavedOrder) => {
    const activeMode = order?.mode ?? orderMode;
    const activePayment = order?.paymentMethod ?? paymentMethod;
    const paymentLabel = getPaymentLabel(activePayment, activeMode);

    if (order) {
      const msg = [
        `Halo ${APP_CONFIG.brandName}, saya mengonfirmasi pembayaran untuk:`,
        `Nomor Tiket: #${order.orderNumber}`,
        `Nama: ${order.customerName}`,
        `Layanan: ${
          order.mode === "dine-in"
            ? `Dine-In (${order.tableLabel}) · ${order.arrivalWindow}`
            : order.mode === "pickup"
              ? `Ambil di Bar · ${order.arrivalWindow}`
              : "Pengiriman Kurir"
        }`,
        `Metode Bayar: ${paymentLabel}`,
        order.total > 0 ? `Total Tagihan: ${formatRupiah(order.total)}` : "",
        order.baristaNote ? `Catatan: ${order.baristaNote}` : "",
        "",
        activePayment === "cash"
          ? "Saya akan melakukan pembayaran langsung di kasir/tempat."
          : "Berikut saya lampirkan bukti pembayaran saya.",
      ]
        .filter(Boolean)
        .join("\n");

      return `https://wa.me/${APP_CONFIG.contact.whatsapp}?text=${encodeURIComponent(
        msg
      )}`;
    }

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
      `Pembayaran: ${paymentLabel}`,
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

    const saved: SavedOrder = {
      orderNumber,
      mode: orderMode,
      paymentMethod,
      status: "Menunggu",
      total: subtotal,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      itemCount: totalCount,
      itemsSummary: items.map(
        (item) => `${item.product.name} (${item.variant}) x${item.quantity}`
      ),
      tableLabel:
        orderMode === "dine-in"
          ? `${selectedSpot.id} · ${selectedSpot.area} (${booking.guestCount} Tamu)`
          : undefined,
      arrivalWindow: booking.arrivalWindow,
      baristaNote: booking.baristaNote.trim() || undefined,
      createdAt: new Date().toISOString(),
      memberEmail: currentUser?.email,
    };

    setConfirmedOrder(saved);
    onOrderConfirmed(saved);
    onClearCart();
  };

  const handleClose = () => {
    setConfirmedOrder(null);
    onClose();
  };

  const paymentOptions: {
    id: PaymentMethod;
    label: string;
    hint: string;
  }[] = [
    { id: "cash", label: "Bayar di Kasir", hint: orderMode === "delivery" ? "Tunai / COD" : "Tunai / EDC" },
    { id: "qris", label: "QRIS", hint: "Scan semua e-wallet" },
    { id: "transfer", label: "Transfer Bank", hint: "BCA / Mandiri" },
  ];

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
            <div className="space-y-4 border border-[#1A1615]/10 bg-white p-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-sm bg-[#1A1615] text-[#D4AF37]">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <div>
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
                      ({confirmedOrder.arrivalWindow}) telah kami tandai.
                    </>
                  ) : confirmedOrder.mode === "pickup" ? (
                    <>
                      Pesanan siap di meja Pick-Up Senopati pada{" "}
                      <span className="font-semibold">
                        {confirmedOrder.arrivalWindow}
                      </span>
                      .
                    </>
                  ) : (
                    <>
                      Tim roastery kami menyiapkan {confirmedOrder.itemCount} item
                      untuk pengiriman Anda.
                    </>
                  )}
                </p>
              </div>

              {confirmedOrder.total > 0 && (
                <div className="space-y-3 border-t border-[#1A1615]/10 pt-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-[#1A1615]/70">Total Tagihan</span>
                    <span className="text-base font-semibold text-[#1A1615] tabular-nums">
                      {formatRupiah(confirmedOrder.total)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#1A1615]/65">Metode Pembayaran</span>
                    <span className="font-semibold text-[#8A6D1B]">
                      {getPaymentLabel(
                        confirmedOrder.paymentMethod,
                        confirmedOrder.mode
                      )}
                    </span>
                  </div>

                  {confirmedOrder.paymentMethod === "transfer" && (
                    <div className="space-y-2 border border-[#1A1615]/10 bg-[#FAF8F5] p-3.5 text-xs">
                      <p className="font-semibold text-[#1A1615]">
                        Rekening a.n. {APP_CONFIG.paymentConfig.accountHolder}
                      </p>
                      {APP_CONFIG.paymentConfig.banks.map((bank) => (
                        <div
                          key={bank.bankName}
                          className="flex items-center justify-between gap-2 border-t border-[#1A1615]/10 pt-2"
                        >
                          <div>
                            <p className="text-[11px] text-[#1A1615]/60">
                              {bank.bankName}
                            </p>
                            <p className="font-semibold text-[#1A1615] tabular-nums">
                              {bank.accountNumber}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleCopyAccount(bank.accountNumber)}
                            className="inline-flex items-center gap-1 border border-[#1A1615]/15 bg-white px-2.5 py-1 text-[11px] font-medium text-[#1A1615] hover:border-[#1A1615]"
                          >
                            {copiedAccount === bank.accountNumber ? (
                              <>
                                <Check className="h-3 w-3 text-[#8A6D1B]" />
                                <span>Disalin</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3" />
                                <span>Salin</span>
                              </>
                            )}
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {confirmedOrder.paymentMethod === "qris" && (
                    <div className="border border-[#1A1615]/10 bg-[#FAF8F5] p-4 text-xs leading-relaxed text-[#1A1615]/80">
                      <div className="flex items-center gap-3">
                        <div className="flex h-14 w-14 shrink-0 items-center justify-center border border-[#1A1615]/20 bg-white text-[#1A1615]">
                          <QrCode className="h-9 w-9" />
                        </div>
                        <div>
                          <p className="font-semibold text-[#1A1615]">
                            Pembayaran QRIS Resmi
                          </p>
                          <p className="mt-0.5 text-[11px] text-[#1A1615]/75">
                            {APP_CONFIG.paymentConfig.qrisMerchantId}
                          </p>
                        </div>
                      </div>
                      <p className="mt-2.5 text-[11px] text-[#1A1615]/65">
                        Scan QRIS di meja kasir dengan menyebut tiket #{confirmedOrder.orderNumber}, atau klik tombol WhatsApp di bawah untuk meminta kode QRIS langsung.
                      </p>
                    </div>
                  )}

                  {confirmedOrder.paymentMethod === "cash" && (
                    <div className="border border-[#1A1615]/10 bg-[#FAF8F5] p-3.5 text-xs leading-relaxed text-[#1A1615]/80">
                      <p className="font-semibold text-[#1A1615]">
                        {confirmedOrder.mode === "delivery"
                          ? "Bayar di Tempat (COD)"
                          : "Bayar di Kasir Ruang Sajak"}
                      </p>
                      <p className="mt-1">
                        {confirmedOrder.mode === "delivery"
                          ? "Siapkan pembayaran tunai / QRIS kurir sesuai nominal tagihan saat pesanan tiba di alamat Anda."
                          : `Tunjukkan nomor tiket #${confirmedOrder.orderNumber} kepada kasir saat melakukan pembayaran tunai/kartu di tempat.`}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {confirmedOrder.baristaNote && (
                <p className="text-xs text-[#1A1615]/65">
                  Catatan Barista: {confirmedOrder.baristaNote}
                </p>
              )}

              <div className="grid grid-cols-1 gap-2 pt-2">
                <a
                  href={buildWhatsAppOrderUrl(confirmedOrder)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center bg-[#1A1615] px-5 py-3 text-xs font-semibold text-[#FAF8F5] transition-colors hover:bg-[#2E2725]"
                >
                  {confirmedOrder.paymentMethod === "cash"
                    ? "Kirim Tiket ke WhatsApp Kasir"
                    : "Kirim Bukti Pembayaran ke WhatsApp"}
                </a>
                <button
                  type="button"
                  onClick={handleClose}
                  className="w-full border border-[#1A1615]/20 bg-white px-5 py-2.5 text-xs font-medium text-[#1A1615] transition-colors hover:border-[#1A1615]"
                >
                  Kembali ke Beranda
                </button>
              </div>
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
                  className="space-y-4 border-t border-[#1A1615]/10 pt-5"
                >
                  {/* Payment Method Selector */}
                  <div>
                    <p className="mb-2 text-xs font-semibold tracking-[0.12em] uppercase text-[#1A1615]/70">
                      Pilih Metode Pembayaran
                    </p>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                      {paymentOptions.map((opt) => {
                        const isSelected = paymentMethod === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setPaymentMethod(opt.id)}
                            className={`flex flex-col items-start border p-3 text-left transition-colors ${
                              isSelected
                                ? "border-[#D4AF37] bg-[#1A1615] text-[#FAF8F5]"
                                : "border-[#1A1615]/15 bg-white text-[#1A1615] hover:border-[#1A1615]"
                            }`}
                          >
                            <div className="flex w-full items-center justify-between gap-1">
                              <span className="text-xs font-semibold">
                                {opt.label}
                              </span>
                              {opt.id === "cash" ? (
                                <Wallet
                                  className={`h-3.5 w-3.5 shrink-0 ${
                                    isSelected ? "text-[#D4AF37]" : "text-[#8A6D1B]"
                                  }`}
                                />
                              ) : opt.id === "qris" ? (
                                <QrCode
                                  className={`h-3.5 w-3.5 shrink-0 ${
                                    isSelected ? "text-[#D4AF37]" : "text-[#8A6D1B]"
                                  }`}
                                />
                              ) : (
                                <Building2
                                  className={`h-3.5 w-3.5 shrink-0 ${
                                    isSelected ? "text-[#D4AF37]" : "text-[#8A6D1B]"
                                  }`}
                                />
                              )}
                            </div>
                            <span
                              className={`mt-1 text-[10px] ${
                                isSelected
                                  ? "text-[#D4AF37]"
                                  : "text-[#1A1615]/55"
                              }`}
                            >
                              {opt.hint}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Live Preview of Selected Payment Instructions */}
                    <div className="mt-2.5 border border-[#1A1615]/10 bg-white p-3 text-xs text-[#1A1615]/80">
                      {paymentMethod === "cash" && (
                        <p>
                          <strong className="text-[#1A1615]">Bayar di Kasir:</strong>{" "}
                          {orderMode === "delivery"
                            ? "Bayar tunai atau QRIS saat kurir tiba di lokasi Anda."
                            : "Selesaikan pembayaran tunai atau kartu langsung di meja kasir Ruang Sajak."}
                        </p>
                      )}
                      {paymentMethod === "qris" && (
                        <div>
                          <p className="font-semibold text-[#1A1615]">
                            QRIS · {APP_CONFIG.paymentConfig.accountHolder}
                          </p>
                          <p className="mt-0.5 text-[11px] text-[#1A1615]/65">
                            Mendukung BCA Mobile, Mandiri Livin, GoPay, OVO, Dana, dan ShopeePay ({APP_CONFIG.paymentConfig.qrisMerchantId}).
                          </p>
                        </div>
                      )}
                      {paymentMethod === "transfer" && (
                        <div className="space-y-1.5">
                          <p className="font-semibold text-[#1A1615]">
                            Transfer Bank a.n. {APP_CONFIG.paymentConfig.accountHolder}
                          </p>
                          {APP_CONFIG.paymentConfig.banks.map((bank) => (
                            <div
                              key={bank.bankName}
                              className="flex items-center justify-between gap-2 text-[11px]"
                            >
                              <span>
                                {bank.bankName}:{" "}
                                <strong className="tabular-nums text-[#1A1615]">
                                  {bank.accountNumber}
                                </strong>
                              </span>
                              <button
                                type="button"
                                onClick={() => handleCopyAccount(bank.accountNumber)}
                                className="inline-flex items-center gap-1 border border-[#1A1615]/15 bg-[#FAF8F5] px-2 py-0.5 text-[10px] font-medium text-[#1A1615] hover:border-[#1A1615]"
                              >
                                {copiedAccount === bank.accountNumber
                                  ? "Disalin"
                                  : "Salin"}
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="space-y-3">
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
                  </div>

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

                  <div className="grid grid-cols-1 gap-2.5 pt-1">
                    <button
                      type="submit"
                      className="w-full bg-[#1A1615] px-5 py-3.5 text-sm font-medium text-[#FAF8F5] transition-colors hover:bg-[#2E2725]"
                    >
                      {orderMode === "dine-in"
                        ? "Konfirmasi & Lihat Instruksi Bayar"
                        : orderMode === "pickup"
                          ? "Konfirmasi Ambil di Bar"
                          : "Konfirmasi & Lihat Instruksi Bayar"}
                    </button>
                    <a
                      href={buildWhatsAppOrderUrl()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex w-full items-center justify-center border border-[#1A1615]/20 bg-white px-5 py-3 text-sm font-medium text-[#1A1615] transition-colors hover:border-[#1A1615]"
                    >
                      Pesan Langsung via WhatsApp Kasir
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
