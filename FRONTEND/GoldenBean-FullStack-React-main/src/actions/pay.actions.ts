import { authProvider } from "../auth";
import { API_URL } from "../config/api";
import type { CartItem } from "../interfaces/cart.interfaces";

export const payRequest = async (email: string, cart: CartItem[]) => {
  const token = await authProvider.getToken();
  const authHeader = token ? `Bearer ${token}` : undefined;

  const res = await fetch(`${API_URL}/api-v1/pay`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(authHeader ? { Authorization: authHeader } : {}),
    },
    body: JSON.stringify({
      userEmail: email,
      items: cart.map(item => ({
        coffeeId: item.id,
        coffeeName: item.nombre,
        quantity: item.quantity,
        priceCLP: item.precioCLP
      }))
    })
  });

  if (!res.ok) throw new Error("Error en la transacción");
  return res.json();
};