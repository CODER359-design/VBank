import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Coins, Eye, EyeOff } from 'lucide-react';
import api from '../api';

export default function Login({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { data } = await api.post('/auth/login', { username, password });
      onLogin(data.user, data.token);
    } catch (err) {
      setError(err.response?.data?.error || 'Помилка входу');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-bank-dark p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Coins className="w-12 h-12 text-bank-gold" />
            <h1 className="text-4xl font-bold bg-gradient-to-r from-bank-gold to-yellow-300 bg-clip-text text-transparent">
              VBank
            </h1>
          </div>
          <p className="text-gray-400">Віртуальний банк нового покоління</p>
        </div>

        <div className="card">
          <h2 className="text-2xl font-bold mb-6 text-center">Вхід</h2>
          
          {error && (
            <div className="bg-red-900/30 border border-red-700 text-red-300 px-4 py-3 rounded-lg mb-4">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Логін</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="input-field"
                placeholder="Введіть логін"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Пароль</label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-field pr-12"
                  placeholder="Введіть пароль"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300"
                >
                  {showPass ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full py-3">
              {loading ? 'Входимо...' : 'Увійти'}
            </button>
          </form>

          <p className="text-center text-gray-400 mt-6">
            Немає акаунту?{' '}
            <Link to="/register" className="text-bank-accent hover:underline">Зареєструватися</Link>
          </p>
        </div>

        <p className="text-center text-gray-600 text-sm mt-4">
          Адмін: admin / admin123
        </p>
      </div>
    </div>
  );
}
