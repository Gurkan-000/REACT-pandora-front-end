import { useState } from 'react';
import type { FormEvent } from 'react';
import { useCategorias } from '../../hooks/useCategorias';
import type { Categoria } from '../../types/categoria';
import './Categorias.css';

function Categorias() {
    const {
        categorias,
        loading,
        error: loadError,
        recargar,
        crear,
        actualizar,
        eliminar
    } = useCategorias();

    const [showModal, setShowModal] = useState(false);
    const [editingCategory, setEditingCategory] = useState<Categoria | null>(null);
    const [categoryName, setCategoryName] = useState('');
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);

    const openCreateModal = () => {
        setEditingCategory(null);
        setCategoryName('');
        setError('');
        setShowModal(true);
    };

    const openEditModal = (category: Categoria) => {
        setEditingCategory(category);
        setCategoryName(category.nombre);
        setError('');
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setEditingCategory(null);
        setCategoryName('');
        setError('');
    };

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const nombre = categoryName.trim();

        if (!nombre) {
            setError('El nombre de la categoría es obligatorio');
            return;
        }

        if (nombre.length > 60) {
            setError('El nombre no puede superar los 60 caracteres');
            return;
        }

        const duplicated = categorias.some(
            (category) =>
                category.nombre.toLowerCase() === nombre.toLowerCase() &&
                category.id !== editingCategory?.id
        );

        if (duplicated) {
            setError('Ya existe una categoría con ese nombre');
            return;
        }

        setSaving(true);

        try {
            if (editingCategory) {
                await actualizar(editingCategory.id, { nombre });
            } else {
                await crear({ nombre });
            }

            closeModal();
        } catch (e) {
            setError(e instanceof Error ? e.message : 'No se pudo guardar');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (category: Categoria) => {
        const confirmed = window.confirm(
            `¿Estás seguro de eliminar la categoría "${category.nombre}"?`
        );

        if (!confirmed) return;

        try {
            await eliminar(category.id);
        } catch (e) {
            window.alert(
                e instanceof Error ? e.message : 'No se pudo eliminar'
            );
        }
    };

    return (
        <div className="categories-module">
            <div className="categories-toolbar">
                <div className="categories-counter">
                    Total de categorías: <strong>{categorias.length}</strong>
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
                        {loading ? (
                            <tr>
                                <td colSpan={2} className="categories-empty">
                                    Cargando categorías...
                                </td>
                            </tr>
                        ) : loadError ? (
                            <tr>
                                <td colSpan={2} className="categories-empty">
                                    {loadError}{' '}
                                    <button
                                        type="button"
                                        className="category-edit-button"
                                        onClick={recargar}
                                    >
                                        Reintentar
                                    </button>
                                </td>
                            </tr>
                        ) : categorias.length > 0 ? (
                            categorias.map((category) => (
                                <tr key={category.id}>
                                    <td>{category.nombre}</td>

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
                                    disabled={saving}
                                >
                                    {saving
                                        ? 'Guardando...'
                                        : editingCategory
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

export default Categorias;