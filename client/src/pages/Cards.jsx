import { useState, useEffect } from 'react';
import { CreditCard, Plus } from 'lucide-react';
import api from '../api';

export default function Cards() {
  const [accounts, setAccounts] = useState([]);
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const accRes = await api.get('/accounts');
      setAccounts(accRes.data);
      
      const allCards = [];
      for (const acc of accRes.data) {
        const cardsRes = await api.get(`/accounts/${acc.id}/cards`);
        allCards.push(...cardsRes.data.map(c => ({ ...c, account_number: acc.account_number, account_balance: acc.balance })));
      }
      setCards(allCards);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const issueCard = async (accountId) => {
    setError('');
    setSuccess('');
    try {
      await api.post(`/accounts/${accountId}/card`);
      setSuccess('Картку випущено!');
      loadData();
    } catch (err) {
      setError(err.response?.data?.error || 'Помилка випуску картки');
    }
  };

  const formatCardNumber = (num) => {
    return num.replace(/(.{4})/g, '$1 ').trim();
  };

  if (loading) {
    return <div className="flex items-center justify-center h-64"><div className="text-gray-400">Завантаження...</div></div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Віртуальні картки</h1>
        <p className="text-gray-400">Керуйте вашими картками</p>
      </div>

      {error && <div className="bg-red-900/30 border border-red-700 text-red-300 px-4 py-3 rounded-lg">{error}</div>}
      {success && <div className="bg-green-900/30 border border-green-700 text-green-300 px-4 py-3 rounded-lg">{success}</div>}

      {/* Issue Card */}
      <div className="card">
        <h3 className="font-bold mb-3">Випустити нову картку</h3>
        <div className="flex flex-wrap gap-3">
          {accounts.map(acc => (
            <button key={acc.id} onClick={() => issueCard(acc.id)} className="btn-secondary flex items-center gap-2 text-sm">
              <Plus className="w-4 h-4" />
              {acc.account_number}
            </button>
          ))}
        </div>
      </div>

      {/* Cards Grid */}
      {cards.length === 0 ? (
        <div className="card text-center py-12">
          <CreditCard className="w-12 h-12 mx-auto mb-4 text-gray-600" />
          <p className="text-gray-500">У вас немає карток. Випустіть першу!</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {cards.map(card => (
            <div key={card.id} className="relative overflow-hidden rounded-2xl p-6 h-48 bg-gradient-to-br from-bank-primary via-bank-secondary to-bank-accent shadow-2xl">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16"></div>
              <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full -ml-12 -mb-12"></div>
              
              <div className="relative h-full flex flex-col justify-between">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-xs text-gray-300 uppercase">{card.card_type === 'debit' ? 'Дебетова' : 'Кредитна'}</p>
                    <p className="text-xs text-gray-400 mt-1">{card.account_number}</p>
                  </div>
                  <span className="text-bank-gold font-bold text-lg">VBank</span>
                </div>

                <div>
                  <p className="font-mono text-xl tracking-wider">{formatCardNumber(card.card_number)}</p>
                </div>

                <div className="flex justify-between items-end">
                  <div>
                    <p className="text-xs text-gray-400">VALID THRU</p>
                    <p className="font-mono">{card.expiry_date}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">CVV</p>
                    <p className="font-mono">{card.cvv}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-400">БАЛАНС</p>
                    <p className="font-bold text-bank-gold">{card.account_balance.toFixed(2)} VCN</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
