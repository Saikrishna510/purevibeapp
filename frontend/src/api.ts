const BASE = process.env.EXPO_PUBLIC_BACKEND_URL;

async function req<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}/api${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers || {}),
    },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Request failed: ${res.status}`);
  }
  return res.json();
}

export type Product = {
  id: string;
  name: string;
  size: string;
  price: number;
  image: string;
  description: string;
  tagline: string;
  stock: number;
};

export type Order = {
  id: string;
  customer_name: string;
  mobile: string;
  address: string;
  items: any[];
  total: number;
  payment_method: string;
  status: string;
  notes?: string;
  created_at: string;
};

export type Customer = {
  id: string;
  name: string;
  mobile: string;
  address: string;
  created_at: string;
};

export const api = {
  listProducts: () => req<Product[]>("/products"),
  getProduct: (id: string) => req<Product>(`/products/${id}`),
  createOrder: (body: any) =>
    req<Order>("/orders", { method: "POST", body: JSON.stringify(body) }),
  listOrders: (mobile?: string) =>
    req<Order[]>(`/orders${mobile ? `?mobile=${encodeURIComponent(mobile)}` : ""}`),
  updateOrderStatus: (id: string, status: string) =>
    req<Order>(`/orders/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),
  upsertCustomer: (body: any) =>
    req<Customer>("/customers", { method: "POST", body: JSON.stringify(body) }),
  listCustomers: () => req<Customer[]>("/customers"),
  adminLogin: (username: string, password: string) =>
    req<{ ok: boolean; username: string }>("/admin/login", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    }),
  metrics: () =>
    req<{
      total_sales: number;
      total_orders: number;
      delivered: number;
      pending: number;
      customers: number;
    }>("/admin/metrics"),
};
