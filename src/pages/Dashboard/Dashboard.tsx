
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Categorias from '../Categorias/Categorias';
import Productos from '../Productos/Productos';
import './Dashboard.css';

type Module = 'categorias' | 'productos';

interface Session {
    username: string;
    name: string;
    loggedAt: string;
}

function Dashboard() {
    const navigate = useNavigate();

    const [activeModule, setActiveModule] = useState<Module>('categorias');
    const [showProfile, setShowProfile] = useState(false);
    const [showMobileMenu, setShowMobileMenu] = useState(false);
    const [currentDate, setCurrentDate] = useState(new Date());

    const session: Session | null = (() => {
        try {
            return JSON.parse(
                localStorage.getItem('pandora_session') || 'null'
            );
        } catch {
            return null;
        }
    })();

    useEffect(() => {
        if (!session) {
            navigate('/', { replace: true });
        }
    }, [navigate, session]);

    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentDate(new Date());
        }, 1000);

        return () => clearInterval(interval);
    }, []);

    const handleLogout = () => {
        localStorage.removeItem('pandora_session');
        navigate('/', { replace: true });
    };

    const formattedDate = currentDate.toLocaleDateString('es-PE', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    });

    const formattedTime = currentDate.toLocaleTimeString('es-PE', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });

    if (!session) {
        return null;
    }

    return (
        <div className="dashboard-container">

            {showMobileMenu && (
                <div
                    className="sidebar-overlay"
                    onClick={() => setShowMobileMenu(false)}
                />
            )}

            <aside className={`sidebar ${showMobileMenu ? 'sidebar-open' : ''}`}>
                <div className="sidebar-header">
                    <h2>Pandora ERP</h2>
                    <span>Gestión empresarial</span>
                </div>

                <div className="sidebar-menu">
                    <p className="sidebar-section-title">MENÚ PRINCIPAL</p>

                    <button
                        className={`sidebar-link ${activeModule === 'categorias' ? 'active' : ''}`}
                        onClick={() => {
                            setActiveModule('categorias');
                            setShowMobileMenu(false);
                        }}
                    >
                        <span>▦</span>
                        Categorías
                    </button>

                    <button
                        className={`sidebar-link ${activeModule === 'productos' ? 'active' : ''}`}
                        onClick={() => {
                            setActiveModule('productos');
                            setShowMobileMenu(false);
                        }}
                    >
                        <span>▣</span>
                        Productos
                    </button>
                </div>

                <div className="sidebar-footer">
                    <p>© 2026 Pandora ERP</p>
                    <span>Sistema de gestión</span>
                </div>
            </aside>

            <main className="dashboard-main">

                <header className="dashboard-header">
                    <div className="header-left">
                        <button
                            className="mobile-menu-button"
                            onClick={() => setShowMobileMenu(!showMobileMenu)}
                        >
                            ☰
                        </button>

                        <div>
                            <p className="header-date">{formattedDate}</p>
                            <p className="header-time">{formattedTime}</p>
                        </div>
                    </div>

                    <div className="header-profile">
                        <button
                            className="profile-button"
                            onClick={() => setShowProfile(!showProfile)}
                        >
                            <div className="profile-avatar">
                                {session.name.charAt(0).toUpperCase()}
                            </div>

                            <div className="profile-info">
                                <strong>{session.name}</strong>
                                <span>Administrador</span>
                            </div>

                            <span className="profile-arrow">⌄</span>
                        </button>

                        {showProfile && (
                            <div className="profile-dropdown">
                                <div className="dropdown-user">
                                    <strong>{session.name}</strong>
                                    <span>{session.username}</span>
                                </div>

                                <button onClick={handleLogout}>
                                    Cerrar sesión
                                </button>
                            </div>
                        )}
                    </div>
                </header>

                <section className="dashboard-content">

                    <div className="welcome-section">
                        <div>
                            <h1>Bienvenido, {session.name}</h1>
                            <p>
                                Administra los recursos de tu empresa desde
                                Pandora ERP.
                            </p>
                        </div>
                    </div>

                    <div className="module-container">
                        <div className="module-header">
                            <div>
                                <h2>
                                    {activeModule === 'categorias'
                                        ? 'Gestión de categorías'
                                        : 'Gestión de productos'}
                                </h2>

                                <p>
                                    {activeModule === 'categorias'
                                        ? 'Administra las categorías de tus productos.'
                                        : 'Administra los productos de tu inventario.'}
                                </p>
                            </div>
                        </div>

                        {activeModule === 'categorias' ? (
                            <Categorias />
                        ) : (
                            <Productos />
                        )}
                    </div>

                </section>

            </main>
        </div>
    );
}

export default Dashboard;
