import { useState, useEffect } from 'react';
import { ArrowLeftRight, TrendingUp, TrendingDown, ArrowUpRight, ArrowDownLeft } from 'lucide-react';
import api from '../api';

export default function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/accounts/user/all-transactions?limit=100').then(res => {
      setTransactions(res.data);
      setLoading(false);
    });
  }, []);

  const getIcon = (tx) => {
    switch (tx.transaction_type) {
      case 'transfer':
      case 'internal_transfer': return <ArrowLeftRight className="w-5 h-5 text-blue-400" />;
      case 'loan_disbursement':
      case 'bonus':
      case 'emission':
      case 'deposit_matured': return <TrendingUp className="w-5 h-5 text-green-400" />;
      case 'loan_payment':
      case 'deposit_open':
      case 'commission': return <TrendingDown className="w-5 h-5 text-red-400" />;
      default: return <ArrowLeftRight className="w-5 h-5 text-gray-400" />;
    }
  };

  const getTypeLabel = (type) => {
    const labels = {
      transfer: 'Переказ',
      internal_transfer: 'Внутрішній переказ',
      loan_disbursement: 'Видача кредиту',
      loan_payment: 'Платіж по кредиту',
      deposit_open: 'Відкриття депозиту',
      deposit_matured: 'Завершення депозиту',
      deposit_close: 'Закриття депозиту',
      commission: 'Комісія',
      bonus: 'Бонус',
      emission: 'Емісія',
    };
    return labels[type] || type;
  };

  if (loading) {
    return <div className="flex items-center justify-center h-64"><div className="text-gray-400">Завантаження...</div></div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Історія транзакцій</h1>
        <p className="text-gray-400">Всі операції по вашим рахункам</p>
      </div>

      {transactions.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-gray-500 text-lg">Транзакцій поки немає</p>
        </div>
      ) : (
        <div className="space-y-2">
          {transactions.map(tx => (
            <div key={tx.id} className="card flex items-center justify-between py-4">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center">
                  {getIcon(tx)}
                </div>
                <div>
                  <p className="font-medium">{tx.description || getTypeLabel(tx.transaction_type)}</p>
                  <div className="flex gap-3 text-xs text-gray-500 mt-1">
                    <span>{getTypeLabel(tx.transaction_type)}</span>
                    <span>{new Date(tx.created_at).toLocaleString('uk-UA')}</span>
                  </div>
                  {tx.from_user_name && <p className="text-xs text-gray-500">Від: {tx.from_user_name}</p>}
                  {tx.to_user_name && <p className="text-xs text-gray-500">Кому: {tx.to_user_name}</p>}
                </div>
              </div>
              <div className="text-right">
                <span className={`font-mono font-bold text-lg ${
                  ['loan_payment', 'deposit_open', 'commission', 'transfer'].includes(tx.transaction_type) && tx.from_account_id
                    ? 'text-red-400' : 'text-green-400'
                }`}>
                  {['loan_payment', 'deposit_open', 'commission'].includes(tx.transaction_type) || (tx.from_account_id && !tx.to_account_id) ? '-' : '+'}
                  {tx.amount.toFixed(2)}
                </span>
                <p className="text-xs text-bank-gold">VCN</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
