import { useState, type FormEvent } from "react";
import {
  ArrowLeft,
  Armchair,
  CheckCircle2,
  ClipboardList,
  Coffee,
  CreditCard,
  LogOut,
  RotateCcw,
  ShieldCheck,
  Trash2,
  User,
} from "lucide-react";
import { APP_CONFIG } from "../../appConfig.js";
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

  const handleFillDemoAdmin = () => {
    setEmail(APP_CONFIG.adminAuth.email);
    setPassword(APP_CONFIG.adminAuth.accessCode);
    setErrorMessage(null);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const normalizedEmail = email.trim().toLowerCase();
    const expectedEmail = APP_CONFIG.adminAuth.email.toLowerCase();
    const expectedCode = APP_CONFIG.adminAuth.accessCode;

    if (normalizedEmail !== expectedEmail || password.trim() !== expectedCode) {
      setErrorMessage(
        "Email atau kata sandi Admin tidak sesuai. Pastikan Anda masuk di portal yang benar (Admin vs Pelanggan)."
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

  return (
    <section className="min-h-[calc(100vh-4.5rem)] bg-[#FAF8F5] py-12 lg:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => onNavigate("/")}
            className="inline-flex items-center gap-2 text-xs font-medium text-[#1A1615]/70 transition-colors hover:text-[#1A1615]"
          >
            <ArrowLeft className="h-4 w-4 text-[#8A6D1B]" />
            <span>Kembali ke Beranda</span>
          </button>

          {/* Role Switcher */}
          <div className="inline-flex border border-[#1A1615]/15 bg-white p-1 text-xs">
            <button
              type="button"
              onClick={() => onNavigate("/login")}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 font-medium text-[#1A1615]/70 transition-colors hover:text-[#1A1615]"
            >
              <User className="h-3.5 w-3.5" />
              <span>Portal Pelanggan</span>
            </button>
            <span className="inline-flex items-center gap-1.5 bg-[#1A1615] px-3.5 py-1.5 font-semibold text-[#FAF8F5]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#D4AF37]" />
              <span>Portal Admin</span>
            </span>
          </div>
        </div>

        {currentAdmin ? (
          <div className="mt-8 space-y-8">
            {/* Admin Top Banner */}
            <div className="flex flex-col justify-between gap-5 border border-[#1A1615]/15 bg-[#1A1615] p-6 text-[#FAF8F5] sm:flex-row sm:items-center sm:p-8">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-sm border border-[#D4AF37]/40 bg-[#26201E] text-[#D4AF37]">
                  <ShieldCheck className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#D4AF37]">
                    Panel Admin · {APP_CONFIG.shortName}
                  </p>
                  <h1 className="mt-1 font-serif text-2xl font-semibold sm:text-3xl">
                    {currentAdmin.name}
                  </h1>
                  <p className="mt-1 text-xs text-[#FAF8F5]/70">
                    {currentAdmin.roleTitle} · {currentAdmin.email}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onNavigate("/dine-in")}
                  className="border border-[#FAF8F5]/20 px-4 py-2.5 text-xs font-medium text-[#FAF8F5] transition-colors hover:border-[#D4AF37] hover:text-[#D4AF37]"
                >
                  Lihat Halaman Dine-In
                </button>
                <button
                  type="button"
                  onClick={onAdminLogout}
                  className="inline-flex items-center gap-2 bg-[#FAF8F5] px-4 py-2.5 text-xs font-semibold text-[#1A1615] transition-colors hover:bg-[#EFEAE1]"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Keluar Admin</span>
                </button>
              </div>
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
                  <span>Daftar Menu &amp; Pembayaran</span>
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
                        Ubah status pesanan di bawah ini. Status otomatis terlihat di halaman akun pelanggan.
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
                        Setiap pesanan Dine-In, Ambil di Bar, atau Kurir yang dibuat pelanggan akan langsung muncul di antrean kasir ini.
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
                                {order.paymentMethod === "qris"
                                  ? "QRIS"
                                  : order.paymentMethod === "transfer"
                                    ? "Transfer Bank"
                                    : order.mode === "delivery"
                                      ? "COD"
                                      : "Bayar di Kasir"}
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
                        Klik tombol ubah status untuk langsung memperbarui ketersediaan meja yang tampil di halaman Dine-In pelanggan.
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
                        Rekening &amp; QRIS Aktif
                      </p>
                      <p className="mt-2 text-sm font-semibold text-[#1A1615]">
                        a.n. {APP_CONFIG.paymentConfig.accountHolder}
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
        ) : (
          /* ADMIN LOGIN CARD */
          <div className="mt-8 grid grid-cols-1 items-stretch overflow-hidden border border-[#1A1615]/15 bg-white lg:grid-cols-12">
            <div className="p-7 sm:p-10 lg:col-span-6">
              <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.16em] uppercase text-[#8A6D1B]">
                <ShieldCheck className="h-4 w-4" />
                <span>Portal Khusus Admin · {APP_CONFIG.shortName}</span>
              </div>
              <h1 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-[#1A1615] sm:text-4xl">
                Masuk Dashboard Admin
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-[#1A1615]/70">
                Halaman ini khusus untuk kasir, barista, dan pengelola kedai untuk memantau pesanan masuk serta mengatur status meja Dine-In.
              </p>

              {/* Demo Admin Credentials Box */}
              <div className="mt-5 border border-[#D4AF37]/45 bg-[#FAF8F5] p-4 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold text-[#1A1615]">
                    Akun Demo Admin Kasir
                  </p>
                  <button
                    type="button"
                    onClick={handleFillDemoAdmin}
                    className="border border-[#1A1615]/20 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#1A1615] transition-colors hover:border-[#1A1615]"
                  >
                    Isi Otomatis
                  </button>
                </div>
                <p className="mt-2 text-[#1A1615]/75">
                  Email:{" "}
                  <strong className="text-[#1A1615]">
                    {APP_CONFIG.adminAuth.email}
                  </strong>
                </p>
                <p className="mt-0.5 text-[#1A1615]/75">
                  Kata Sandi:{" "}
                  <strong className="text-[#1A1615]">
                    {APP_CONFIG.adminAuth.accessCode}
                  </strong>
                </p>
              </div>

              {errorMessage && (
                <div className="mt-4 border border-red-300 bg-red-50 px-4 py-3 text-xs text-red-900">
                  {errorMessage}
                </div>
              )}

              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#1A1615]">
                    Email Admin
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@ruangsajak.com"
                    className="mt-1.5 w-full border border-[#1A1615]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm text-[#1A1615] placeholder:text-[#1A1615]/40 focus:border-[#D4AF37] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#1A1615]">
                    Kata Sandi Admin
                  </label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan kata sandi admin"
                    className="mt-1.5 w-full border border-[#1A1615]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm text-[#1A1615] placeholder:text-[#1A1615]/40 focus:border-[#D4AF37] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="mt-2 w-full bg-[#1A1615] px-6 py-3.5 text-sm font-medium text-[#FAF8F5] transition-colors hover:bg-[#2E2725]"
                >
                  Masuk sebagai Admin
                </button>
              </form>

              <p className="mt-5 text-xs text-[#1A1615]/65">
                Bukan staf kedai?{" "}
                <button
                  type="button"
                  onClick={() => onNavigate("/login")}
                  className="font-semibold text-[#8A6D1B] underline underline-offset-4 hover:text-[#1A1615]"
                >
                  Masuk di Portal Pelanggan
                </button>
              </p>
            </div>

            {/* Executive Dark Privilege Panel */}
            <div className="flex flex-col justify-between bg-[#1A1615] p-8 text-[#FAF8F5] sm:p-10 lg:col-span-6">
              <div>
                <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#D4AF37]">
                  Hak Akses Pengelola
                </p>
                <h2 className="mt-3 font-serif text-3xl font-semibold leading-tight text-balance">
                  Kendali Penuh Operasional Kasir &amp; Slow Bar
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#FAF8F5]/75">
                  Berbeda dengan akun pelanggan yang hanya melihat riwayat pesanan pribadi, Dashboard Admin memberikan kendali operasional langsung.
                </p>

                <ul className="mt-8 space-y-4 text-sm text-[#FAF8F5]/85">
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#D4AF37]" />
                    <span>
                      Pantau seluruh tiket Dine-In, Ambil di Bar, dan Kurir beserta metode pembayaran pelanggan.
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#D4AF37]" />
                    <span>
                      Perbarui status pesanan secara langsung (Menunggu, Diproses, Siap, Selesai).
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#D4AF37]" />
                    <span>
                      Atur status meja Dine-In (Tersedia / Terisi) yang langsung tersinkronisasi ke halaman pemesanan.
                    </span>
                  </li>
                </ul>
              </div>

              <div className="mt-10 border-t border-[#FAF8F5]/15 pt-5 text-xs text-[#FAF8F5]/60">
                {APP_CONFIG.brandName} · {APP_CONFIG.contact.hours}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
