import { useState, useEffect } from 'react';
import { PiggyBank, Plus } from 'lucide-react';
import api from '../api';

export default function Deposits() {
  const [deposits, setDeposits] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ account_id: '', amount: '', term_months: 6 });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const [depRes, accRes] = await Promise.all([
        api.get('/deposits'),
        api.get('/accounts')
      ]);
      setDeposits(depRes.data);
      setAccounts(accRes.data);
      if (accRes.data.length > 0) setForm(f => ({ ...f, account_id: accRes.data[0].id }));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpen = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const { data } = await api.post('/deposits', {
        account_id: Number(form.account_id),
        amount: Number(form.amount),
        term_months: Number(form.term_months)
      });
      setSuccess(data.message);
      setShowForm(false);
      loadData();
    } catch (err) {
      setError(err.response?.data?.error || 'Помилка');
    }
  };

  const handleClose = async (depositId) => {
    if (!confirm('Дострокове закриття депозиту призведе до втрати частини відсотків. Продовжити?')) return;
    try {
      const { data } = await api.post(`/deposits/${depositId}/close`);
      setSuccess(data.message);
      loadData();
    } catch (err) {
      setError(err.response?.data?.error || 'Помилка');
    }
  };

  const rates = { 3: 3, 6: 5, 12: 8, 24: 11 };

  if (loading) {
    return <div className="flex items-center justify-center h-64"><div className="text-gray-400">Завантаження...</div></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold mb-2">Депозити</h1>
          <p className="text-gray-400">Примножуйте ваші кошти</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary flex items-center gap-2">
          <Plus className="w-5 h-5" /> Відкрити депозит
        </button>
      </div>

      {error && <div className="bg-red-900/30 border border-red-700 text-red-300 px-4 py-3 rounded-lg">{error}</div>}
      {success && <div className="bg-green-900/30 border border-green-700 text-green-300 px-4 py-3 rounded-lg">{success}</div>}

      {showForm && (
        <div className="card max-w-lg">
          <h3 className="text-lg font-bold mb-4">Відкриття депозиту</h3>
          <form onSubmit={handleOpen} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">З рахунку</label>
              <select value={form.account_id} onChange={(e) => setForm({...form, account_id: e.target.value})} className="input-field" required>
                {accounts.map(acc => (
                  <option key={acc.id} value={acc.id}>{acc.account_number} — {acc.balance.toFixed(2)} VCN</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Сума (мін. 50 VCN)</label>
              <input type="number" min="50" value={form.amount} onChange={(e) => setForm({...form, amount: e.target.value})} className="input-field" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Термін</label>
              <select value={form.term_months} onChange={(e) => setForm({...form, term_months: e.target.value})} className="input-field">
                <option value="3">3 місяці — 3% річних</option>
                <option value="6">6 місяців — 5% річних</option>
                <option value="12">12 місяців — 8% річних</option>
                <option value="24">24 місяці — 11% річних</option>
              </select>
            </div>

            {form.amount && (
              <div className="bg-gray-800 rounded-lg p-4 text-sm">
                <p className="text-gray-400">Ставка: <span className="text-white">{rates[form.term_months]}% річних</span></p>
                <p className="text-gray-400 mt-1">Прибуток за термін: <span className="text-green-400">
                  ~{(Number(form.amount) * rates[form.term_months] / 100 * Number(form.term_months) / 12).toFixed(2)} VCN
                </span></p>
              </div>
            )}

            <div className="flex gap-3">
              <button type="submit" className="btn-primary flex-1">Відкрити</button>
              <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">Скасувати</button>
            </div>
          </form>
        </div>
      )}

      {deposits.length === 0 ? (
        <div className="card text-center py-12">
          <PiggyBank className="w-12 h-12 mx-auto mb-4 text-gray-600" />
          <p className="text-gray-500">У вас немає депозитів</p>
        </div>
      ) : (
        <div className="space-y-4">
          {deposits.map(dep => (
            <div key={dep.id} className="card">
              <div className="flex justify-between items-start">
                <div>
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      dep.status === 'active' ? 'bg-green-900/30 text-green-300' : 
                      dep.status === 'matured' ? 'bg-blue-900/30 text-blue-300' : 'bg-gray-700 text-gray-300'
                    }`}>
                      {dep.status === 'active' ? 'Активний' : dep.status === 'matured' ? 'Завершений' : 'Закритий'}
                    </span>
                  </div>
                  <p className="text-sm text-gray-400 mt-2">Внесок: <span className="text-white">{dep.principal.toFixed(2)} VCN</span></p>
                  <p className="text-sm text-gray-400">Ставка: <span className="text-white">{dep.interest_rate}% річних</span></p>
                  <p className="text-sm text-gray-400">Поточна сума: <span className="text-green-400 font-bold">{dep.current_amount.toFixed(2)} VCN</span></p>
                  <p className="text-sm text-gray-400">Прогрес: {dep.months_elapsed} / {dep.term_months} міс.</p>
                </div>
                {dep.status === 'active' && (
                  <button onClick={() => handleClose(dep.id)} className="btn-danger text-sm py-2 px-4">
                    Закрити
                  </button>
                )}
              </div>
              <div className="mt-4">
                <div className="w-full bg-gray-800 rounded-full h-2">
                  <div className="bg-green-500 h-2 rounded-full transition-all" style={{ width: `${(dep.months_elapsed / dep.term_months) * 100}%` }}></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
