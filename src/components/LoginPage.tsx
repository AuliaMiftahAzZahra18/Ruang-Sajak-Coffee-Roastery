import { useState, type FormEvent } from "react";
import { ArrowLeft, Coffee, LogOut, Receipt, ShieldCheck, User } from "lucide-react";
import { APP_CONFIG } from "../../appConfig.js";
import { SafeImage } from "./SafeImage";
import {
  formatRupiah,
  type MemberAccount,
  type OrderStatus,
  type SavedOrder,
} from "../types";

interface StoredMemberRecord extends MemberAccount {
  password: string;
}

interface LoginPageProps {
  currentUser: MemberAccount | null;
  orders: SavedOrder[];
  onAuthSuccess: (member: MemberAccount) => void;
  onLogout: () => void;
  onNavigate: (path: string) => void;
}

const MEMBERS_STORAGE_KEY = "ruangsajak_members_v1";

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

function loadMembers(): StoredMemberRecord[] {
  try {
    const raw = window.localStorage.getItem(MEMBERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveMembers(members: StoredMemberRecord[]) {
  window.localStorage.setItem(MEMBERS_STORAGE_KEY, JSON.stringify(members));
}

export function LoginPage({
  currentUser,
  orders,
  onAuthSuccess,
  onLogout,
  onNavigate,
}: LoginPageProps) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !password.trim()) {
      setErrorMessage("Mohon lengkapi email dan kata sandi Anda.");
      return;
    }

    const members = loadMembers();

    if (mode === "register") {
      if (!name.trim() || !phone.trim()) {
        setErrorMessage("Mohon isi nama lengkap dan nomor WhatsApp Anda.");
        return;
      }
      if (password.trim().length < 6) {
        setErrorMessage("Kata sandi minimal 6 karakter.");
        return;
      }
      if (members.some((m) => m.email === normalizedEmail)) {
        setErrorMessage("Email tersebut sudah terdaftar. Silakan masuk dengan akun Anda.");
        return;
      }

      const newRecord: StoredMemberRecord = {
        id: `mem-${Date.now()}`,
        name: name.trim(),
        email: normalizedEmail,
        phone: phone.trim(),
        password: password.trim(),
        createdAt: new Date().toISOString(),
      };
      saveMembers([...members, newRecord]);
      const { password: _removed, ...publicMember } = newRecord;
      onAuthSuccess(publicMember);
      return;
    }

    const existing = members.find(
      (m) => m.email === normalizedEmail && m.password === password.trim()
    );
    if (!existing) {
      setErrorMessage(
        "Email atau kata sandi belum cocok. Jika belum punya akun pelanggan, pilih tab Daftar Pelanggan."
      );
      return;
    }

    const { password: _removed, ...publicMember } = existing;
    onAuthSuccess(publicMember);
  };

  const memberOrders = currentUser
    ? orders.filter(
        (order) =>
          !order.memberEmail || order.memberEmail === currentUser.email
      )
    : [];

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
            <span className="inline-flex items-center gap-1.5 bg-[#1A1615] px-3.5 py-1.5 font-semibold text-[#FAF8F5]">
              <User className="h-3.5 w-3.5 text-[#D4AF37]" />
              <span>Portal Pelanggan</span>
            </span>
            <button
              type="button"
              onClick={() => onNavigate("/admin")}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 font-medium text-[#1A1615]/70 transition-colors hover:text-[#1A1615]"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Portal Admin</span>
            </button>
          </div>
        </div>

        {currentUser ? (
          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="border border-[#1A1615]/10 bg-white p-7 lg:col-span-5">
              <div className="flex items-center gap-4 border-b border-[#1A1615]/10 pb-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-sm bg-[#1A1615] text-[#D4AF37]">
                  <User className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#8A6D1B]">
                    Akun Pelanggan · Member
                  </p>
                  <h1 className="truncate font-serif text-2xl font-semibold text-[#1A1615]">
                    {currentUser.name}
                  </h1>
                </div>
              </div>

              <dl className="mt-6 space-y-3 text-sm">
                <div className="flex items-center justify-between gap-4 border-b border-[#1A1615]/10 pb-3">
                  <dt className="text-[#1A1615]/60">Email</dt>
                  <dd className="font-medium text-[#1A1615]">{currentUser.email}</dd>
                </div>
                <div className="flex items-center justify-between gap-4 border-b border-[#1A1615]/10 pb-3">
                  <dt className="text-[#1A1615]/60">WhatsApp</dt>
                  <dd className="font-medium text-[#1A1615] tabular-nums">
                    {currentUser.phone}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-[#1A1615]/60">Total Pesanan</dt>
                  <dd className="font-semibold text-[#1A1615] tabular-nums">
                    {memberOrders.length} Tiket
                  </dd>
                </div>
              </dl>

              <div className="mt-8 grid grid-cols-1 gap-2.5">
                <button
                  type="button"
                  onClick={() => onNavigate("/dine-in")}
                  className="w-full bg-[#1A1615] px-5 py-3 text-xs font-semibold text-[#FAF8F5] transition-colors hover:bg-[#2E2725]"
                >
                  Pesan Langsung / Dine-In Sekarang
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate("/koleksi")}
                  className="w-full border border-[#1A1615]/20 bg-white px-5 py-3 text-xs font-medium text-[#1A1615] transition-colors hover:border-[#1A1615]"
                >
                  Lihat Koleksi Biji Kopi
                </button>
                <button
                  type="button"
                  onClick={onLogout}
                  className="mt-2 inline-flex w-full items-center justify-center gap-2 border border-[#1A1615]/10 bg-[#F3EFE8] px-5 py-2.5 text-xs font-medium text-[#1A1615]/80 transition-colors hover:bg-[#E8E1D5]"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Keluar dari Akun</span>
                </button>
              </div>
            </div>

            <div className="border border-[#1A1615]/10 bg-white p-7 lg:col-span-7">
              <div className="flex items-center justify-between border-b border-[#1A1615]/10 pb-4">
                <div>
                  <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#8A6D1B]">
                    Aktivitas Terakhir
                  </p>
                  <h2 className="mt-1 font-serif text-2xl font-semibold text-[#1A1615]">
                    Riwayat Pesanan &amp; Tiket Meja
                  </h2>
                </div>
                <Receipt className="h-5 w-5 text-[#8A6D1B]" />
              </div>

              {memberOrders.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-sm bg-[#F3EFE8] text-[#1A1615]/50">
                    <Coffee className="h-5 w-5" />
                  </div>
                  <p className="font-serif text-xl font-medium text-[#1A1615]">
                    Belum ada riwayat pesanan
                  </p>
                  <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-[#1A1615]/65">
                    Pesanan Dine-In, Pickup, atau biji kopi yang Anda konfirmasi akan otomatis tersimpan di sini.
                  </p>
                </div>
              ) : (
                <ul className="mt-4 divide-y divide-[#1A1615]/10">
                  {memberOrders.map((order) => (
                    <li
                      key={order.orderNumber}
                      className="flex flex-col justify-between gap-2.5 py-4 sm:flex-row sm:items-center"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-semibold text-[#1A1615]">
                            Tiket #{order.orderNumber} ·{" "}
                            {order.mode === "dine-in"
                              ? "Dine-In"
                              : order.mode === "pickup"
                                ? "Ambil di Bar"
                                : "Kirim Kurir"}
                          </p>
                          <span
                            className={`border px-2 py-0.5 text-[11px] font-semibold ${getStatusBadgeClass(
                              order.status ?? "Menunggu"
                            )}`}
                          >
                            {order.status ?? "Menunggu"}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-[#1A1615]/65">
                          {order.tableLabel ? `${order.tableLabel} · ` : ""}
                          {order.arrivalWindow} · {order.itemCount} item
                          {order.paymentMethod
                            ? ` · ${
                                order.paymentMethod === "qris"
                                  ? "QRIS"
                                  : order.paymentMethod === "transfer"
                                    ? "Transfer Bank"
                                    : order.mode === "delivery"
                                      ? "COD"
                                      : "Bayar di Kasir"
                              }`
                            : ""}
                        </p>
                        {order.itemsSummary && order.itemsSummary.length > 0 && (
                          <p className="mt-1 text-xs text-[#1A1615]/75">
                            {order.itemsSummary.join(", ")}
                          </p>
                        )}
                      </div>
                      <p className="text-sm font-semibold text-[#1A1615] tabular-nums">
                        {order.total > 0 ? formatRupiah(order.total) : "Reservasi Meja"}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 items-stretch overflow-hidden border border-[#1A1615]/10 bg-white lg:grid-cols-12">
            <div className="p-7 sm:p-10 lg:col-span-6">
              <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#8A6D1B]">
                Portal Pelanggan · {APP_CONFIG.shortName}
              </p>
              <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[#1A1615] sm:text-4xl">
                {mode === "login"
                  ? "Masuk Akun Pelanggan"
                  : "Daftar Pelanggan Baru"}
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-[#1A1615]/70">
                Simpan data kontak Anda untuk pemesanan Dine-In lebih cepat dan pantau status tiket pesanan secara langsung.
              </p>

              <div
                className="mt-6 grid grid-cols-2 gap-1 bg-[#EFEAE1] p-1"
                role="tablist"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === "login"}
                  onClick={() => {
                    setMode("login");
                    setErrorMessage(null);
                  }}
                  className={`py-2.5 text-xs font-semibold transition-colors ${
                    mode === "login"
                      ? "bg-[#1A1615] text-[#FAF8F5]"
                      : "text-[#1A1615]/75 hover:text-[#1A1615]"
                  }`}
                >
                  Masuk
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === "register"}
                  onClick={() => {
                    setMode("register");
                    setErrorMessage(null);
                  }}
                  className={`py-2.5 text-xs font-semibold transition-colors ${
                    mode === "register"
                      ? "bg-[#1A1615] text-[#FAF8F5]"
                      : "text-[#1A1615]/75 hover:text-[#1A1615]"
                  }`}
                >
                  Daftar Member
                </button>
              </div>

              {errorMessage && (
                <div className="mt-4 border border-red-300 bg-red-50 px-4 py-3 text-xs text-red-900">
                  {errorMessage}
                </div>
              )}

              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                {mode === "register" && (
                  <>
                    <div>
                      <label className="block text-xs font-semibold text-[#1A1615]">
                        Nama Lengkap
                      </label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Nama Anda"
                        className="mt-1.5 w-full border border-[#1A1615]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm text-[#1A1615] placeholder:text-[#1A1615]/40 focus:border-[#D4AF37] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#1A1615]">
                        Nomor WhatsApp
                      </label>
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="0812xxxxxxxx"
                        className="mt-1.5 w-full border border-[#1A1615]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm text-[#1A1615] placeholder:text-[#1A1615]/40 focus:border-[#D4AF37] focus:outline-none"
                      />
                    </div>
                  </>
                )}

                <div>
                  <label className="block text-xs font-semibold text-[#1A1615]">
                    Alamat Email
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@email.com"
                    className="mt-1.5 w-full border border-[#1A1615]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm text-[#1A1615] placeholder:text-[#1A1615]/40 focus:border-[#D4AF37] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#1A1615]">
                    Kata Sandi
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimal 6 karakter"
                    className="mt-1.5 w-full border border-[#1A1615]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm text-[#1A1615] placeholder:text-[#1A1615]/40 focus:border-[#D4AF37] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="mt-2 w-full bg-[#1A1615] px-6 py-3.5 text-sm font-medium text-[#FAF8F5] transition-colors hover:bg-[#2E2725]"
                >
                  {mode === "login"
                    ? "Masuk sebagai Pelanggan"
                    : "Buat Akun Pelanggan"}
                </button>
              </form>

              <p className="mt-5 text-xs text-[#1A1615]/65">
                Anda pengelola / kasir kedai?{" "}
                <button
                  type="button"
                  onClick={() => onNavigate("/admin")}
                  className="font-semibold text-[#8A6D1B] underline underline-offset-4 hover:text-[#1A1615]"
                >
                  Masuk di Portal Admin
                </button>
              </p>
            </div>

            <div className="relative hidden lg:col-span-6 lg:block">
              <SafeImage
                src={APP_CONFIG.heroImage}
                alt={`${APP_CONFIG.brandName} Slow Bar`}
                containerClassName="h-full w-full"
                fallbackTitle={APP_CONFIG.brandName}
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1A1615]/85 via-[#1A1615]/40 to-transparent p-8 text-[#FAF8F5]">
                <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#D4AF37]">
                  Keistimewaan Member
                </p>
                <p className="mt-1.5 font-serif text-2xl font-medium">
                  Pemesanan meja Slow Bar instan dan riwayat seduhan favorit Anda.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
