import { request } from './httpClient';
import type { Producto, ProductoPayload } from '../types/producto';

const BASE = '/api/productos';

export const productoService = {
    listar: () => request<Producto[]>(BASE),

    crear: (data: ProductoPayload) =>
        request<Producto>(BASE, {
            method: 'POST',
            body: JSON.stringify(data)
        }),

    actualizar: (id: string, data: ProductoPayload) =>
        request<Producto>(`${BASE}/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data)
        }),

    eliminar: (id: string) =>
        request<void>(`${BASE}/${id}`, { method: 'DELETE' })
};