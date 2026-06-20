import AsyncStorage from "@react-native-async-storage/async-storage";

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

const SEED_PRODUCTS: Product[] = [
  {
    id: "p-250ml",
    name: "PureVibe Mini",
    size: "250ml",
    price: 10.0,
    image: "https://images.pexels.com/photos/31012800/pexels-photo-31012800.jpeg",
    description: "Perfectly portable. Crystal-clear 250ml premium mineral water — ideal for kids, gym bags, and on-the-go hydration.",
    tagline: "Pocket-sized purity",
    stock: 500,
  },
  {
    id: "p-500ml",
    name: "PureVibe Classic",
    size: "500ml",
    price: 20.0,
    image: "https://images.pexels.com/photos/31012800/pexels-photo-31012800.jpeg",
    description: "Our signature 500ml bottle. Triple-filtered, mineral-balanced water in a sleek bottle designed for every day.",
    tagline: "Everyday essential",
    stock: 500,
  },
  {
    id: "p-1l",
    name: "PureVibe Premium",
    size: "1L",
    price: 40.0,
    image: "https://images.pexels.com/photos/31012800/pexels-photo-31012800.jpeg",
    description: "A full litre of indulgence. Cinematic taste, balanced minerals, premium glass-look bottle for your home and office.",
    tagline: "Hydration, elevated",
    stock: 300,
  },
  {
    id: "p-20l",
    name: "PureVibe Jar",
    size: "20L",
    price: 80.0,
    image: "https://images.pexels.com/photos/7262739/pexels-photo-7262739.jpeg",
    description: "The household favourite. 20L refillable jar delivered to your door — endless hydration for families and offices.",
    tagline: "Family-sized refreshment",
    stock: 200,
  },
];

const KEYS = {
  ORDERS: "purevibe.mock.orders.v1",
  CUSTOMERS: "purevibe.mock.customers.v1",
};

async function getMockOrders(): Promise<Order[]> {
  const raw = await AsyncStorage.getItem(KEYS.ORDERS);
  return raw ? JSON.parse(raw) : [];
}

async function saveMockOrders(orders: Order[]) {
  await AsyncStorage.setItem(KEYS.ORDERS, JSON.stringify(orders));
}

async function getMockCustomers(): Promise<Customer[]> {
  const raw = await AsyncStorage.getItem(KEYS.CUSTOMERS);
  return raw ? JSON.parse(raw) : [];
}

async function saveMockCustomers(customers: Customer[]) {
  await AsyncStorage.setItem(KEYS.CUSTOMERS, JSON.stringify(customers));
}

export const api = {
  listProducts: async (): Promise<Product[]> => {
    return SEED_PRODUCTS;
  },
  getProduct: async (id: string): Promise<Product> => {
    const p = SEED_PRODUCTS.find((x) => x.id === id);
    if (!p) throw new Error("Not found");
    return p;
  },
  createOrder: async (body: any): Promise<Order> => {
    const orders = await getMockOrders();
    const newOrder: Order = {
      ...body,
      id: Math.random().toString(36).substring(2, 10),
      status: "Pending",
      created_at: new Date().toISOString(),
    };
    orders.unshift(newOrder); // add to top
    await saveMockOrders(orders);

    // upsert customer
    await api.upsertCustomer({
      name: body.customer_name,
      mobile: body.mobile,
      address: body.address,
    });

    return newOrder;
  },
  listOrders: async (mobile?: string): Promise<Order[]> => {
    const orders = await getMockOrders();
    if (mobile) return orders.filter((o) => o.mobile === mobile);
    return orders;
  },
  updateOrderStatus: async (id: string, status: string): Promise<Order> => {
    const orders = await getMockOrders();
    const idx = orders.findIndex((o) => o.id === id);
    if (idx < 0) throw new Error("Not found");
    orders[idx].status = status;
    await saveMockOrders(orders);
    return orders[idx];
  },
  upsertCustomer: async (body: any): Promise<Customer> => {
    const customers = await getMockCustomers();
    const idx = customers.findIndex((c) => c.mobile === body.mobile);
    let cust: Customer;
    if (idx >= 0) {
      customers[idx].name = body.name;
      if (body.address) customers[idx].address = body.address;
      cust = customers[idx];
    } else {
      cust = {
        id: Math.random().toString(36).substring(2, 10),
        name: body.name,
        mobile: body.mobile,
        address: body.address || "",
        created_at: new Date().toISOString(),
      };
      customers.push(cust);
    }
    await saveMockCustomers(customers);
    return cust;
  },
  listCustomers: async (): Promise<Customer[]> => {
    return await getMockCustomers();
  },
  adminLogin: async (username: string, password: string) => {
    if (username === "admin" && password === "purevibe123") {
      return { ok: true, username };
    }
    throw new Error("Invalid credentials");
  },
  metrics: async () => {
    const orders = await getMockOrders();
    const customers = await getMockCustomers();
    const total_sales = orders
      .filter((o) => o.status !== "Cancelled")
      .reduce((sum, o) => sum + o.total, 0);
    const delivered = orders.filter((o) => o.status === "Delivered").length;
    const pending = orders.filter((o) =>
      ["Pending", "Processing", "Out for Delivery"].includes(o.status)
    ).length;
    return {
      total_sales,
      total_orders: orders.length,
      delivered,
      pending,
      customers: customers.length,
    };
  },
};
