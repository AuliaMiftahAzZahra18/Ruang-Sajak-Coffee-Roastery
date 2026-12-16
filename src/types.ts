export type GrindOption = "Whole Bean" | "V60 / Filter" | "Espresso";
export type ServingVariant = GrindOption | "Panas" | "Dingin" | "Hangat";
export type OrderMode = "dine-in" | "pickup" | "delivery";

export interface Product {
  id: string;
  name: string;
  category: string;
  origin: string;
  process: string;
  roastLevel: string;
  tastingNotes: string;
  price: number;
  unit: string;
  availability: string;
  description: string;
  image: string;
}

export interface DineInMenuItem {
  id: string;
  name: string;
  category: string;
  notes: string;
  price: number;
  prepTime: string;
  supportsTemp: boolean;
  description: string;
  image: string;
}

export interface SeatingSpot {
  id: string;
  area: string;
  capacity: string;
  note: string;
  status: "Tersedia" | "Terisi";
}

export interface DineInBooking {
  tableId: string;
  arrivalWindow: string;
  guestCount: number;
  baristaNote: string;
}

export interface OrderableItem {
  id: string;
  name: string;
  price: number;
  unit: string;
  image?: string;
  source: "retail" | "bar";
}

export interface CartItem {
  product: OrderableItem;
  variant: ServingVariant;
  quantity: number;
}

export interface ChatMessage {
  id: string;
  role: "user" | "model";
  text: string;
  recommendedProductIds?: string[];
  error?: boolean;
}

export function formatRupiah(amount: number): string {
  return `Rp ${amount.toLocaleString("id-ID")}`;
}
