import { useState } from "react";
import {
  ArrowRight,
  ChevronDown,
  Mail,
  MapPin,
  Menu,
  MessageSquare,
  Phone,
  Plus,
  ShoppingBag,
  X,
} from "lucide-react";
import { APP_CONFIG } from "../appConfig.js";
import { BrandLogo } from "./components/BrandLogo";
import { CartDrawer } from "./components/CartDrawer";
import { DineInSection } from "./components/DineInSection";
import { SafeImage } from "./components/SafeImage";
import { SommelierDrawer } from "./components/SommelierDrawer";
import {
  formatRupiah,
  type CartItem,
  type DineInBooking,
  type GrindOption,
  type OrderMode,
  type OrderableItem,
  type Product,
  type ServingVariant,
} from "./types";

const GRIND_OPTIONS: GrindOption[] = ["Whole Bean", "V60 / Filter", "Espresso"];
const CATEGORIES = ["Semua", "Single Origin", "Espresso Blend", "Signature Reserve"];

export default function App() {
  const [selectedCategory, setSelectedCategory] = useState("Semua");
  const [selectedGrinds, setSelectedGrinds] = useState<Record<string, GrindOption>>(
    {}
  );
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orderMode, setOrderMode] = useState<OrderMode>("dine-in");
  const [booking, setBooking] = useState<DineInBooking>({
    tableId: "SB-01",
    arrivalWindow: "Sudah di Meja",
    guestCount: 2,
    baristaNote: "",
  });
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSommelierOpen, setIsSommelierOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [openFaqId, setOpenFaqId] = useState<string | null>(
    APP_CONFIG.faq[0]?.id ?? null
  );

  const products = APP_CONFIG.products as Product[];
  const filteredProducts =
    selectedCategory === "Semua"
      ? products
      : products.filter((p) => p.category === selectedCategory);

  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  const getGrindForProduct = (productId: string): GrindOption =>
    selectedGrinds[productId] ?? "Whole Bean";

  const handleSelectGrind = (productId: string, grind: GrindOption) => {
    setSelectedGrinds((prev) => ({ ...prev, [productId]: grind }));
  };

  const handleAddOrderItem = (
    product: OrderableItem,
    variant: ServingVariant
  ) => {
    setCart((prev) => {
      const existing = prev.find(
        (item) => item.product.id === product.id && item.variant === variant
      );
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id && item.variant === variant
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { product, variant, quantity: 1 }];
    });
    setRecentlyAddedId(product.id);
    window.setTimeout(() => {
      setRecentlyAddedId((current) => (current === product.id ? null : current));
    }, 1200);
  };

  const handleAddRetailProduct = (
    product: Product,
    grindOverride?: GrindOption
  ) => {
    const grind = grindOverride ?? getGrindForProduct(product.id);
    handleAddOrderItem(
      {
        id: product.id,
        name: product.name,
        price: product.price,
        unit: product.unit,
        image: product.image,
        source: "retail",
      },
      grind
    );
  };

  const handleUpdateQty = (
    productId: string,
    variant: ServingVariant,
    delta: number
  ) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.product.id === productId && item.variant === variant
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (productId: string, variant: ServingVariant) => {
    setCart((prev) =>
      prev.filter(
        (item) => !(item.product.id === productId && item.variant === variant)
      )
    );
  };

  const handleChangeOrderMode = (nextMode: OrderMode) => {
    setOrderMode(nextMode);
    if (nextMode === "dine-in" && booking.arrivalWindow.includes("Lagi")) {
      setBooking((prev) => ({ ...prev, arrivalWindow: "Sudah di Meja" }));
    } else if (
      nextMode === "pickup" &&
      !booking.arrivalWindow.includes("Lagi")
    ) {
      setBooking((prev) => ({ ...prev, arrivalWindow: "15 Menit Lagi" }));
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#1A1615]">
      {/* Top Bar: 3-Zone Contract */}
      <header className="sticky top-0 z-40 border-b border-[#1A1615]/10 bg-[#FAF8F5]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          <a
            href="#beranda"
            className="whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4AF37]"
          >
            <BrandLogo variant="dark" compact />
          </a>

          <nav
            aria-label="Navigasi Utama"
            className="hidden items-center gap-8 text-sm font-medium text-[#1A1615]/75 md:flex"
          >
            <a
              href="#koleksi"
              className="whitespace-nowrap shrink-0 border-b border-transparent py-1 transition-colors hover:border-[#D4AF37] hover:text-[#1A1615]"
            >
              Koleksi
            </a>
            <a
              href="#dine-in"
              className="whitespace-nowrap shrink-0 border-b border-transparent py-1 transition-colors hover:border-[#D4AF37] hover:text-[#1A1615]"
            >
              Dine-In
            </a>
            <a
              href="#galeri"
              className="whitespace-nowrap shrink-0 border-b border-transparent py-1 transition-colors hover:border-[#D4AF37] hover:text-[#1A1615]"
            >
              Galeri
            </a>
            <a
              href="#faq"
              className="whitespace-nowrap shrink-0 border-b border-transparent py-1 transition-colors hover:border-[#D4AF37] hover:text-[#1A1615]"
            >
              Tanya Jawab
            </a>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="inline-flex h-10 items-center gap-2 bg-[#1A1615] px-4 text-xs font-medium text-[#FAF8F5] transition-colors hover:bg-[#2F2826] whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="h-3.5 w-3.5 text-[#D4AF37]" />
              <span>Pesanan</span>
              {totalCartItems > 0 && (
                <span className="text-[#D4AF37] tabular-nums">
                  ({totalCartItems})
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              className="inline-flex h-10 w-10 items-center justify-center border border-[#1A1615]/15 text-[#1A1615] md:hidden"
              aria-label="Buka menu navigasi"
              aria-expanded={isMobileMenuOpen}
            >
              {isMobileMenuOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {isMobileMenuOpen && (
          <nav
            aria-label="Navigasi Mobile"
            className="border-t border-[#1A1615]/10 bg-[#FAF8F5] px-4 py-4 md:hidden"
          >
            <div className="flex flex-col gap-3 text-sm font-medium">
              <a
                href="#koleksi"
                onClick={() => setIsMobileMenuOpen(false)}
                className="py-1.5 text-[#1A1615]"
              >
                Koleksi Biji Kopi
              </a>
              <a
                href="#dine-in"
                onClick={() => setIsMobileMenuOpen(false)}
                className="py-1.5 text-[#1A1615]"
              >
                Pesan Langsung &amp; Dine-In
              </a>
              <a
                href="#galeri"
                onClick={() => setIsMobileMenuOpen(false)}
                className="py-1.5 text-[#1A1615]"
              >
                Galeri Roastery
              </a>
              <a
                href="#faq"
                onClick={() => setIsMobileMenuOpen(false)}
                className="py-1.5 text-[#1A1615]"
              >
                Tanya Jawab
              </a>
            </div>
          </nav>
        )}
      </header>

      <main>
        {/* Hero Split Section */}
        <section
          id="beranda"
          className="border-b border-[#1A1615]/10 bg-[#FAF8F5]"
        >
          <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
            <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="flex flex-col justify-between lg:col-span-6 lg:py-4">
                <div>
                  <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#8A6D1B]">
                    {APP_CONFIG.businessType} · Jakarta Selatan
                  </p>
                  <h1 className="mt-4 max-w-xl font-serif text-4xl font-semibold tracking-tight text-balance text-[#1A1615] sm:text-5xl lg:text-[3.5rem] lg:leading-[1.08]">
                    {APP_CONFIG.tagline}
                  </h1>
                  <p className="mt-5 max-w-lg text-base leading-relaxed text-[#1A1615]/75 sm:text-lg">
                    {APP_CONFIG.description}
                  </p>

                  <div className="mt-8 flex flex-wrap items-center gap-4">
                    <a
                      href="#dine-in"
                      className="inline-flex h-12 items-center gap-2.5 bg-[#1A1615] px-7 text-sm font-medium text-[#FAF8F5] transition-colors hover:bg-[#2E2725] whitespace-nowrap shrink-0"
                    >
                      <span>Pesan Langsung / Dine-In</span>
                      <ArrowRight className="h-4 w-4 text-[#D4AF37]" />
                    </a>
                    <button
                      type="button"
                      onClick={() => setIsSommelierOpen(true)}
                      className="inline-flex h-12 items-center gap-2 border border-[#1A1615]/20 bg-white px-6 text-sm font-medium text-[#1A1615] transition-colors hover:border-[#1A1615] whitespace-nowrap shrink-0"
                    >
                      <MessageSquare className="h-4 w-4 text-[#8A6D1B]" />
                      <span>Tanya Barista AI</span>
                    </button>
                  </div>
                </div>

                <div className="mt-10 border-t border-[#1A1615]/10 pt-6">
                  <p className="text-xs font-medium text-[#1A1615]/60">
                    Slow Bar &amp; Roastery Flagship · {APP_CONFIG.contact.hours}
                  </p>
                  <p className="mt-1 text-sm font-medium text-[#1A1615]">
                    {APP_CONFIG.contact.address}
                  </p>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="relative h-72 overflow-hidden sm:h-96 lg:h-full lg:min-h-[460px]">
                  <SafeImage
                    src={APP_CONFIG.heroImage}
                    alt={`${APP_CONFIG.brandName} Slow Bar & Roastery`}
                    loading="eager"
                    containerClassName="h-full w-full"
                    fallbackTitle={APP_CONFIG.brandName}
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1A1615]/85 via-[#1A1615]/35 to-transparent p-6">
                    <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#D4AF37]">
                      Senopati Slow Bar
                    </p>
                    <p className="mt-1 font-serif text-xl font-medium text-[#FAF8F5]">
                      Penyeduhan presisi dengan biji kopi panen tunggal Indonesia
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* 4-Column Provenance Strip below Hero Split */}
            <div className="mt-12 grid grid-cols-2 gap-6 border-t border-[#1A1615]/10 pt-8 lg:grid-cols-4 lg:gap-8">
              {APP_CONFIG.provenanceStats.map((stat) => (
                <div key={stat.label}>
                  <p className="font-serif text-2xl font-semibold text-[#1A1615] tabular-nums sm:text-3xl">
                    {stat.value}
                  </p>
                  <p className="mt-1 text-xs font-medium text-[#1A1615]/65">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Product Grid Collection */}
        <section
          id="koleksi"
          className="border-b border-[#1A1615]/10 bg-[#FAF8F5] py-16 lg:py-24"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-6 border-b border-[#1A1615]/10 pb-8 md:flex-row md:items-end">
              <div>
                <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#8A6D1B]">
                  Koleksi Sangrai Pilihan
                </p>
                <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-balance text-[#1A1615] sm:text-4xl">
                  Biji Kopi &amp; Seduhan Reserve
                </h2>
              </div>

              <div
                className="flex flex-wrap items-center gap-1.5 bg-[#EFEAE1] p-1"
                role="tablist"
                aria-label="Filter kategori kopi"
              >
                {CATEGORIES.map((category) => {
                  const isActive = selectedCategory === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setSelectedCategory(category)}
                      className={`px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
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

            <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {filteredProducts.map((product) => {
                const activeGrind = getGrindForProduct(product.id);
                const isAdded = recentlyAddedId === product.id;

                return (
                  <article
                    key={product.id}
                    className="group flex flex-col justify-between border border-[#1A1615]/10 bg-white transition-transform duration-200 hover:-translate-y-0.5"
                  >
                    <div>
                      <div className="aspect-[4/3] w-full overflow-hidden bg-[#ECE6DC]">
                        <SafeImage
                          src={product.image}
                          alt={product.name}
                          containerClassName="h-full w-full"
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                          fallbackTitle={product.name}
                        />
                      </div>

                      <div className="p-5">
                        <p className="text-xs font-medium text-[#8A6D1B]">
                          {product.category} · {product.roastLevel}
                        </p>
                        <h3 className="mt-1.5 font-serif text-xl font-semibold leading-snug text-[#1A1615]">
                          {product.name}
                        </h3>
                        <p className="mt-1 text-xs text-[#1A1615]/60">
                          {product.origin}
                        </p>
                        <p className="mt-3 text-xs font-medium text-[#1A1615]/85">
                          {product.tastingNotes}
                        </p>
                        <p className="mt-2.5 text-sm leading-relaxed text-[#1A1615]/70">
                          {product.description}
                        </p>
                      </div>
                    </div>

                    <div className="border-t border-[#1A1615]/10 p-5">
                      {product.category !== "Signature Reserve" && (
                        <div className="mb-4">
                          <p className="mb-1.5 text-[11px] font-medium text-[#1A1615]/60">
                            Pilih Gilingan
                          </p>
                          <div className="grid grid-cols-3 gap-1">
                            {GRIND_OPTIONS.map((grind) => (
                              <button
                                key={grind}
                                type="button"
                                onClick={() => handleSelectGrind(product.id, grind)}
                                className={`px-2 py-1.5 text-[11px] font-medium transition-colors whitespace-nowrap truncate ${
                                  activeGrind === grind
                                    ? "bg-[#1A1615] text-[#FAF8F5]"
                                    : "bg-[#F3EFE8] text-[#1A1615]/75 hover:bg-[#E7E0D4]"
                                }`}
                              >
                                {grind}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="text-base font-semibold text-[#1A1615] tabular-nums">
                            {formatRupiah(product.price)}
                          </p>
                          <p className="text-[11px] text-[#1A1615]/55">
                            {product.availability}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            handleAddRetailProduct(
                              product,
                              product.category === "Signature Reserve"
                                ? "Whole Bean"
                                : activeGrind
                            )
                          }
                          className={`inline-flex h-10 items-center gap-1.5 px-4 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                            isAdded
                              ? "bg-[#D4AF37] text-[#1A1615]"
                              : "bg-[#1A1615] text-[#FAF8F5] hover:bg-[#2F2826]"
                          }`}
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>{isAdded ? "Ditambahkan" : "Tambah"}</span>
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Direct Order & Dine-In Slow Bar Section */}
        <DineInSection
          orderMode={orderMode}
          onChangeOrderMode={handleChangeOrderMode}
          booking={booking}
          onUpdateBooking={setBooking}
          onAddBarItem={handleAddOrderItem}
          onOpenCart={() => setIsCartOpen(true)}
          totalCartItems={totalCartItems}
        />

        {/* Visual Gallery & Craftsmanship */}
        <section
          id="galeri"
          className="border-b border-[#1A1615]/10 bg-[#F4EFE6] py-16 lg:py-24"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#8A6D1B]">
                Galeri Roastery &amp; Craftsmanship
              </p>
              <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-balance text-[#1A1615] sm:text-4xl">
                Dari Kebun Dataran Tinggi Hingga Ruang Seduh
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[#1A1615]/75">
                Setiap tahapan pascapanen, kurva sangrai, dan komposisi mineral air diawasi untuk menghasilkan cangkir dengan kejernihan rasa terbaik.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-2">
              {APP_CONFIG.gallery.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col overflow-hidden border border-[#1A1615]/10 bg-white"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden bg-[#ECE6DC]">
                    <SafeImage
                      src={item.image}
                      alt={item.title}
                      containerClassName="h-full w-full"
                      className="h-full w-full object-cover transition-transform duration-300 hover:scale-[1.02]"
                      fallbackTitle={item.title}
                    />
                  </div>
                  <div className="p-6">
                    <p className="text-xs font-medium text-[#8A6D1B]">
                      {item.subtitle}
                    </p>
                    <h3 className="mt-1.5 font-serif text-2xl font-semibold text-[#1A1615]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#1A1615]/70">
                      {item.caption}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Customer Testimonials */}
        <section
          id="ulasan"
          className="border-b border-[#1A1615]/10 bg-[#FAF8F5] py-16 lg:py-24"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#8A6D1B]">
                Kepercayaan Penikmat &amp; Mitra
              </p>
              <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-balance text-[#1A1615] sm:text-4xl">
                Pengalaman Mereka Bersama Ruang Sajak
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3">
              {APP_CONFIG.testimonials.map((t) => (
                <blockquote
                  key={t.id}
                  className="flex flex-col justify-between border border-[#1A1615]/10 bg-white p-6 sm:p-7"
                >
                  <p className="text-sm leading-relaxed text-[#1A1615]/80">
                    “{t.quote}”
                  </p>

                  <footer className="mt-6 flex items-center gap-3.5 border-t border-[#1A1615]/10 pt-5">
                    <div
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm bg-[#1A1615] text-xs font-semibold tracking-wider text-[#D4AF37]"
                      aria-hidden="true"
                    >
                      {t.initials}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#1A1615]">
                        {t.name}
                      </p>
                      <p className="truncate text-xs text-[#1A1615]/60">
                        {t.role} · {t.organization}
                      </p>
                    </div>
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ Accordion */}
        <section id="faq" className="bg-[#FAF8F5] py-16 lg:py-24">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#8A6D1B]">
                Informasi &amp; Layanan
              </p>
              <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[#1A1615] sm:text-4xl">
                Pertanyaan yang Sering Diajukan
              </h2>
            </div>

            <div className="mt-10 divide-y divide-[#1A1615]/10 border-y border-[#1A1615]/10">
              {APP_CONFIG.faq.map((item) => {
                const isOpen = openFaqId === item.id;
                return (
                  <div key={item.id}>
                    <button
                      type="button"
                      onClick={() =>
                        setOpenFaqId((prev) => (prev === item.id ? null : item.id))
                      }
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-6 py-5 text-left"
                    >
                      <span className="text-base font-medium text-[#1A1615]">
                        {item.question}
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[#8A6D1B] transition-transform duration-200 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <p className="pb-5 pr-8 text-sm leading-relaxed text-[#1A1615]/75">
                        {item.answer}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      {/* Executive Dark Footer */}
      <footer className="bg-[#1A1615] text-[#FAF8F5]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 border-b border-[#FAF8F5]/10 pb-10 md:grid-cols-12">
            <div className="md:col-span-5">
              <BrandLogo variant="light" />
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#FAF8F5]/70">
                {APP_CONFIG.description}
              </p>
            </div>

            <div className="space-y-3 text-sm md:col-span-4">
              <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#D4AF37]">
                Lokasi &amp; Concierge
              </p>
              <p className="flex items-start gap-2.5 text-[#FAF8F5]/80">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#D4AF37]" />
                <span>{APP_CONFIG.contact.address}</span>
              </p>
              <p className="flex items-center gap-2.5 text-[#FAF8F5]/80">
                <Phone className="h-4 w-4 shrink-0 text-[#D4AF37]" />
                <a
                  href={`https://wa.me/${APP_CONFIG.contact.whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#D4AF37]"
                >
                  +{APP_CONFIG.contact.whatsapp}
                </a>
              </p>
              <p className="flex items-center gap-2.5 text-[#FAF8F5]/80">
                <Mail className="h-4 w-4 shrink-0 text-[#D4AF37]" />
                <a
                  href={`mailto:${APP_CONFIG.contact.email}`}
                  className="hover:text-[#D4AF37]"
                >
                  {APP_CONFIG.contact.email}
                </a>
              </p>
            </div>

            <div className="space-y-3 text-sm md:col-span-3">
              <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#D4AF37]">
                Navigasi
              </p>
              <ul className="space-y-2 text-[#FAF8F5]/75">
                <li>
                  <a href="#koleksi" className="hover:text-[#FAF8F5]">
                    Koleksi Biji Kopi
                  </a>
                </li>
                <li>
                  <a href="#dine-in" className="hover:text-[#FAF8F5]">
                    Pesan Langsung &amp; Dine-In
                  </a>
                </li>
                <li>
                  <a href="#galeri" className="hover:text-[#FAF8F5]">
                    Galeri Roastery
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setIsSommelierOpen(true)}
                    className="hover:text-[#D4AF37]"
                  >
                    Konsultasi Barista AI
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="flex flex-col items-start justify-between gap-4 pt-6 text-xs text-[#FAF8F5]/55 sm:flex-row sm:items-center">
            <p>
              © {new Date().getFullYear()} {APP_CONFIG.brandName}. Seluruh hak cipta dilindungi.
            </p>
            <p>{APP_CONFIG.contact.hours}</p>
          </div>
        </div>
      </footer>

      {/* Compact Floating AI Sommelier Trigger */}
      <button
        type="button"
        onClick={() => setIsSommelierOpen(true)}
        className="fixed right-4 bottom-4 z-30 inline-flex h-11 items-center gap-2 border border-[#D4AF37]/50 bg-[#1A1615] px-4 text-xs font-medium text-[#FAF8F5] shadow-lg transition-transform duration-150 hover:-translate-y-0.5 sm:right-6 sm:bottom-6"
      >
        <MessageSquare className="h-4 w-4 text-[#D4AF37]" />
        <span className="whitespace-nowrap">Konsultan Barista AI</span>
      </button>

      {/* Drawers */}
      <CartDrawer
        isOpen={isCartOpen}
        items={cart}
        orderMode={orderMode}
        booking={booking}
        onChangeOrderMode={handleChangeOrderMode}
        onUpdateBooking={setBooking}
        onClose={() => setIsCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={() => setCart([])}
      />

      <SommelierDrawer
        isOpen={isSommelierOpen}
        onClose={() => setIsSommelierOpen(false)}
        onAddToCart={(product, variant) => {
          handleAddOrderItem(product, variant);
          setIsSommelierOpen(false);
          setIsCartOpen(true);
        }}
      />
    </div>
  );
}
