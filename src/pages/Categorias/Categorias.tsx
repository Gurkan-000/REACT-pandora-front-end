
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import './Categorias.css';

interface Categoria {
    id: string;
    name: string;
}

const DEFAULT_CATEGORIES: Categoria[] = [
    { id: 'cat-1', name: 'Electrónica' },
    { id: 'cat-2', name: 'Ropa y accesorios' },
    { id: 'cat-3', name: 'Hogar' },
    { id: 'cat-4', name: 'Deportes' }
];

function getInitialCategories(): Categoria[] {
    const storedCategories = localStorage.getItem('pandora_categories');

    if (storedCategories) {
        try {
            return JSON.parse(storedCategories) as Categoria[];
        } catch {
            return DEFAULT_CATEGORIES;
        }
    }

    return DEFAULT_CATEGORIES;
}

function Categorias() {
    const [categories, setCategories] = useState<Categoria[]>(
        getInitialCategories
    );

    const [showModal, setShowModal] = useState(false);
    const [editingCategory, setEditingCategory] = useState<Categoria | null>(null);
    const [categoryName, setCategoryName] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        localStorage.setItem(
            'pandora_categories',
            JSON.stringify(categories)
        );
    }, [categories]);

    const openCreateModal = () => {
        setEditingCategory(null);
        setCategoryName('');
        setError('');
        setShowModal(true);
    };

    const openEditModal = (category: Categoria) => {
        setEditingCategory(category);
        setCategoryName(category.name);
        setError('');
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setEditingCategory(null);
        setCategoryName('');
        setError('');
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const name = categoryName.trim();

        if (!name) {
            setError('El nombre de la categoría es obligatorio');
            return;
        }

        if (name.length > 60) {
            setError('El nombre no puede superar los 60 caracteres');
            return;
        }

        const duplicated = categories.some(
            (category) =>
                category.name.toLowerCase() === name.toLowerCase() &&
                category.id !== editingCategory?.id
        );

        if (duplicated) {
            setError('Ya existe una categoría con ese nombre');
            return;
        }

        if (editingCategory) {
            setCategories((previous) =>
                previous.map((category) =>
                    category.id === editingCategory.id
                        ? { ...category, name }
                        : category
                )
            );
        } else {
            const newCategory: Categoria = {
                id: crypto.randomUUID
                    ? crypto.randomUUID()
                    : `cat-${Date.now()}`,
                name
            };

            setCategories((previous) => [...previous, newCategory]);
        }

        closeModal();
    };

    const handleDelete = (category: Categoria) => {
        const confirmed = window.confirm(
            `¿Estás seguro de eliminar la categoría "${category.name}"?`
        );

        if (!confirmed) return;

        setCategories((previous) =>
            previous.filter((item) => item.id !== category.id)
        );
    };

    return (
        <div className="categories-module">
            <div className="categories-toolbar">
                <div className="categories-counter">
                    Total de categorías: <strong>{categories.length}</strong>
                </div>

                <button
                    className="category-add-button"
                    onClick={openCreateModal}
                >
                    + Nueva categoría
                </button>
            </div>

            <div className="categories-table-container">
                <table className="categories-table">
                    <thead>
                        <tr>
                            <th>Nombre de categoría</th>
                            <th className="category-actions-heading">Acciones</th>
                        </tr>
                    </thead>

                    <tbody>
                        {categories.length > 0 ? (
                            categories.map((category) => (
                                <tr key={category.id}>
                                    <td>{category.name}</td>

                                    <td className="category-actions">
                                        <button
                                            className="category-edit-button"
                                            onClick={() => openEditModal(category)}
                                        >
                                            Editar
                                        </button>

                                        <button
                                            className="category-delete-button"
                                            onClick={() => handleDelete(category)}
                                        >
                                            Eliminar
                                        </button>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan={2} className="categories-empty">
                                    No hay categorías registradas.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {showModal && (
                <div className="category-modal-overlay">
                    <div className="category-modal">
                        <div className="category-modal-header">
                            <h2>
                                {editingCategory
                                    ? 'Editar categoría'
                                    : 'Nueva categoría'}
                            </h2>

                            <button
                                className="category-modal-close"
                                onClick={closeModal}
                                type="button"
                            >
                                ×
                            </button>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div className="category-form-field">
                                <label htmlFor="categoryName">
                                    Nombre de categoría
                                </label>

                                <input
                                    id="categoryName"
                                    type="text"
                                    maxLength={60}
                                    placeholder="Ej. Electrónica"
                                    value={categoryName}
                                    onChange={(event) => {
                                        setCategoryName(event.target.value);
                                        setError('');
                                    }}
                                />
                            </div>

                            {error && (
                                <p className="category-form-error">
                                    {error}
                                </p>
                            )}

                            <div className="category-modal-actions">
                                <button
                                    type="button"
                                    className="category-cancel-button"
                                    onClick={closeModal}
                                >
                                    Cancelar
                                </button>

                                <button
                                    type="submit"
                                    className="category-save-button"
                                >
                                    {editingCategory ? 'Guardar cambios' : 'Registrar'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Categorias;
