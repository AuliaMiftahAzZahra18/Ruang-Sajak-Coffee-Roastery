import { useState } from "react";
import { Clock, MapPin, Minus, Plus, ShoppingBag, Users } from "lucide-react";
import { APP_CONFIG } from "../../appConfig.js";
import { SafeImage } from "./SafeImage";
import {
  formatRupiah,
  type DineInBooking,
  type DineInMenuItem,
  type OrderMode,
  type OrderableItem,
  type SeatingSpot,
  type ServingVariant,
} from "../types";

interface DineInSectionProps {
  orderMode: OrderMode;
  onChangeOrderMode: (mode: OrderMode) => void;
  booking: DineInBooking;
  onUpdateBooking: (next: DineInBooking) => void;
  seatingSpots: SeatingSpot[];
  onAddBarItem: (item: OrderableItem, variant: ServingVariant) => void;
  onOpenCart: () => void;
  totalCartItems: number;
}

const MENU_CATEGORIES = [
  "Semua Menu",
  "Manual Brew",
  "Espresso & Milk",
  "Non-Kopi",
  "Makanan Utama",
  "Pastry & Camilan",
];
const ARRIVAL_WINDOWS = ["Sudah di Meja", "+15 Menit", "+30 Menit", "+60 Menit"];
const PICKUP_WINDOWS = ["15 Menit Lagi", "30 Menit Lagi", "45 Menit Lagi", "60 Menit Lagi"];

