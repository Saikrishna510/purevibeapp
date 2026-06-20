import AsyncStorage from "@react-native-async-storage/async-storage";

export type CartItem = {
  product_id: string;
  name: string;
  size: string;
  price: number;
  image: string;
  quantity: number;
};

export type Profile = {
  name: string;
  mobile: string;
  address: string;
};

const KEY_CART = "purevibe.cart.v1";
const KEY_PROFILE = "purevibe.profile.v1";
const KEY_ADMIN = "purevibe.admin.v1";

export async function getCart(): Promise<CartItem[]> {
  const raw = await AsyncStorage.getItem(KEY_CART);
  return raw ? JSON.parse(raw) : [];
}

export async function saveCart(items: CartItem[]) {
  await AsyncStorage.setItem(KEY_CART, JSON.stringify(items));
}

export async function addToCart(item: CartItem) {
  const cart = await getCart();
  const idx = cart.findIndex((c) => c.product_id === item.product_id);
  if (idx >= 0) {
    cart[idx].quantity += item.quantity;
  } else {
    cart.push(item);
  }
  await saveCart(cart);
  return cart;
}

export async function updateQty(product_id: string, delta: number) {
  const cart = await getCart();
  const idx = cart.findIndex((c) => c.product_id === product_id);
  if (idx >= 0) {
    cart[idx].quantity = Math.max(0, cart[idx].quantity + delta);
    if (cart[idx].quantity === 0) cart.splice(idx, 1);
  }
  await saveCart(cart);
  return cart;
}

export async function clearCart() {
  await AsyncStorage.removeItem(KEY_CART);
}

export async function getProfile(): Promise<Profile | null> {
  const raw = await AsyncStorage.getItem(KEY_PROFILE);
  return raw ? JSON.parse(raw) : null;
}

export async function saveProfile(p: Profile) {
  await AsyncStorage.setItem(KEY_PROFILE, JSON.stringify(p));
}

export async function clearProfile() {
  await AsyncStorage.removeItem(KEY_PROFILE);
}

export async function setAdminFlag(flag: boolean) {
  await AsyncStorage.setItem(KEY_ADMIN, flag ? "1" : "0");
}

export async function isAdmin(): Promise<boolean> {
  return (await AsyncStorage.getItem(KEY_ADMIN)) === "1";
}
