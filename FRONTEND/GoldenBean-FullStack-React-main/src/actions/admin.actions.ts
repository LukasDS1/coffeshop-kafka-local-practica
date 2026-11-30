import type { coffeeProps } from "../interfaces/coffe.interfaces";
import { API_URL } from "../config/api";
import { authProvider } from "../auth";

const API = `${API_URL}/api-v1/coffee`;

type Result = { ok: boolean; message: string; data?: unknown };

// La sesión real vive en el proveedor de auth activo (Cognito en AWS, JWT del
// backend en local); acá solo se le pregunta si el usuario es admin y por su token.
async function getAdminAuth(): Promise<{ isAdmin: boolean; authHeader?: string }> {
  try {
    const [user, token] = await Promise.all([authProvider.getUser(), authProvider.getToken()]);

    return {
      isAdmin: !!user?.isAdmin,
      authHeader: token ? `Bearer ${token}` : undefined,
    };
  } catch {
    return { isAdmin: false };
  }
}

export const createCoffee = async (coffee: Omit<coffeeProps, 'id'>): Promise<Result> => {
    const { isAdmin, authHeader } = await getAdminAuth();

    if (!isAdmin) {
        return { ok: false, message: 'No autorizado: solo administradores pueden crear cafes' };
    }

    try {
        const res = await fetch(API, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                ...(authHeader ? { Authorization: authHeader } : {}),
            },
            body: JSON.stringify(coffee),
        });

        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();

        return { ok: true,
                message: 'Café creado exitosamente', 
                data: data.data };
    } catch (error) {
        console.error('Error al crear café: ', error);
        return { ok: false, message: 'Error al crear café' }
    }
}

export const deleteCoffee = async(id: number): Promise<Result> => {
    const { isAdmin, authHeader } = await getAdminAuth();

    if (!isAdmin) {
        return { ok: false, message: 'No autorizado: solo administradores pueden eliminar cafés' };
    }

    try {
        const res = await fetch(`${API}/${id}`, {
            method: 'DELETE',
            headers: authHeader ? { Authorization: authHeader } : undefined,
        });

        if (!res.ok) throw new Error(`HTTP ${res.status}`);

        return { ok: true, message: 'Café eliminado exitosamente' };
    } catch (error) {
        console.error('Error al eliminar café', error);
        return { ok: false, message: 'Error al eliminar café' };
    }
}


// Coincide con CoffeeController.update del backend: PUT /api-v1/coffee/{idCoffee},
// body = Coffee (nombre, nombreNormalizado, imagen, descripcion, precioCLP).
export const updateCoffee = async (id: number, coffee: Omit<coffeeProps, 'id'>): Promise<Result> => {
    const { isAdmin, authHeader } = await getAdminAuth();

    if (!isAdmin) {
        return { ok: false, message: 'No autorizado: solo administradores pueden actualizar cafés' };
    }

    try {
        const res = await fetch(`${API}/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                ...(authHeader ? { Authorization: authHeader } : {}),
            },
            body: JSON.stringify(coffee),
        });

        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();

        return { ok: true, message: 'Café actualizado exitosamente', data: data.data };
    } catch (error) {
        console.error('Error al actualizar café: ', error);
        return { ok: false, message: 'Error al actualizar café' };
    }
}
