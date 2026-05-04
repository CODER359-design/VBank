import { useState, useEffect } from 'react';
import { ArrowLeftRight, Search, Send } from 'lucide-react';
import api from '../api';

export default function Transfers() {
  const [accounts, setAccounts] = useState([]);
  const [mode, setMode] = useState('external');
  const [form, setForm] = useState({ from_account_id: '', to_account_id: '', to_account_number: '', amount: '', description: '' });
  const [recipient, setRecipient] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/accounts').then(res => {
      setAccounts(res.data);
      if (res.data.length > 0) setForm(f => ({ ...f, from_account_id: res.data[0].id }));
    });
  }, []);

  const searchRecipient = async () => {
    if (!form.to_account_number) return;
    try {
      const { data } = await api.get(`/transfers/search-recipient?account_number=${form.to_account_number}`);
      setRecipient(data);
      setError('');
    } catch {
      setRecipient(null);
      setError('Рахунок не знайдено');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const endpoint = mode === 'internal' ? '/transfers/internal' : '/transfers/external';
      const payload = mode === 'internal' 
        ? { from_account_id: Number(form.from_account_id), to_account_id: Number(form.to_account_id), amount: Number(form.amount), description: form.description }
        : { from_account_id: Number(form.from_account_id), to_account_number: form.to_account_number, amount: Number(form.amount), description: form.description };
      
      const { data } = await api.post(endpoint, payload);
      setSuccess(data.message);
      setForm(f => ({ ...f, amount: '', description: '', to_account_number: '' }));
      setRecipient(null);
      // Refresh accounts
      const accRes = await api.get('/accounts');
      setAccounts(accRes.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Помилка переказу');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold mb-2">Перекази</h1>
        <p className="text-gray-400">Переказуйте кошти між рахунками</p>
      </div>

      {/* Mode Toggle */}
      <div className="flex gap-2">
        <button
          onClick={() => setMode('external')}
          className={`px-4 py-2 rounded-lg font-medium transition-all ${mode === 'external' ? 'bg-bank-accent text-white' : 'bg-gray-800 text-gray-400'}`}
        >
          Іншому користувачу
        </button>
        <button
          onClick={() => setMode('internal')}
          className={`px-4 py-2 rounded-lg font-medium transition-all ${mode === 'internal' ? 'bg-bank-accent text-white' : 'bg-gray-800 text-gray-400'}`}
        >
          Між своїми рахунками
        </button>
      </div>

      <div className="card max-w-lg">
        {error && <div className="bg-red-900/30 border border-red-700 text-red-300 px-4 py-3 rounded-lg mb-4">{error}</div>}
        {success && <div className="bg-green-900/30 border border-green-700 text-green-300 px-4 py-3 rounded-lg mb-4">{success}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* From Account */}
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">З рахунку</label>
            <select
              value={form.from_account_id}
              onChange={(e) => setForm({...form, from_account_id: e.target.value})}
              className="input-field"
              required
            >
              {accounts.map(acc => (
                <option key={acc.id} value={acc.id}>
                  {acc.account_number} — {acc.balance.toFixed(2)} VCN ({acc.account_type === 'checking' ? 'Поточний' : 'Ощадний'})
                </option>
              ))}
            </select>
          </div>

          {/* To */}
          {mode === 'external' ? (
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Номер рахунку отримувача</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={form.to_account_number}
                  onChange={(e) => { setForm({...form, to_account_number: e.target.value}); setRecipient(null); }}
                  className="input-field flex-1"
                  placeholder="VB1234567890"
                  required
                />
                <button type="button" onClick={searchRecipient} className="btn-secondary px-3">
                  <Search className="w-5 h-5" />
                </button>
              </div>
              {recipient && (
                <p className="text-green-400 text-sm mt-2">Отримувач: {recipient.full_name}</p>
              )}
            </div>
          ) : (
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">На рахунок</label>
              <select
                value={form.to_account_id}
                onChange={(e) => setForm({...form, to_account_id: e.target.value})}
                className="input-field"
                required
              >
                <option value="">Оберіть рахунок</option>
                {accounts.filter(a => a.id !== Number(form.from_account_id)).map(acc => (
                  <option key={acc.id} value={acc.id}>
                    {acc.account_number} — {acc.balance.toFixed(2)} VCN
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Amount */}
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">Сума (VCN)</label>
            <input
              type="number"
              step="0.01"
              min="0.01"
              value={form.amount}
              onChange={(e) => setForm({...form, amount: e.target.value})}
              className="input-field"
              placeholder="100.00"
              required
            />
            {mode === 'external' && <p className="text-xs text-gray-500 mt-1">Комісія: 0.5%</p>}
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">Призначення (опціонально)</label>
            <input
              type="text"
              value={form.description}
              onChange={(e) => setForm({...form, description: e.target.value})}
              className="input-field"
              placeholder="За послуги..."
            />
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full py-3 flex items-center justify-center gap-2">
            <Send className="w-5 h-5" />
            {loading ? 'Переказуємо...' : 'Переказати'}
          </button>
        </form>
      </div>
    </div>
  );
}
