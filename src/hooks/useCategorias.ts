import { useCallback, useEffect, useState } from 'react';
import { categoriaService } from '../services/categoriaService';
import type { Categoria, CategoriaPayload } from '../types/categoria';

export function useCategorias() {
    const [categorias, setCategorias] = useState<Categoria[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const cargar = useCallback(async () => {
        setLoading(true);
        setError('');

        try {
            setCategorias(await categoriaService.listar());
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Error inesperado');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        cargar();
    }, [cargar]);

    const crear = async (data: CategoriaPayload) => {
        const nueva = await categoriaService.crear(data);
        setCategorias((prev) => [...prev, nueva]);
    };

    const actualizar = async (id: string, data: CategoriaPayload) => {
        const actualizada = await categoriaService.actualizar(id, data);
        setCategorias((prev) =>
            prev.map((c) => (c.id === id ? actualizada : c))
        );
    };

    const eliminar = async (id: string) => {
        await categoriaService.eliminar(id);
        setCategorias((prev) => prev.filter((c) => c.id !== id));
    };

    return { categorias, loading, error, recargar: cargar, crear, actualizar, eliminar };
}