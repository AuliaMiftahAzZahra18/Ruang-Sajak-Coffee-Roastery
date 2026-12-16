import { useState, type FormEvent } from "react";
import {
  Armchair,
  ClipboardList,
  Coffee,
  CreditCard,
  ExternalLink,
  Lock,
  LogOut,
  RotateCcw,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { APP_CONFIG } from "../../appConfig.js";
import { BrandLogo } from "./BrandLogo";
import {
  formatRupiah,
  type AdminAccount,
  type DineInMenuItem,
  type OrderStatus,
  type Product,
  type SavedOrder,
  type SeatingSpot,
} from "../types";

interface AdminPageProps {
  currentAdmin: AdminAccount | null;
  orders: SavedOrder[];
  seatingSpots: SeatingSpot[];
  onAdminLogin: (admin: AdminAccount) => void;
  onAdminLogout: () => void;
  onUpdateOrderStatus: (orderNumber: string, status: OrderStatus) => void;
  onDeleteOrder: (orderNumber: string) => void;
  onToggleSeatingStatus: (spotId: string) => void;
  onResetSeating: () => void;
  onCreateSampleOrder: () => void;
  onNavigate: (path: string) => void;
}

const ORDER_STATUSES: OrderStatus[] = [
  "Menunggu",
  "Diproses",
  "Siap",
  "Selesai",
];

function getStatusBadgeClass(status: OrderStatus): string {
  switch (status) {
    case "Menunggu":
      return "border-[#D4AF37]/50 bg-[#FBF6E6] text-[#8A6D1B]";
    case "Diproses":
      return "border-[#1A1615]/25 bg-[#EFEAE1] text-[#1A1615]";
    case "Siap":
      return "border-emerald-700/30 bg-emerald-50 text-emerald-900";
    case "Selesai":
      return "border-[#1A1615]/15 bg-[#1A1615] text-[#FAF8F5]";
  }
}

export function AdminPage({
  currentAdmin,
  orders,
  seatingSpots,
  onAdminLogin,
  onAdminLogout,
  onUpdateOrderStatus,
  onDeleteOrder,
  onToggleSeatingStatus,
  onResetSeating,
  onCreateSampleOrder,
  onNavigate,
}: AdminPageProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"orders" | "tables" | "catalog">(
    "orders"
  );
  const [statusFilter, setStatusFilter] = useState<"Semua" | OrderStatus>(
    "Semua"
  );

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const normalizedEmail = email.trim().toLowerCase();
    const expectedEmail = APP_CONFIG.adminAuth.email.toLowerCase();
    const expectedCode = APP_CONFIG.adminAuth.accessCode;

    if (normalizedEmail !== expectedEmail || password.trim() !== expectedCode) {
      setErrorMessage(
        "Email atau kata sandi Admin salah. Akses ini khusus untuk pengelola Ruang Sajak."
      );
      return;
    }

    onAdminLogin({
      id: "admin-senopati-01",
      name: APP_CONFIG.adminAuth.displayName,
      email: APP_CONFIG.adminAuth.email,
      roleTitle: APP_CONFIG.adminAuth.roleTitle,
      loggedInAt: new Date().toISOString(),
    });
  };

  const totalRevenue = orders.reduce((sum, order) => sum + (order.total || 0), 0);
  const activeOrdersCount = orders.filter(
    (order) => order.status !== "Selesai"
  ).length;
  const availableTablesCount = seatingSpots.filter(
    (spot) => spot.status === "Tersedia"
  ).length;

  const filteredOrders =
    statusFilter === "Semua"
      ? orders
      : orders.filter((order) => order.status === statusFilter);

  const dineInMenu = APP_CONFIG.dineInMenu as DineInMenuItem[];
  const retailProducts = APP_CONFIG.products as Product[];

  // Exclusive Admin-only Shell (separate from Customer storefront)
  if (!currentAdmin) {
    return (
      <div className="flex min-h-screen flex-col justify-between bg-[#1A1615] text-[#FAF8F5]">
        <header className="border-b border-[#FAF8F5]/10 px-4 py-5 sm:px-8">
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-4">
            <BrandLogo variant="light" compact />
            <span className="inline-flex items-center gap-1.5 text-xs font-medium tracking-[0.14em] uppercase text-[#D4AF37]">
              <Lock className="h-3.5 w-3.5" />
              <span>Akses Internal Admin</span>
            </span>
          </div>
        </header>

        <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-12">
          <div className="border border-[#FAF8F5]/15 bg-[#231E1C] p-7 sm:p-9">
            <div className="flex h-11 w-11 items-center justify-center rounded-sm border border-[#D4AF37]/40 bg-[#1A1615] text-[#D4AF37]">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <p className="mt-5 text-xs font-medium tracking-[0.16em] uppercase text-[#D4AF37]">
              Portal Pengelola · {APP_CONFIG.shortName}
            </p>
            <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[#FAF8F5]">
              Login Khusus Admin
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-[#FAF8F5]/70">
              Masukkan kredensial admin terdaftar untuk mengelola pesanan masuk, pembayaran, dan ketersediaan meja.
            </p>

            {errorMessage && (
              <div className="mt-5 border border-red-400/40 bg-red-950/60 px-4 py-3 text-xs text-red-200">
                {errorMessage}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#FAF8F5]/85">
                  Email Admin
                </label>
                <input
                  type="email"
                  required
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Masukkan email admin"
                  className="mt-1.5 w-full border border-[#FAF8F5]/20 bg-[#1A1615] px-3.5 py-2.5 text-sm text-[#FAF8F5] placeholder:text-[#FAF8F5]/35 focus:border-[#D4AF37] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#FAF8F5]/85">
                  Kata Sandi Admin
                </label>
                <input
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan kata sandi"
                  className="mt-1.5 w-full border border-[#FAF8F5]/20 bg-[#1A1615] px-3.5 py-2.5 text-sm text-[#FAF8F5] placeholder:text-[#FAF8F5]/35 focus:border-[#D4AF37] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="mt-2 w-full bg-[#D4AF37] px-6 py-3.5 text-sm font-semibold text-[#1A1615] transition-colors hover:bg-[#E2C258]"
              >
                Masuk Dashboard Admin
              </button>
            </form>

            <div className="mt-6 border-t border-[#FAF8F5]/10 pt-4 text-center">
              <button
                type="button"
                onClick={() => onNavigate("/")}
                className="text-xs text-[#FAF8F5]/65 transition-colors hover:text-[#FAF8F5]"
              >
                Kembali ke Halaman Utama Pelanggan
              </button>
            </div>
          </div>
        </main>

        <footer className="border-t border-[#FAF8F5]/10 px-4 py-4 text-center text-[11px] text-[#FAF8F5]/45">
          {APP_CONFIG.brandName} · Sistem Kasir &amp; Operasional Internal
        </footer>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#1A1615]">
      {/* Exclusive Admin Top Bar */}
      <header className="sticky top-0 z-40 border-b border-[#FAF8F5]/10 bg-[#1A1615] text-[#FAF8F5]">
        <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <BrandLogo variant="light" compact />
            <span className="hidden border-l border-[#FAF8F5]/20 pl-4 text-xs font-medium tracking-[0.14em] uppercase text-[#D4AF37] sm:inline-block">
              Panel Admin Kasir
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate("/")}
              className="inline-flex h-9 items-center gap-1.5 border border-[#FAF8F5]/20 px-3.5 text-xs font-medium text-[#FAF8F5]/90 transition-colors hover:border-[#D4AF37] hover:text-[#D4AF37]"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Lihat Tampilan Pelanggan</span>
              <span className="sm:hidden">Toko</span>
            </button>
            <button
              type="button"
              onClick={onAdminLogout}
              className="inline-flex h-9 items-center gap-1.5 bg-[#FAF8F5] px-3.5 text-xs font-semibold text-[#1A1615] transition-colors hover:bg-[#EFEAE1]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <div className="space-y-8">
          {/* Admin Identity Strip */}
          <div className="flex flex-col justify-between gap-4 border-b border-[#1A1615]/10 pb-6 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#8A6D1B]">
                Dashboard Operasional Khusus Admin
              </p>
              <h1 className="mt-1 font-serif text-3xl font-semibold text-[#1A1615]">
                {currentAdmin.name}
              </h1>
              <p className="mt-1 text-xs text-[#1A1615]/65">
                {currentAdmin.roleTitle} · {currentAdmin.email}
              </p>
            </div>
            <p className="text-xs text-[#1A1615]/60">
              {APP_CONFIG.contact.hours}
            </p>
          </div>

          {/* 4 KPI Strip */}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="border border-[#1A1615]/10 bg-white p-5">
              <p className="text-xs font-medium text-[#1A1615]/60">
                Total Tiket Masuk
              </p>
              <p className="mt-2 font-serif text-3xl font-semibold text-[#1A1615] tabular-nums">
                {orders.length}
              </p>
            </div>
            <div className="border border-[#1A1615]/10 bg-white p-5">
              <p className="text-xs font-medium text-[#1A1615]/60">
                Pesanan Aktif
              </p>
              <p className="mt-2 font-serif text-3xl font-semibold text-[#8A6D1B] tabular-nums">
                {activeOrdersCount}
              </p>
            </div>
            <div className="border border-[#1A1615]/10 bg-white p-5">
              <p className="text-xs font-medium text-[#1A1615]/60">
                Omzet Tercatat
              </p>
              <p className="mt-2 font-serif text-2xl font-semibold text-[#1A1615] tabular-nums sm:text-3xl">
                {formatRupiah(totalRevenue)}
              </p>
            </div>
            <div className="border border-[#1A1615]/10 bg-white p-5">
              <p className="text-xs font-medium text-[#1A1615]/60">
                Meja Dine-In Tersedia
              </p>
              <p className="mt-2 font-serif text-3xl font-semibold text-[#1A1615] tabular-nums">
                {availableTablesCount} / {seatingSpots.length}
              </p>
            </div>
          </div>

          {/* Admin Workspace Tabs */}
          <div className="border border-[#1A1615]/10 bg-white">
            <div
              className="flex flex-wrap border-b border-[#1A1615]/10 bg-[#F3EFE8] px-4 pt-3 sm:px-6"
              role="tablist"
              aria-label="Menu pengelolaan admin"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "orders"}
                onClick={() => setActiveTab("orders")}
                className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-xs font-semibold transition-colors ${
                  activeTab === "orders"
                    ? "border-[#1A1615] bg-white text-[#1A1615]"
                    : "border-transparent text-[#1A1615]/65 hover:text-[#1A1615]"
                }`}
              >
                <ClipboardList className="h-4 w-4 text-[#8A6D1B]" />
                <span>Kelola Pesanan ({orders.length})</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "tables"}
                onClick={() => setActiveTab("tables")}
                className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-xs font-semibold transition-colors ${
                  activeTab === "tables"
                    ? "border-[#1A1615] bg-white text-[#1A1615]"
                    : "border-transparent text-[#1A1615]/65 hover:text-[#1A1615]"
                }`}
              >
                <Armchair className="h-4 w-4 text-[#8A6D1B]" />
                <span>Kelola Meja Dine-In</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "catalog"}
                onClick={() => setActiveTab("catalog")}
                className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-xs font-semibold transition-colors ${
                  activeTab === "catalog"
                    ? "border-[#1A1615] bg-white text-[#1A1615]"
                    : "border-transparent text-[#1A1615]/65 hover:text-[#1A1615]"
                }`}
              >
                <CreditCard className="h-4 w-4 text-[#8A6D1B]" />
                <span>Menu &amp; Pembayaran</span>
              </button>
            </div>

            {/* TAB 1: ORDERS MANAGEMENT */}
            {activeTab === "orders" && (
              <div className="p-6 sm:p-8">
                <div className="flex flex-col justify-between gap-4 border-b border-[#1A1615]/10 pb-5 sm:flex-row sm:items-center">
                  <div>
                    <h2 className="font-serif text-2xl font-semibold text-[#1A1615]">
                      Antrean Pesanan Pelanggan
                    </h2>
                    <p className="mt-1 text-xs text-[#1A1615]/65">
                      Perbarui status pesanan secara langsung. Perubahan akan otomatis tampil pada akun pelanggan.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {(["Semua", ...ORDER_STATUSES] as const).map((status) => (
                      <button
                        key={status}
                        type="button"
                        onClick={() => setStatusFilter(status)}
                        className={`px-3 py-1.5 text-xs font-medium transition-colors ${
                          statusFilter === status
                            ? "bg-[#1A1615] text-[#FAF8F5]"
                            : "bg-[#F3EFE8] text-[#1A1615]/75 hover:bg-[#E7E0D4]"
                        }`}
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                </div>

                {filteredOrders.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-14 text-center">
                    <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-sm bg-[#F3EFE8] text-[#1A1615]/55">
                      <Coffee className="h-5 w-5" />
                    </div>
                    <p className="font-serif text-xl font-semibold text-[#1A1615]">
                      {orders.length === 0
                        ? "Belum ada pesanan masuk"
                        : `Tidak ada pesanan dengan status "${statusFilter}"`}
                    </p>
                    <p className="mt-1.5 max-w-md text-xs leading-relaxed text-[#1A1615]/65">
                      Setiap pesanan pelanggan (QRIS, Transfer Bank, atau Bayar di Kasir) akan tampil otomatis di sini.
                    </p>
                    {orders.length === 0 && (
                      <button
                        type="button"
                        onClick={onCreateSampleOrder}
                        className="mt-5 bg-[#1A1615] px-5 py-2.5 text-xs font-semibold text-[#FAF8F5] transition-colors hover:bg-[#2E2725]"
                      >
                        Buat 1 Simulasi Pesanan Uji Coba
                      </button>
                    )}
                  </div>
                ) : (
                  <ul className="mt-5 divide-y divide-[#1A1615]/10">
                    {filteredOrders.map((order) => (
                      <li key={order.orderNumber} className="py-5 first:pt-2">
                        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                          <div className="space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2.5">
                              <span className="text-sm font-bold text-[#1A1615] tabular-nums">
                                #{order.orderNumber}
                              </span>
                              <span
                                className={`border px-2 py-0.5 text-[11px] font-semibold ${getStatusBadgeClass(
                                  order.status
                                )}`}
                              >
                                {order.status}
                              </span>
                              <span className="text-xs font-medium text-[#8A6D1B]">
                                {order.mode === "dine-in"
                                  ? "Dine-In"
                                  : order.mode === "pickup"
                                    ? "Ambil di Bar"
                                    : "Kirim Kurir"}
                              </span>
                            </div>

                            <p className="text-sm font-medium text-[#1A1615]">
                              {order.customerName}
                              {order.customerPhone ? (
                                <span className="ml-2 text-xs font-normal text-[#1A1615]/60 tabular-nums">
                                  · {order.customerPhone}
                                </span>
                              ) : null}
                            </p>

                            <p className="text-xs text-[#1A1615]/65">
                              {order.tableLabel ? `${order.tableLabel} · ` : ""}
                              {order.arrivalWindow} · {order.itemCount} item ·{" "}
                              <strong className="text-[#1A1615]">
                                {order.paymentMethod === "qris"
                                  ? "QRIS"
                                  : order.paymentMethod === "transfer"
                                    ? "Transfer Bank"
                                    : order.mode === "delivery"
                                      ? "Bayar di Tempat (COD)"
                                      : "Bayar di Kasir"}
                              </strong>
                            </p>

                            {order.itemsSummary && order.itemsSummary.length > 0 && (
                              <p className="text-xs text-[#1A1615]/80">
                                Menu: {order.itemsSummary.join(", ")}
                              </p>
                            )}

                            {order.baristaNote && (
                              <p className="text-xs italic text-[#8A6D1B]">
                                Catatan: “{order.baristaNote}”
                              </p>
                            )}
                          </div>

                          <div className="flex flex-col items-start gap-3 lg:items-end">
                            <p className="text-base font-semibold text-[#1A1615] tabular-nums">
                              {order.total > 0
                                ? formatRupiah(order.total)
                                : "Reservasi Meja"}
                            </p>

                            <div className="flex flex-wrap items-center gap-1.5">
                              {ORDER_STATUSES.map((statusOption) => (
                                <button
                                  key={statusOption}
                                  type="button"
                                  onClick={() =>
                                    onUpdateOrderStatus(
                                      order.orderNumber,
                                      statusOption
                                    )
                                  }
                                  className={`border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                                    order.status === statusOption
                                      ? "border-[#1A1615] bg-[#1A1615] text-[#FAF8F5]"
                                      : "border-[#1A1615]/15 bg-white text-[#1A1615]/75 hover:border-[#1A1615]"
                                  }`}
                                >
                                  {statusOption}
                                </button>
                              ))}

                              <button
                                type="button"
                                onClick={() => onDeleteOrder(order.orderNumber)}
                                className="ml-1 inline-flex h-7 w-7 items-center justify-center border border-[#1A1615]/15 text-[#1A1615]/55 transition-colors hover:border-red-600 hover:text-red-700"
                                aria-label={`Hapus tiket ${order.orderNumber}`}
                                title="Hapus tiket"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {/* TAB 2: SEATING AVAILABILITY MANAGEMENT */}
            {activeTab === "tables" && (
              <div className="p-6 sm:p-8">
                <div className="flex flex-col justify-between gap-4 border-b border-[#1A1615]/10 pb-5 sm:flex-row sm:items-center">
                  <div>
                    <h2 className="font-serif text-2xl font-semibold text-[#1A1615]">
                      Ketersediaan Meja Slow Bar &amp; Lounge
                    </h2>
                    <p className="mt-1 text-xs text-[#1A1615]/65">
                      Klik tombol ubah status untuk langsung memperbarui ketersediaan meja yang tampil di halaman pelanggan.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onResetSeating}
                    className="inline-flex items-center gap-1.5 border border-[#1A1615]/20 bg-white px-3.5 py-2 text-xs font-medium text-[#1A1615] transition-colors hover:border-[#1A1615]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Reset Default Meja</span>
                  </button>
                </div>

                <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {seatingSpots.map((spot) => {
                    const isAvailable = spot.status === "Tersedia";
                    return (
                      <div
                        key={spot.id}
                        className={`flex flex-col justify-between border p-5 ${
                          isAvailable
                            ? "border-[#1A1615]/15 bg-[#FAF8F5]"
                            : "border-[#1A1615]/25 bg-[#EFEAE1]"
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-bold text-[#1A1615] tabular-nums">
                              {spot.id}
                            </span>
                            <span
                              className={`border px-2 py-0.5 text-[11px] font-semibold ${
                                isAvailable
                                  ? "border-emerald-700/30 bg-emerald-50 text-emerald-900"
                                  : "border-[#1A1615]/25 bg-[#1A1615] text-[#FAF8F5]"
                              }`}
                            >
                              {spot.status}
                            </span>
                          </div>
                          <p className="mt-2 font-serif text-lg font-semibold text-[#1A1615]">
                            {spot.area}
                          </p>
                          <p className="mt-1 text-xs text-[#1A1615]/65">
                            {spot.capacity} · {spot.note}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => onToggleSeatingStatus(spot.id)}
                          className={`mt-5 w-full px-4 py-2.5 text-xs font-semibold transition-colors ${
                            isAvailable
                              ? "bg-[#1A1615] text-[#FAF8F5] hover:bg-[#2E2725]"
                              : "border border-[#1A1615]/25 bg-white text-[#1A1615] hover:border-[#1A1615]"
                          }`}
                        >
                          {isAvailable ? "Tandai Terisi" : "Tandai Tersedia"}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 3: CATALOG & PAYMENT CONFIG */}
            {activeTab === "catalog" && (
              <div className="space-y-8 p-6 sm:p-8">
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  <div className="border border-[#1A1615]/10 bg-[#FAF8F5] p-5">
                    <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#8A6D1B]">
                      Metode Pembayaran Aktif
                    </p>
                    <p className="mt-2 text-sm font-semibold text-[#1A1615]">
                      Bayar di Kasir · QRIS · Transfer Bank
                    </p>
                    <ul className="mt-3 space-y-2 text-xs text-[#1A1615]/80">
                      {APP_CONFIG.paymentConfig.banks.map((bank) => (
                        <li
                          key={bank.bankName}
                          className="flex items-center justify-between border-b border-[#1A1615]/10 pb-2"
                        >
                          <span>{bank.bankName}</span>
                          <span className="font-semibold tabular-nums">
                            {bank.accountNumber}
                          </span>
                        </li>
                      ))}
                      <li className="pt-1 text-[11px] text-[#1A1615]/65">
                        QRIS: {APP_CONFIG.paymentConfig.qrisMerchantId}
                      </li>
                    </ul>
                  </div>

                  <div className="border border-[#1A1615]/10 bg-[#FAF8F5] p-5">
                    <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#8A6D1B]">
                      Ringkasan Katalog Aktif
                    </p>
                    <dl className="mt-3 space-y-2.5 text-xs">
                      <div className="flex justify-between border-b border-[#1A1615]/10 pb-2">
                        <dt className="text-[#1A1615]/65">
                          Menu Dine-In &amp; Hidangan
                        </dt>
                        <dd className="font-semibold text-[#1A1615] tabular-nums">
                          {dineInMenu.length} Item (Rp 25.000 – Rp 50.000)
                        </dd>
                      </div>
                      <div className="flex justify-between border-b border-[#1A1615]/10 pb-2">
                        <dt className="text-[#1A1615]/65">
                          Koleksi Biji Kopi Retail
                        </dt>
                        <dd className="font-semibold text-[#1A1615] tabular-nums">
                          {retailProducts.length} Varian
                        </dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-[#1A1615]/65">Kontak WhatsApp Kasir</dt>
                        <dd className="font-semibold text-[#1A1615] tabular-nums">
                          +{APP_CONFIG.contact.whatsapp}
                        </dd>
                      </div>
                    </dl>
                  </div>
                </div>

                <div>
                  <h3 className="font-serif text-xl font-semibold text-[#1A1615]">
                    Daftar Harga Menu Dine-In Aktif
                  </h3>
                  <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {dineInMenu.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-3 border border-[#1A1615]/10 px-4 py-3 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-[#1A1615]">
                            {item.name}
                          </p>
                          <p className="text-[11px] text-[#1A1615]/60">
                            {item.category} · Siap {item.prepTime}
                          </p>
                        </div>
                        <span className="shrink-0 font-semibold text-[#1A1615] tabular-nums">
                          {formatRupiah(item.price)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
