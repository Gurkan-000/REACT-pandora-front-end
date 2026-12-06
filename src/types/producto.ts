export interface Producto {
    id: string;
    nombre: string;
    precio: number;
    /** UUID de la categoría, guardado como texto en el back */
    categoria: string;
}

export type ProductoPayload = Omit<Producto, 'id'>;