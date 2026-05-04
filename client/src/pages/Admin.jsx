import { useState, useEffect } from 'react';
import { Shield, Users, BarChart3, Banknote, Lock, Unlock } from 'lucide-react';
import api from '../api';

export default function Admin() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [tab, setTab] = useState('stats');
  const [emitForm, setEmitForm] = useState({ account_number: '', amount: '', description: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const [statsRes, usersRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/users')
      ]);
      setStats(statsRes.data);
      setUsers(usersRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleEmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const { data } = await api.post('/admin/emit', {
        account_number: emitForm.account_number,
        amount: Number(emitForm.amount),
        description: emitForm.description
      });
      setSuccess(data.message);
      setEmitForm({ account_number: '', amount: '', description: '' });
      loadData();
    } catch (err) {
      setError(err.response?.data?.error || 'Помилка');
    }
  };

  const toggleBlock = async (userId) => {
    try {
      const { data } = await api.post(`/admin/users/${userId}/toggle-block`);
      setSuccess(data.message);
      loadData();
    } catch (err) {
      setError(err.response?.data?.error || 'Помилка');
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center h-64"><div className="text-gray-400">Завантаження...</div></div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2 flex items-center gap-3">
          <Shield className="w-8 h-8 text-bank-gold" /> Адмін-панель
        </h1>
        <p className="text-gray-400">Управління банком</p>
      </div>

      {error && <div className="bg-red-900/30 border border-red-700 text-red-300 px-4 py-3 rounded-lg">{error}</div>}
      {success && <div className="bg-green-900/30 border border-green-700 text-green-300 px-4 py-3 rounded-lg">{success}</div>}

      {/* Tabs */}
      <div className="flex gap-2">
        <button onClick={() => setTab('stats')} className={`px-4 py-2 rounded-lg font-medium transition-all ${tab === 'stats' ? 'bg-bank-accent text-white' : 'bg-gray-800 text-gray-400'}`}>
          <BarChart3 className="w-4 h-4 inline mr-2" />Статистика
        </button>
        <button onClick={() => setTab('users')} className={`px-4 py-2 rounded-lg font-medium transition-all ${tab === 'users' ? 'bg-bank-accent text-white' : 'bg-gray-800 text-gray-400'}`}>
          <Users className="w-4 h-4 inline mr-2" />Користувачі
        </button>
        <button onClick={() => setTab('emit')} className={`px-4 py-2 rounded-lg font-medium transition-all ${tab === 'emit' ? 'bg-bank-accent text-white' : 'bg-gray-800 text-gray-400'}`}>
          <Banknote className="w-4 h-4 inline mr-2" />Емісія
        </button>
      </div>

      {/* Stats Tab */}
      {tab === 'stats' && stats && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="card text-center">
              <p className="text-3xl font-bold text-bank-accent">{stats.totalUsers}</p>
              <p className="text-sm text-gray-400 mt-1">Користувачів</p>
            </div>
            <div className="card text-center">
              <p className="text-3xl font-bold text-green-400">{stats.totalBalance.toLocaleString('uk-UA', {minimumFractionDigits: 0})}</p>
              <p className="text-sm text-gray-400 mt-1">Всього VCN в обігу</p>
            </div>
            <div className="card text-center">
              <p className="text-3xl font-bold text-orange-400">{stats.activeLoans}</p>
              <p className="text-sm text-gray-400 mt-1">Активних кредитів</p>
            </div>
            <div className="card text-center">
              <p className="text-3xl font-bold text-blue-400">{stats.activeDeposits}</p>
              <p className="text-sm text-gray-400 mt-1">Активних депозитів</p>
            </div>
          </div>

          <div className="card">
            <h3 className="font-bold mb-3">Детальна статистика</h3>
            <div className="grid md:grid-cols-2 gap-4 text-sm">
              <p className="text-gray-400">Рахунків: <span className="text-white">{stats.totalAccounts}</span></p>
              <p className="text-gray-400">Транзакцій: <span className="text-white">{stats.totalTransactions}</span></p>
              <p className="text-gray-400">Сума кредитів: <span className="text-white">{stats.totalLoanAmount.toFixed(2)} VCN</span></p>
              <p className="text-gray-400">Сума депозитів: <span className="text-white">{stats.totalDepositAmount.toFixed(2)} VCN</span></p>
            </div>
          </div>

          <div className="card">
            <h3 className="font-bold mb-3">Останні транзакції (системні)</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-gray-400 border-b border-gray-800">
                    <th className="text-left py-2">ID</th>
                    <th className="text-left py-2">Тип</th>
                    <th className="text-left py-2">Сума</th>
                    <th className="text-left py-2">Дата</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.recentTransactions.slice(0, 10).map(tx => (
                    <tr key={tx.id} className="border-b border-gray-800/50">
                      <td className="py-2">{tx.id}</td>
                      <td className="py-2">{tx.transaction_type}</td>
                      <td className="py-2 font-mono">{tx.amount.toFixed(2)} VCN</td>
                      <td className="py-2 text-gray-500">{new Date(tx.created_at).toLocaleString('uk-UA')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Users Tab */}
      {tab === 'users' && (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-gray-400 border-b border-gray-800">
                <th className="text-left py-3">Ім'я</th>
                <th className="text-left py-3">Логін</th>
                <th className="text-left py-3">Баланс</th>
                <th className="text-left py-3">Статус</th>
                <th className="text-left py-3">Дії</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id} className="border-b border-gray-800/50">
                  <td className="py-3">{u.full_name}</td>
                  <td className="py-3 text-gray-400">@{u.username}</td>
                  <td className="py-3 font-mono">{u.total_balance.toFixed(2)} VCN</td>
                  <td className="py-3">
                    {u.is_admin ? (
                      <span className="px-2 py-1 bg-bank-gold/20 text-bank-gold rounded text-xs">Адмін</span>
                    ) : u.is_blocked ? (
                      <span className="px-2 py-1 bg-red-900/30 text-red-300 rounded text-xs">Заблокований</span>
                    ) : (
                      <span className="px-2 py-1 bg-green-900/30 text-green-300 rounded text-xs">Активний</span>
                    )}
                  </td>
                  <td className="py-3">
                    {!u.is_admin && (
                      <button onClick={() => toggleBlock(u.id)} className={`flex items-center gap-1 text-xs px-2 py-1 rounded ${u.is_blocked ? 'text-green-400 hover:bg-green-900/20' : 'text-red-400 hover:bg-red-900/20'}`}>
                        {u.is_blocked ? <><Unlock className="w-3 h-3" /> Розблокувати</> : <><Lock className="w-3 h-3" /> Заблокувати</>}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Emit Tab */}
      {tab === 'emit' && (
        <div className="card max-w-lg">
          <h3 className="text-lg font-bold mb-4">Емісія віртуальної валюти</h3>
          <p className="text-gray-400 text-sm mb-4">Зарахування VCN на будь-який рахунок в системі</p>
          <form onSubmit={handleEmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Номер рахунку</label>
              <input
                type="text"
                value={emitForm.account_number}
                onChange={(e) => setEmitForm({...emitForm, account_number: e.target.value})}
                className="input-field"
                placeholder="VB1234567890"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Сума (VCN)</label>
              <input
                type="number"
                min="1"
                max="1000000"
                value={emitForm.amount}
                onChange={(e) => setEmitForm({...emitForm, amount: e.target.value})}
                className="input-field"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Призначення</label>
              <input
                type="text"
                value={emitForm.description}
                onChange={(e) => setEmitForm({...emitForm, description: e.target.value})}
                className="input-field"
                placeholder="Емісія валюти"
              />
            </div>
            <button type="submit" className="btn-primary w-full py-3">Зарахувати</button>
          </form>
        </div>
      )}
    </div>
  );
}
