import { useState, useEffect } from 'react';
import { RefreshCw, ArrowDown, TrendingUp, TrendingDown } from 'lucide-react';
import api from '../api';

export default function Exchange() {
  const [rates, setRates] = useState(null);
  const [currencies, setCurrencies] = useState({});
  const [accounts, setAccounts] = useState([]);
  const [form, setForm] = useState({ from_account_id: '', from_currency: 'VCN', to_currency: 'VSD', amount: '' });
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const [ratesRes, accRes] = await Promise.all([
        api.get('/exchange/rates'),
        api.get('/accounts')
      ]);
      setRates(ratesRes.data.rates);
      setCurrencies(ratesRes.data.currencies);
      setAccounts(accRes.data);
      if (accRes.data.length > 0) setForm(f => ({ ...f, from_account_id: accRes.data[0].id }));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const refreshRates = async () => {
    try {
      const { data } = await api.get('/exchange/rates');
      setRates(data.rates);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (rates && form.amount && form.from_currency && form.to_currency) {
      const fromRate = rates[form.from_currency];
      const toRate = rates[form.to_currency];
      const amount = Number(form.amount);
      if (amount > 0 && form.from_currency !== form.to_currency) {
        const converted = (amount / fromRate) * toRate;
        const commission = amount * 0.01;
        setPreview({ converted, commission, rate: toRate / fromRate });
      } else {
        setPreview(null);
      }
    } else {
      setPreview(null);
    }
  }, [form.amount, form.from_currency, form.to_currency, rates]);

  const swapCurrencies = () => {
    setForm(f => ({ ...f, from_currency: f.to_currency, to_currency: f.from_currency }));
  };

  const handleExchange = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const { data } = await api.post('/exchange/convert', {
        from_account_id: Number(form.from_account_id),
        from_currency: form.from_currency,
        to_currency: form.to_currency,
        amount: Number(form.amount)
      });
      setSuccess(data.message);
      setForm(f => ({ ...f, amount: '' }));
      setPreview(null);
      loadData();
    } catch (err) {
      setError(err.response?.data?.error || 'Помилка обміну');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-slide-up">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Обмін валют</h1>
          <p className="text-gray-500 text-sm mt-1">Обмінюйте між 6 віртуальними валютами</p>
        </div>
        <button onClick={refreshRates} className="btn-secondary flex items-center gap-2 !py-2 !px-4 text-sm">
          <RefreshCw className="w-4 h-4" /> Оновити курси
        </button>
      </div>

      {error && <div className="bg-red-900/20 border border-red-800/30 text-red-300 px-4 py-3 rounded-xl text-sm">{error}</div>}
      {success && <div className="bg-emerald-900/20 border border-emerald-800/30 text-emerald-300 px-4 py-3 rounded-xl text-sm">{success}</div>}

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Exchange Form */}
        <div className="card">
          <h3 className="font-semibold mb-6">Конвертація</h3>
          <form onSubmit={handleExchange} className="space-y-5">
            <div>
              <label className="block text-sm text-gray-400 mb-1.5">З рахунку</label>
              <select value={form.from_account_id} onChange={(e) => setForm({...form, from_account_id: e.target.value})} className="input-field" required>
                {accounts.map(acc => (
                  <option key={acc.id} value={acc.id}>{acc.account_number} — {acc.balance.toFixed(2)} VCN</option>
                ))}
              </select>
            </div>

            {/* From Currency */}
            <div className="relative">
              <label className="block text-sm text-gray-400 mb-1.5">Віддаю</label>
              <div className="flex gap-2">
                <select value={form.from_currency} onChange={(e) => setForm({...form, from_currency: e.target.value})} className="input-field w-1/3">
                  {Object.keys(currencies).map(c => (
                    <option key={c} value={c}>{currencies[c]?.flag} {c}</option>
                  ))}
                </select>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={form.amount}
                  onChange={(e) => setForm({...form, amount: e.target.value})}
                  className="input-field flex-1"
                  placeholder="0.00"
                  required
                />
              </div>
            </div>

            {/* Swap Button */}
            <div className="flex justify-center">
              <button type="button" onClick={swapCurrencies} className="p-3 rounded-xl bg-gray-800/50 hover:bg-gray-700/50 border border-gray-700/30 transition-all hover:scale-110">
                <ArrowDown className="w-5 h-5 text-blue-400" />
              </button>
            </div>

            {/* To Currency */}
            <div>
              <label className="block text-sm text-gray-400 mb-1.5">Отримую</label>
              <div className="flex gap-2">
                <select value={form.to_currency} onChange={(e) => setForm({...form, to_currency: e.target.value})} className="input-field w-1/3">
                  {Object.keys(currencies).filter(c => c !== form.from_currency).map(c => (
                    <option key={c} value={c}>{currencies[c]?.flag} {c}</option>
                  ))}
                </select>
                <div className="input-field flex-1 flex items-center text-emerald-400 font-mono font-semibold">
                  {preview ? preview.converted.toFixed(4) : '0.00'}
                </div>
              </div>
            </div>

            {/* Preview */}
            {preview && (
              <div className="bg-gray-800/30 rounded-xl p-4 space-y-2 text-sm border border-gray-700/30">
                <div className="flex justify-between">
                  <span className="text-gray-400">Курс</span>
                  <span className="text-white font-mono">1 {form.from_currency} = {preview.rate.toFixed(4)} {form.to_currency}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Комісія (1%)</span>
                  <span className="text-orange-400 font-mono">{preview.commission.toFixed(2)} {form.from_currency}</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-gray-700/30">
                  <span className="text-gray-400 font-medium">Отримаєте</span>
                  <span className="text-emerald-400 font-mono font-semibold">{preview.converted.toFixed(4)} {form.to_currency}</span>
                </div>
              </div>
            )}

            <button type="submit" className="btn-primary w-full py-3">
              Обміняти
            </button>
          </form>
        </div>

        {/* Rates Table */}
        <div className="card">
          <h3 className="font-semibold mb-6">Курси валют</h3>
          <div className="space-y-3">
            {rates && Object.entries(rates).filter(([k]) => k !== 'VCN').map(([currency, rate]) => {
              const info = currencies[currency];
              const change = (Math.random() - 0.5) * 4;
              return (
                <div key={currency} className="flex items-center justify-between p-4 rounded-xl bg-gray-800/30 border border-gray-700/20 hover:border-gray-600/30 transition-all">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{info?.flag}</span>
                    <div>
                      <p className="font-medium text-white">{currency}</p>
                      <p className="text-xs text-gray-500">{info?.name}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-mono font-semibold text-white">{rate.toFixed(4)}</p>
                    <p className={`text-xs flex items-center gap-1 justify-end ${change > 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                      {change > 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                      {change > 0 ? '+' : ''}{change.toFixed(2)}%
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
          <p className="text-xs text-gray-600 mt-4 text-center">Курси оновлюються щосекунди • 1 VCN = базова валюта</p>
        </div>
      </div>
    </div>
  );
}
