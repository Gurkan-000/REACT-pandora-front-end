import { useState } from 'react';
import type { FormEvent } from 'react';
import { useProductos } from '../../hooks/useProductos';
import { useCategorias } from '../../hooks/useCategorias';
import type { Producto } from '../../types/producto';
import './Productos.css';

function Productos() {
    const {
        productos,
        loading: loadingProductos,
        error: loadError,
        recargar,
        crear,
        actualizar,
        eliminar
    } = useProductos();

    const { categorias, loading: loadingCategorias } = useCategorias();

    const loading = loadingProductos || loadingCategorias;

    const [showModal, setShowModal] = useState(false);
    const [editingProduct, setEditingProduct] = useState<Producto | null>(null);

    const [productName, setProductName] = useState('');
    const [productPrice, setProductPrice] = useState('');
    const [categoryId, setCategoryId] = useState('');
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);

    const openCreateModal = () => {
        if (categorias.length === 0) {
            window.alert(
                'Primero debes registrar una categoría para crear productos.'
            );
            return;
        }

        setEditingProduct(null);
        setProductName('');
        setProductPrice('');
        setCategoryId(categorias[0].id);
        setError('');
        setShowModal(true);
    };

    const openEditModal = (product: Producto) => {
        setEditingProduct(product);
        setProductName(product.nombre);
        setProductPrice(String(product.precio));
        setCategoryId(product.categoria);
        setError('');
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setEditingProduct(null);
        setProductName('');
        setProductPrice('');
        setCategoryId('');
        setError('');
    };

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const nombre = productName.trim();
        const precio = Number(productPrice);

        if (!nombre) {
            setError('El nombre del producto es obligatorio');
            return;
        }

        if (nombre.length > 100) {
            setError('El nombre no puede superar los 100 caracteres');
            return;
        }

        if (!productPrice.trim() || !Number.isFinite(precio) || precio <= 0) {
            setError('Ingresa un precio válido mayor que cero');
            return;
        }

        if (!categoryId || !categorias.some((category) => category.id === categoryId)) {
            setError('Debes seleccionar una categoría válida');
            return;
        }

        setSaving(true);

        try {
            const data = { nombre, precio, categoria: categoryId };

            if (editingProduct) {
                await actualizar(editingProduct.id, data);
            } else {
                await crear(data);
            }

            closeModal();
        } catch (e) {
            setError(e instanceof Error ? e.message : 'No se pudo guardar');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (product: Producto) => {
        const confirmed = window.confirm(
            `¿Estás seguro de eliminar el producto "${product.nombre}"?`
        );

        if (!confirmed) return;

        try {
            await eliminar(product.id);
        } catch (e) {
            window.alert(
                e instanceof Error ? e.message : 'No se pudo eliminar'
            );
        }
    };

    const getCategoryName = (id: string) => {
        return categorias.find((category) => category.id === id)?.nombre
            || 'Sin categoría';
    };

    return (
        <div className="products-module">

            <div className="products-toolbar">
                <div className="products-counter">
                    Total de productos: <strong>{productos.length}</strong>
                </div>

                <button
                    className="product-add-button"
                    onClick={openCreateModal}
                >
                    + Nuevo producto
                </button>
            </div>

            <div className="products-table-container">
                <table className="products-table">
                    <thead>
                        <tr>
                            <th>Nombre del producto</th>
                            <th>Categoría</th>
                            <th>Precio</th>
                            <th className="product-actions-heading">Acciones</th>
                        </tr>
                    </thead>

                    <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan={4} className="products-empty">
                                    Cargando productos...
                                </td>
                            </tr>
                        ) : loadError ? (
                            <tr>
                                <td colSpan={4} className="products-empty">
                                    {loadError}{' '}
                                    <button
                                        type="button"
                                        className="product-edit-button"
                                        onClick={recargar}
                                    >
                                        Reintentar
                                    </button>
                                </td>
                            </tr>
                        ) : productos.length > 0 ? (
                            productos.map((product) => (
                                <tr key={product.id}>
                                    <td>{product.nombre}</td>

                                    <td>
                                        <span className="product-category-badge">
                                            {getCategoryName(product.categoria)}
                                        </span>
                                    </td>

                                    <td className="product-price">
                                        S/ {product.precio.toFixed(2)}
                                    </td>

                                    <td className="product-actions">
                                        <button
                                            className="product-edit-button"
                                            onClick={() => openEditModal(product)}
                                        >
                                            Editar
                                        </button>

                                        <button
                                            className="product-delete-button"
                                            onClick={() => handleDelete(product)}
                                        >
                                            Eliminar
                                        </button>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan={4} className="products-empty">
                                    No hay productos registrados.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {showModal && (
                <div className="product-modal-overlay">
                    <div className="product-modal">

                        <div className="product-modal-header">
                            <h2>
                                {editingProduct
                                    ? 'Editar producto'
                                    : 'Nuevo producto'}
                            </h2>

                            <button
                                className="product-modal-close"
                                onClick={closeModal}
                                type="button"
                            >
                                ×
                            </button>
                        </div>

                        <form onSubmit={handleSubmit}>

                            <div className="product-form-field">
                                <label htmlFor="productName">
                                    Nombre del producto
                                </label>

                                <input
                                    id="productName"
                                    type="text"
                                    maxLength={100}
                                    placeholder="Ej. Audífonos inalámbricos"
                                    value={productName}
                                    onChange={(event) => {
                                        setProductName(event.target.value);
                                        setError('');
                                    }}
                                />
                            </div>

                            <div className="product-form-field">
                                <label htmlFor="productPrice">
                                    Precio (S/)
                                </label>

                                <input
                                    id="productPrice"
                                    type="number"
                                    min="0.01"
                                    step="0.01"
                                    placeholder="Ej. 129.90"
                                    value={productPrice}
                                    onChange={(event) => {
                                        setProductPrice(event.target.value);
                                        setError('');
                                    }}
                                />
                            </div>

                            <div className="product-form-field">
                                <label htmlFor="productCategory">
                                    Categoría
                                </label>

                                <select
                                    id="productCategory"
                                    value={categoryId}
                                    onChange={(event) => {
                                        setCategoryId(event.target.value);
                                        setError('');
                                    }}
                                >
                                    <option value="">
                                        Selecciona una categoría
                                    </option>

                                    {categorias.map((category) => (
                                        <option
                                            key={category.id}
                                            value={category.id}
                                        >
                                            {category.nombre}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {error && (
                                <p className="product-form-error">
                                    {error}
                                </p>
                            )}

                            <div className="product-modal-actions">
                                <button
                                    type="button"
                                    className="product-cancel-button"
                                    onClick={closeModal}
                                >
                                    Cancelar
                                </button>

                                <button
                                    type="submit"
                                    className="product-save-button"
                                    disabled={saving}
                                >
                                    {saving
                                        ? 'Guardando...'
                                        : editingProduct
                                            ? 'Guardar cambios'
                                            : 'Registrar'}
                                </button>
                            </div>

                        </form>
                    </div>
                </div>
            )}

        </div>
    );
}

export default Productos;