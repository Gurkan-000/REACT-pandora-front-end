import { useCallback, useEffect, useState } from 'react';
import { productoService } from '../services/productoService';
import type { Producto, ProductoPayload } from '../types/producto';

export function useProductos() {
    const [productos, setProductos] = useState<Producto[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const cargar = useCallback(async () => {
        setLoading(true);
        setError('');

        try {
            setProductos(await productoService.listar());
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Error inesperado');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        cargar();
    }, [cargar]);

    const crear = async (data: ProductoPayload) => {
        const nuevo = await productoService.crear(data);
        setProductos((prev) => [...prev, nuevo]);
    };

    const actualizar = async (id: string, data: ProductoPayload) => {
        const actualizado = await productoService.actualizar(id, data);
        setProductos((prev) =>
            prev.map((p) => (p.id === id ? actualizado : p))
        );
    };

    const eliminar = async (id: string) => {
        await productoService.eliminar(id);
        setProductos((prev) => prev.filter((p) => p.id !== id));
    };

    return { productos, loading, error, recargar: cargar, crear, actualizar, eliminar };
}