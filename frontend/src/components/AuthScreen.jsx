import { useState } from 'react';
import { login, register } from '../api/auth';

export default function AuthScreen({ onAuth, notice }) {
  const [mode, setMode]       = useState('login'); // 'login' | 'register'
  const [form, setForm]       = useState({ name: '', email: '', password: '' });
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);

  const isLogin = mode === 'login';

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.email || !form.password) return setError('Email y contraseña son requeridos.');
    if (!isLogin && !form.name.trim()) return setError('El nombre es requerido.');
    if (form.password.length < 6) return setError('La contraseña debe tener al menos 6 caracteres.');

    setLoading(true);
    try {
      const res = isLogin
        ? await login({ email: form.email, password: form.password })
        : await register({ name: form.name, email: form.email, password: form.password });

      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user',  JSON.stringify(res.data.user));
      onAuth(res.data.user);
    } catch (err) {
      setError(err.response?.data?.message || 'Ocurrió un error. Intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  const switchMode = () => {
    setMode(isLogin ? 'register' : 'login');
    setError('');
    setForm({ name: '', email: '', password: '' });
  };

  return (
    <div className="auth-screen">
      <div className="auth-card">
        {/* Logo / título */}
        <div className="auth-logo">
          <img src="/icon.png" alt="Bee Logbook" className="auth-logo-img" />
          <h1 className="auth-app-name">Bee Logbook</h1>
          <p className="auth-app-sub">Registra lo que importa</p>
        </div>

        {/* Tabs */}
        <div className="auth-tabs">
          <button
            className={`auth-tab ${isLogin ? 'active' : ''}`}
            onClick={() => switchMode()}
            type="button"
          >
            Iniciar sesión
          </button>
          <button
            className={`auth-tab ${!isLogin ? 'active' : ''}`}
            onClick={() => switchMode()}
            type="button"
          >
            Registrarse
          </button>
        </div>

        {/* Formulario */}
        <form className="auth-form" onSubmit={handleSubmit}>
          {!error && notice && <p className="auth-error">{notice}</p>}
          {error && <p className="auth-error">{error}</p>}

          {!isLogin && (
            <div className="auth-field">
              <label>Nombre</label>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Tu nombre"
                autoComplete="name"
              />
            </div>
          )}

          <div className="auth-field">
            <label>Email</label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="correo@ejemplo.com"
              autoComplete="email"
            />
          </div>

          <div className="auth-field">
            <label>Contraseña</label>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Mínimo 6 caracteres"
              autoComplete={isLogin ? 'current-password' : 'new-password'}
            />
          </div>

          <button type="submit" className="auth-submit" disabled={loading}>
            {loading ? 'Cargando...' : isLogin ? 'Entrar' : 'Crear cuenta'}
          </button>
        </form>

        <p className="auth-switch">
          {isLogin ? '¿No tienes cuenta?' : '¿Ya tienes cuenta?'}{' '}
          <button type="button" className="auth-switch-btn" onClick={switchMode}>
            {isLogin ? 'Regístrate' : 'Inicia sesión'}
          </button>
        </p>
      </div>
    </div>
  );
}
