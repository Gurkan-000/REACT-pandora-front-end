export interface Categoria {
    id: string;
    nombre: string;
}

export type CategoriaPayload = Omit<Categoria, 'id'>;