export function DineInSection({
  orderMode,
  onChangeOrderMode,
  booking,
  onUpdateBooking,
  seatingSpots,
  onAddBarItem,
  onOpenCart,
  totalCartItems,
}: DineInSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState("Semua Menu");
  const [tempSelections, setTempSelections] = useState<Record<string, "Panas" | "Dingin">>({});
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);

  const menuItems = APP_CONFIG.dineInMenu as DineInMenuItem[];

  const filteredMenu =
    selectedCategory === "Semua Menu"
      ? menuItems
      : menuItems.filter((item) => item.category === selectedCategory);

  const selectedSpot =
    seatingSpots.find((s) => s.id === booking.tableId) ??
    seatingSpots.find((s) => s.status === "Tersedia") ??
    seatingSpots[0];

  const getTempForItem = (item: DineInMenuItem): "Panas" | "Dingin" =>
    tempSelections[item.id] ??
    (item.id === "bar-sajak-latte" || item.id === "bar-uji-matcha" || item.id === "bar-hazelnut-oat"
      ? "Dingin"
      : "Panas");

  const handleOrderBarItem = (item: DineInMenuItem) => {
    const variant: ServingVariant = item.supportsTemp
      ? getTempForItem(item)
      : item.category === "Pastry & Camilan" || item.category === "Makanan Utama"
        ? "Hangat"
        : item.id === "bar-cold-brew-glass" || item.id === "bar-japanese-flores"
          ? "Dingin"
          : "Panas";

    if (orderMode === "delivery") {
      onChangeOrderMode("dine-in");
    }

    onAddBarItem(
      {
        id: item.id,
        name: item.name,
        price: item.price,
        unit: item.prepTime,
        image: item.image,
        source: "bar",
      },
      variant
    );

    setRecentlyAddedId(item.id);
    window.setTimeout(() => {
      setRecentlyAddedId((curr) => (curr === item.id ? null : curr));
    }, 1100);
  };

  return (
    <section
      id="dine-in"
      className="border-b border-[#1A1615]/10 bg-white py-16 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 border-b border-[#1A1615]/10 pb-8 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#8A6D1B]">
              Pesan Langsung &amp; Dine-In Slow Bar
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-balance text-[#1A1615] sm:text-4xl">
              Pesan dari Meja atau Jadwalkan Kedatangan
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#1A1615]/70">
              Nikmati pilihan seduhan kopi dan hidangan dapur kami dengan kisaran harga Rp 25.000 – Rp 50.000, siap disajikan di meja atau diambil di bar.
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex h-11 items-center gap-2 border border-[#1A1615]/20 bg-[#FAF8F5] px-5 text-xs font-medium text-[#1A1615] transition-colors hover:border-[#1A1615] whitespace-nowrap shrink-0"
          >
            <ShoppingBag className="h-4 w-4 text-[#8A6D1B]" />
            <span>Buka Ringkasan Pesanan</span>
            {totalCartItems > 0 && (
              <span className="font-semibold text-[#8A6D1B] tabular-nums">
                ({totalCartItems})
              </span>
            )}
          </button>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Slow Bar & Kitchen Ready-to-Serve Menu with Photos */}
          <div className="lg:col-span-7">
            <div className="flex flex-col gap-4 pb-5 sm:flex-row sm:items-center sm:justify-between">
              <h3 className="font-serif text-2xl font-semibold text-[#1A1615]">
                Menu Kopi &amp; Hidangan Langsung
              </h3>
              <div
                className="flex flex-wrap items-center gap-1 bg-[#F3EFE8] p-1"
                role="tablist"
                aria-label="Filter menu dine-in"
              >
                {MENU_CATEGORIES.map((category) => {
                  const isActive = selectedCategory === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setSelectedCategory(category)}
                      className={`px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        isActive
                          ? "bg-[#1A1615] text-[#FAF8F5]"
                          : "text-[#1A1615]/70 hover:text-[#1A1615]"
                      }`}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="divide-y divide-[#1A1615]/10 border-y border-[#1A1615]/10">
              {filteredMenu.map((item) => {
                const activeTemp = getTempForItem(item);
                const isAdded = recentlyAddedId === item.id;

                return (
                  <div
                    key={item.id}
                    className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center"
                  >
                    <div className="aspect-[4/3] w-full shrink-0 overflow-hidden bg-[#ECE6DC] sm:w-32">
                      <SafeImage
                        src={item.image}
                        alt={item.name}
                        containerClassName="h-full w-full"
                        className="h-full w-full object-cover"
                        fallbackTitle={item.name}
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#8A6D1B]">
                        <span className="font-medium">{item.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#1A1615]/60">Siap {item.prepTime}</span>
                      </div>
                      <h4 className="mt-1 font-serif text-xl font-semibold text-[#1A1615]">
                        {item.name}
                      </h4>
                      <p className="mt-1 text-xs font-medium text-[#1A1615]/75">
                        {item.notes}
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-[#1A1615]/65">
                        {item.description}
                      </p>
                    </div>

                    <div className="flex shrink-0 flex-row items-center justify-between gap-3 sm:flex-col sm:items-end">
                      <p className="text-base font-semibold text-[#1A1615] tabular-nums">
                        {formatRupiah(item.price)}
                      </p>

                      <div className="flex items-center gap-2">
                        {item.supportsTemp && (
                          <div className="inline-flex border border-[#1A1615]/15 bg-[#FAF8F5] p-0.5">
                            {(["Panas", "Dingin"] as const).map((temp) => (
                              <button
                                key={temp}
                                type="button"
                                onClick={() =>
                                  setTempSelections((prev) => ({
                                    ...prev,
                                    [item.id]: temp,
                                  }))
                                }
                                className={`px-2.5 py-1 text-[11px] font-medium transition-colors ${
                                  activeTemp === temp
                                    ? "bg-[#1A1615] text-[#FAF8F5]"
                                    : "text-[#1A1615]/70 hover:text-[#1A1615]"
                                }`}
                              >
                                {temp}
                              </button>
                            ))}
                          </div>
                        )}

                        <button
                          type="button"
                          onClick={() => handleOrderBarItem(item)}
                          className={`inline-flex h-9 items-center gap-1.5 px-3.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                            isAdded
                              ? "bg-[#D4AF37] text-[#1A1615]"
                              : "bg-[#1A1615] text-[#FAF8F5] hover:bg-[#2F2826]"
                          }`}
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>{isAdded ? "Ditambahkan" : "Pesan"}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Interactive Dine-In Table / Pickup Tool */}
          <div className="lg:col-span-5">
            <div className="sticky top-24 border border-[#1A1615]/10 bg-[#FAF8F5] p-6 sm:p-7">
              <div className="flex items-center justify-between gap-3 border-b border-[#1A1615]/10 pb-4">
                <div>
                  <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#8A6D1B]">
                    Konfigurasi Layanan
                  </p>
                  <h3 className="mt-1 font-serif text-2xl font-semibold text-[#1A1615]">
                    Meja &amp; Waktu Layanan
                  </h3>
                </div>
              </div>

              {/* Mode Switcher */}
              <div
                className="mt-5 grid grid-cols-2 gap-1 bg-[#EAE3D7] p-1"
                role="tablist"
                aria-label="Pilih mode pesan langsung"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={orderMode === "dine-in"}
                  onClick={() => onChangeOrderMode("dine-in")}
                  className={`py-2.5 text-xs font-semibold transition-colors ${
                    orderMode === "dine-in"
                      ? "bg-[#1A1615] text-[#FAF8F5]"
                      : "text-[#1A1615]/75 hover:text-[#1A1615]"
                  }`}
                >
                  Dine-In di Meja
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={orderMode === "pickup"}
                  onClick={() => onChangeOrderMode("pickup")}
                  className={`py-2.5 text-xs font-semibold transition-colors ${
                    orderMode === "pickup"
                      ? "bg-[#1A1615] text-[#FAF8F5]"
                      : "text-[#1A1615]/75 hover:text-[#1A1615]"
                  }`}
                >
                  Ambil di Bar (Pickup)
                </button>
              </div>

              {orderMode !== "pickup" ? (
                <div className="mt-6 space-y-5">
                  <div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#1A1615]">
                        Pilih Meja atau Kursi Slow Bar
                      </span>
                      <span className="text-[#1A1615]/60">Senopati Flagship</span>
                    </div>

                    <div className="mt-2.5 grid grid-cols-2 gap-2.5">
                      {seatingSpots.map((spot) => {
                        const isOccupied = spot.status === "Terisi";
                        const isSelected = booking.tableId === spot.id && !isOccupied;

                        return (
                          <button
                            key={spot.id}
                            type="button"
                            disabled={isOccupied}
                            onClick={() =>
                              onUpdateBooking({ ...booking, tableId: spot.id })
                            }
                            className={`flex flex-col items-start border p-3 text-left transition-colors ${
                              isOccupied
                                ? "cursor-not-allowed border-[#1A1615]/10 bg-[#EFEAE1]/70 opacity-60"
                                : isSelected
                                  ? "border-[#D4AF37] bg-[#1A1615] text-[#FAF8F5]"
                                  : "border-[#1A1615]/15 bg-white text-[#1A1615] hover:border-[#1A1615]"
                            }`}
                          >
                            <div className="flex w-full items-center justify-between gap-2">
                              <span className="text-xs font-bold tracking-wide tabular-nums">
                                {spot.id}
                              </span>
                              <span
                                className={`text-[11px] font-medium ${
                                  isSelected
                                    ? "text-[#D4AF37]"
                                    : isOccupied
                                      ? "text-[#1A1615]/55"
                                      : "text-[#8A6D1B]"
                                }`}
                              >
                                {spot.status}
                              </span>
                            </div>
                            <span className="mt-1 text-xs font-medium">
                              {spot.area}
                            </span>
                            <span
                              className={`mt-0.5 text-[11px] ${
                                isSelected ? "text-[#FAF8F5]/70" : "text-[#1A1615]/60"
                              }`}
                            >
                              {spot.capacity} · {spot.note}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="flex items-center gap-1.5 text-xs font-semibold text-[#1A1615]">
                        <Clock className="h-3.5 w-3.5 text-[#8A6D1B]" />
                        <span>Waktu Kedatangan</span>
                      </label>
                      <select
                        value={booking.arrivalWindow}
                        onChange={(e) =>
                          onUpdateBooking({
                            ...booking,
                            arrivalWindow: e.target.value,
                          })
                        }
                        className="mt-1.5 w-full border border-[#1A1615]/15 bg-white px-3 py-2 text-xs font-medium text-[#1A1615] focus:border-[#D4AF37] focus:outline-none"
                      >
                        {ARRIVAL_WINDOWS.map((win) => (
                          <option key={win} value={win}>
                            {win}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="flex items-center gap-1.5 text-xs font-semibold text-[#1A1615]">
                        <Users className="h-3.5 w-3.5 text-[#8A6D1B]" />
                        <span>Jumlah Tamu</span>
                      </label>
                      <div className="mt-1.5 flex h-[34px] items-center justify-between border border-[#1A1615]/15 bg-white px-2">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateBooking({
                              ...booking,
                              guestCount: Math.max(1, booking.guestCount - 1),
                            })
                          }
                          className="p-1 text-[#1A1615]/70 hover:text-[#1A1615]"
                          aria-label="Kurangi jumlah tamu"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="text-xs font-semibold tabular-nums">
                          {booking.guestCount} Tamu
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateBooking({
                              ...booking,
                              guestCount: Math.min(6, booking.guestCount + 1),
                            })
                          }
                          className="p-1 text-[#1A1615]/70 hover:text-[#1A1615]"
                          aria-label="Tambah jumlah tamu"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="mt-6 space-y-5">
                  <div className="border border-[#1A1615]/10 bg-white p-4">
                    <div className="flex items-start gap-2.5">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#8A6D1B]" />
                      <div>
                        <p className="text-xs font-semibold text-[#1A1615]">
                          Titik Pengambilan Pesanan
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-[#1A1615]/70">
                          {APP_CONFIG.contact.address} (Meja Pick-Up di sebelah kasir utama).
                        </p>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="flex items-center gap-1.5 text-xs font-semibold text-[#1A1615]">
                      <Clock className="h-3.5 w-3.5 text-[#8A6D1B]" />
                      <span>Estimasi Waktu Pengambilan</span>
                    </label>
                    <div className="mt-2 grid grid-cols-2 gap-2">
                      {PICKUP_WINDOWS.map((win) => (
                        <button
                          key={win}
                          type="button"
                          onClick={() =>
                            onUpdateBooking({ ...booking, arrivalWindow: win })
                          }
                          className={`border px-3 py-2 text-xs font-medium transition-colors ${
                            booking.arrivalWindow === win
                              ? "border-[#D4AF37] bg-[#1A1615] text-[#FAF8F5]"
                              : "border-[#1A1615]/15 bg-white text-[#1A1615] hover:border-[#1A1615]"
                          }`}
                        >
                          {win}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              <div className="mt-5">
                <label className="block text-xs font-semibold text-[#1A1615]">
                  Catatan untuk Barista &amp; Dapur (Opsional)
                </label>
                <input
                  type="text"
                  value={booking.baristaNote}
                  onChange={(e) =>
                    onUpdateBooking({ ...booking, baristaNote: e.target.value })
                  }
                  placeholder="Mis. Tanpa gula, kurang es, atau saus dipisah"
                  className="mt-1.5 w-full border border-[#1A1615]/15 bg-white px-3.5 py-2.5 text-xs text-[#1A1615] placeholder:text-[#1A1615]/40 focus:border-[#D4AF37] focus:outline-none"
                />
              </div>

              <div className="mt-6 border-t border-[#1A1615]/10 pt-5">
                <div className="mb-4 flex items-center justify-between text-xs text-[#1A1615]/75">
                  <span>
                    {orderMode === "pickup"
                      ? `Ambil di Bar · ${booking.arrivalWindow}`
                      : `Meja ${selectedSpot.id} (${selectedSpot.area}) · ${booking.arrivalWindow}`}
                  </span>
                  <span className="font-semibold text-[#1A1615] tabular-nums">
                    {totalCartItems} Item
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onOpenCart}
                  className="w-full bg-[#1A1615] px-5 py-3.5 text-xs font-semibold tracking-wide text-[#FAF8F5] transition-colors hover:bg-[#2E2725]"
                >
                  {totalCartItems > 0
                    ? `Selesaikan Pesanan (${totalCartItems} Item)`
                    : "Buka Ringkasan & Konfirmasi Meja"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
