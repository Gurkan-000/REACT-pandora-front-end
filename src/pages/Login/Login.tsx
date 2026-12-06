
import { useState } from 'react';
import './Login.css';

function Login() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!username.trim() || !password.trim()) {
            setError('Ingresa tu usuario y contraseña');
            return;
        }

        if (username === 'admin' && password === 'Pandora2026!') {
            localStorage.setItem(
                'pandora_session',
                JSON.stringify({
                    username: 'admin',
                    name: 'Administrador',
                    loggedAt: new Date().toISOString()
                })
            );

            window.location.href = '/dashboard';
            return;
        }

        setError('Usuario o contraseña incorrectos');
    };

    return (
        <div className="login-container">
            <div className="login-card">
                <div className="login-header">
                    <h1>Pandora ERP</h1>
                    <p>Sistema de gestión empresarial</p>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="login-field">
                        <label htmlFor="username">Usuario</label>
                        <input
                            id="username"
                            type="text"
                            placeholder="Ingresa tu usuario"
                            value={username}
                            onChange={(event) => {
                                setUsername(event.target.value);
                                setError('');
                            }}
                        />
                    </div>

                    <div className="login-field">
                        <label htmlFor="password">Contraseña</label>

                        <div className="password-container">
                            <input
                                id="password"
                                type={showPassword ? 'text' : 'password'}
                                placeholder="Ingresa tu contraseña"
                                value={password}
                                onChange={(event) => {
                                    setPassword(event.target.value);
                                    setError('');
                                }}
                            />

                            <button
                                type="button"
                                className="password-toggle"
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                {showPassword ? 'Ocultar' : 'Mostrar'}
                            </button>
                        </div>
                    </div>

                    {error && (
                        <p className="login-error">{error}</p>
                    )}

                    <button type="submit" className="login-button">
                        Iniciar sesión
                    </button>
                </form>
            </div>
        </div>
    );
}

export default Login;
