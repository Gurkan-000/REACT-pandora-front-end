
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import './Productos.css';

interface Categoria {
    id: string;
    name: string;
}

interface Producto {
    id: string;
    name: string;
    price: number;
    categoryId: string;
}

const DEFAULT_PRODUCTS: Producto[] = [
    {
        id: 'prod-1',
        name: 'Audífonos inalámbricos',
        price: 129.90,
        categoryId: 'cat-1'
    },
    {
        id: 'prod-2',
        name: 'Polera urbana',
        price: 79.90,
        categoryId: 'cat-2'
    },
    {
        id: 'prod-3',
        name: 'Lámpara de escritorio',
        price: 54.50,
        categoryId: 'cat-3'
    },
    {
        id: 'prod-4',
        name: 'Mochila deportiva',
        price: 99.00,
        categoryId: 'cat-4'
    }
];

function getInitialProducts(): Producto[] {
    const storedProducts = localStorage.getItem('pandora_products');

    if (storedProducts) {
        try {
            return JSON.parse(storedProducts) as Producto[];
        } catch {
            return DEFAULT_PRODUCTS;
        }
    }

    return DEFAULT_PRODUCTS;
}

function getCategories(): Categoria[] {
    const storedCategories = localStorage.getItem('pandora_categories');

    if (storedCategories) {
        try {
            return JSON.parse(storedCategories) as Categoria[];
        } catch {
            return [];
        }
    }

    return [
        { id: 'cat-1', name: 'Electrónica' },
        { id: 'cat-2', name: 'Ropa y accesorios' },
        { id: 'cat-3', name: 'Hogar' },
        { id: 'cat-4', name: 'Deportes' }
    ];
}

function Productos() {
    const [products, setProducts] = useState<Producto[]>(
        getInitialProducts
    );

    const [categories] = useState<Categoria[]>(getCategories);

    const [showModal, setShowModal] = useState(false);
    const [editingProduct, setEditingProduct] = useState<Producto | null>(null);

    const [productName, setProductName] = useState('');
    const [productPrice, setProductPrice] = useState('');
    const [categoryId, setCategoryId] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        localStorage.setItem(
            'pandora_products',
            JSON.stringify(products)
        );
    }, [products]);

    const openCreateModal = () => {
        if (categories.length === 0) {
            window.alert(
                'Primero debes registrar una categoría para crear productos.'
            );
            return;
        }

        setEditingProduct(null);
        setProductName('');
        setProductPrice('');
        setCategoryId(categories[0].id);
        setError('');
        setShowModal(true);
    };

    const openEditModal = (product: Producto) => {
        setEditingProduct(product);
        setProductName(product.name);
        setProductPrice(String(product.price));
        setCategoryId(product.categoryId);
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

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const name = productName.trim();
        const price = Number(productPrice);

        if (!name) {
            setError('El nombre del producto es obligatorio');
            return;
        }

        if (name.length > 100) {
            setError('El nombre no puede superar los 100 caracteres');
            return;
        }

        if (!productPrice.trim() || !Number.isFinite(price) || price <= 0) {
            setError('Ingresa un precio válido mayor que cero');
            return;
        }

        if (!categoryId || !categories.some((category) => category.id === categoryId)) {
            setError('Debes seleccionar una categoría válida');
            return;
        }

        if (editingProduct) {
            setProducts((previous) =>
                previous.map((product) =>
                    product.id === editingProduct.id
                        ? { ...product, name, price, categoryId }
                        : product
                )
            );
        } else {
            const newProduct: Producto = {
                id: crypto.randomUUID
                    ? crypto.randomUUID()
                    : `prod-${Date.now()}`,
                name,
                price,
                categoryId
            };

            setProducts((previous) => [...previous, newProduct]);
        }

        closeModal();
    };

    const handleDelete = (product: Producto) => {
        const confirmed = window.confirm(
            `¿Estás seguro de eliminar el producto "${product.name}"?`
        );

        if (!confirmed) return;

        setProducts((previous) =>
            previous.filter((item) => item.id !== product.id)
        );
    };

    const getCategoryName = (id: string) => {
        return categories.find((category) => category.id === id)?.name
            || 'Sin categoría';
    };

    return (
        <div className="products-module">

            <div className="products-toolbar">
                <div className="products-counter">
                    Total de productos: <strong>{products.length}</strong>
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
                        {products.length > 0 ? (
                            products.map((product) => (
                                <tr key={product.id}>
                                    <td>{product.name}</td>

                                    <td>
                                        <span className="product-category-badge">
                                            {getCategoryName(product.categoryId)}
                                        </span>
                                    </td>

                                    <td className="product-price">
                                        S/ {product.price.toFixed(2)}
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

                                    {categories.map((category) => (
                                        <option
                                            key={category.id}
                                            value={category.id}
                                        >
                                            {category.name}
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
                                >
                                    {editingProduct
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
