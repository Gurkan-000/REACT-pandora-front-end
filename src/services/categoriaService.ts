import { request } from './httpClient';
import type { Categoria, CategoriaPayload } from '../types/categoria';

const BASE = '/api/categorias';

export const categoriaService = {
    listar: () => request<Categoria[]>(BASE),

    crear: (data: CategoriaPayload) =>
        request<Categoria>(BASE, {
            method: 'POST',
            body: JSON.stringify(data)
        }),

    actualizar: (id: string, data: CategoriaPayload) =>
        request<Categoria>(`${BASE}/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data)
        }),

    eliminar: (id: string) =>
        request<void>(`${BASE}/${id}`, { method: 'DELETE' })
};