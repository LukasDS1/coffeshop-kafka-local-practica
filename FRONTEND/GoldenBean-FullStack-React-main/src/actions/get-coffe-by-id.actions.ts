import type { coffeeProps } from "../interfaces/coffe.interfaces";
import { API_URL } from "../config/api";

export const getCoffeById = async (id: number): Promise<coffeeProps> => {
  const response = await fetch(`${API_URL}/api-v1/coffee/${id}`);

  if (!response.ok) throw new Error(`Error HTTP: ${response.status}`);

  const json = await response.json();
  return json.data;
};
