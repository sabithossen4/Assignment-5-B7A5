export type Role = "CUSTOMER" | "TECHNICIAN" | "ADMIN";
export type User = {
  id: string;
  name: string;
  email: string;
  role: Role;
  status: string;
  image?: string;
  phone?: string;
  address?: string;
};
export type Category = {
  id: string;
  name: string;
  description?: string;
  isActive: boolean;
};
export type Slot = {
  id: string;
  startTime: string;
  endTime: string;
  isAvailable: boolean;
};
export type Review = { rating: number; comment?: string; createdAt: string };
export type Service = {
  id: string;
  categoryId: string;
  technicianId: string;
  title: string;
  description: string;
  price: string;
  isActive: boolean;
  technician?: Tech;
};
export type Tech = {
  id: string;
  userId: string;
  location: string;
  bio?: string;
  skills: string[];
  experience: number;
  services: Service[];
  availabilitySlots: Slot[];
  reviews: Review[];
  rating: number;
  user: Pick<User, "name" | "image">;
};
export type Booking = {
  id: string;
  customerId: string;
  technicianId: string;
  totalAmount: string;
  status: string;
  address: string;
  notes?: string;
  createdAt: string;
  service?: Service;
  availabilitySlot?: Slot;
  review?: Review | null;
};
export type Payment = {
  id: string;
  transactionId: string;
  amount: string;
  bookingId: string;
  status: string;
  createdAt: string;
};
export const money = (value: string | number) =>
  "৳" + Number(value).toLocaleString("en-IN", { maximumFractionDigits: 2 });
export const date = (value: string) =>
  new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Dhaka",
  });
export const time = (value: string) =>
  new Date(value).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Dhaka",
  });
export const day = (value: string | number) =>
  new Date(+new Date(value) + 21600000).toISOString().slice(0, 10);
export const title = (s: string) =>
  s
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/^./, (v) => v.toUpperCase());
