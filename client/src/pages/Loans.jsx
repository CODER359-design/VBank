import { useState, useEffect } from 'react';
import { Landmark, Plus, CreditCard } from 'lucide-react';
import api from '../api';

export default function Loans() {
  const [loans, setLoans] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ account_id: '', amount: '', term_months: 12 });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const [loansRes, accRes] = await Promise.all([
        api.get('/loans'),
        api.get('/accounts')
      ]);
      setLoans(loansRes.data);
      setAccounts(accRes.data.filter(a => a.account_type === 'checking'));
      if (accRes.data.length > 0) setForm(f => ({ ...f, account_id: accRes.data[0].id }));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleTakeLoan = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const { data } = await api.post('/loans', {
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

  const handlePay = async (loanId) => {
    try {
      const { data } = await api.post(`/loans/${loanId}/pay`);
      setSuccess(data.message);
      loadData();
    } catch (err) {
      setError(err.response?.data?.error || 'Помилка платежу');
    }
  };

  const rates = { 3: 5, 6: 8, 12: 12, 24: 15, 36: 18 };

  if (loading) {
    return <div className="flex items-center justify-center h-64"><div className="text-gray-400">Завантаження...</div></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold mb-2">Кредити</h1>
          <p className="text-gray-400">Управління кредитами</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary flex items-center gap-2">
          <Plus className="w-5 h-5" /> Взяти кредит
        </button>
      </div>

      {error && <div className="bg-red-900/30 border border-red-700 text-red-300 px-4 py-3 rounded-lg">{error}</div>}
      {success && <div className="bg-green-900/30 border border-green-700 text-green-300 px-4 py-3 rounded-lg">{success}</div>}

      {/* New Loan Form */}
      {showForm && (
        <div className="card max-w-lg">
          <h3 className="text-lg font-bold mb-4">Оформлення кредиту</h3>
          <form onSubmit={handleTakeLoan} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Рахунок зарахування</label>
              <select value={form.account_id} onChange={(e) => setForm({...form, account_id: e.target.value})} className="input-field" required>
                {accounts.map(acc => (
                  <option key={acc.id} value={acc.id}>{acc.account_number} — {acc.balance.toFixed(2)} VCN</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Сума (100 - 100,000 VCN)</label>
              <input type="number" min="100" max="100000" value={form.amount} onChange={(e) => setForm({...form, amount: e.target.value})} className="input-field" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Термін</label>
              <select value={form.term_months} onChange={(e) => setForm({...form, term_months: e.target.value})} className="input-field">
                <option value="3">3 місяці — 5% річних</option>
                <option value="6">6 місяців — 8% річних</option>
                <option value="12">12 місяців — 12% річних</option>
                <option value="24">24 місяці — 15% річних</option>
                <option value="36">36 місяців — 18% річних</option>
              </select>
            </div>

            {form.amount && (
              <div className="bg-gray-800 rounded-lg p-4 text-sm">
                <p className="text-gray-400">Ставка: <span className="text-white">{rates[form.term_months]}% річних</span></p>
                <p className="text-gray-400 mt-1">Орієнтовний щомісячний платіж: <span className="text-white">
                  {(() => {
                    const r = rates[form.term_months] / 100 / 12;
                    const n = Number(form.term_months);
                    const p = Number(form.amount);
                    const mp = p * (r * Math.pow(1+r, n)) / (Math.pow(1+r, n) - 1);
                    return isNaN(mp) ? '—' : mp.toFixed(2) + ' VCN';
                  })()}
                </span></p>
              </div>
            )}

            <div className="flex gap-3">
              <button type="submit" className="btn-primary flex-1">Оформити</button>
              <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">Скасувати</button>
            </div>
          </form>
        </div>
      )}

      {/* Loans List */}
      {loans.length === 0 ? (
        <div className="card text-center py-12">
          <Landmark className="w-12 h-12 mx-auto mb-4 text-gray-600" />
          <p className="text-gray-500">У вас немає кредитів</p>
        </div>
      ) : (
        <div className="space-y-4">
          {loans.map(loan => (
            <div key={loan.id} className="card">
              <div className="flex justify-between items-start">
                <div>
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${loan.status === 'active' ? 'bg-yellow-900/30 text-yellow-300' : 'bg-green-900/30 text-green-300'}`}>
                      {loan.status === 'active' ? 'Активний' : 'Погашено'}
                    </span>
                    <span className="text-sm text-gray-500">#{loan.id}</span>
                  </div>
                  <p className="text-sm text-gray-400 mt-2">Сума кредиту: <span className="text-white">{loan.principal.toFixed(2)} VCN</span></p>
                  <p className="text-sm text-gray-400">Ставка: <span className="text-white">{loan.interest_rate}% річних</span></p>
                  <p className="text-sm text-gray-400">Залишок: <span className="text-white font-bold">{loan.remaining_amount.toFixed(2)} VCN</span></p>
                  <p className="text-sm text-gray-400">Платіж: <span className="text-white">{loan.monthly_payment.toFixed(2)} VCN/міс</span></p>
                  <p className="text-sm text-gray-400">Сплачено: {loan.months_paid} / {loan.term_months} міс.</p>
                </div>
                {loan.status === 'active' && (
                  <button onClick={() => handlePay(loan.id)} className="btn-primary text-sm py-2 px-4">
                    Сплатити
                  </button>
                )}
              </div>
              {/* Progress bar */}
              <div className="mt-4">
                <div className="w-full bg-gray-800 rounded-full h-2">
                  <div className="bg-bank-accent h-2 rounded-full transition-all" style={{ width: `${(loan.months_paid / loan.term_months) * 100}%` }}></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
