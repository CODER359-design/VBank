import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Coins } from 'lucide-react';
import api from '../api';

export default function Register({ onLogin }) {
  const [form, setForm] = useState({ username: '', email: '', password: '', full_name: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { data } = await api.post('/auth/register', form);
      onLogin(data.user, data.token);
    } catch (err) {
      setError(err.response?.data?.error || 'Помилка реєстрації');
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
          <p className="text-gray-400">Створіть акаунт та отримайте 1000 VCN бонус</p>
        </div>

        <div className="card">
          <h2 className="text-2xl font-bold mb-6 text-center">Реєстрація</h2>
          
          {error && (
            <div className="bg-red-900/30 border border-red-700 text-red-300 px-4 py-3 rounded-lg mb-4">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Повне ім'я</label>
              <input
                type="text"
                value={form.full_name}
                onChange={(e) => setForm({...form, full_name: e.target.value})}
                className="input-field"
                placeholder="Іван Петренко"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Логін</label>
              <input
                type="text"
                value={form.username}
                onChange={(e) => setForm({...form, username: e.target.value})}
                className="input-field"
                placeholder="ivan_petrenko"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({...form, email: e.target.value})}
                className="input-field"
                placeholder="ivan@example.com"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Пароль</label>
              <input
                type="password"
                value={form.password}
                onChange={(e) => setForm({...form, password: e.target.value})}
                className="input-field"
                placeholder="Мінімум 6 символів"
                minLength={6}
                required
              />
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full py-3">
              {loading ? 'Реєструємо...' : 'Зареєструватися'}
            </button>
          </form>

          <p className="text-center text-gray-400 mt-6">
            Вже є акаунт?{' '}
            <Link to="/login" className="text-bank-accent hover:underline">Увійти</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
