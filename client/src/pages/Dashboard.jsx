import { useState, useEffect } from 'react';
import { 
  Wallet, TrendingUp, TrendingDown, ArrowLeftRight, Landmark, PiggyBank,
  CreditCard, RefreshCw, Send, Plus, Eye, EyeOff, Copy, CheckCircle2,
  ArrowUpRight, ArrowDownLeft, Sparkles
} from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../api';

export default function Dashboard() {
  const [accounts, setAccounts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showBalance, setShowBalance] = useState(true);
  const [copied, setCopied] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [accRes, txRes] = await Promise.all([
        api.get('/accounts'),
        api.get('/accounts/user/all-transactions')
      ]);
      setAccounts(accRes.data);
      setTransactions(txRes.data.slice(0, 8));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const totalBalance = accounts.reduce((sum, acc) => sum + acc.balance, 0);

  const copyAccount = (num) => {
    navigator.clipboard.writeText(num);
    setCopied(num);
    setTimeout(() => setCopied(null), 2000);
  };

  const getTypeInfo = (tx) => {
    const types = {
      transfer: { icon: ArrowUpRight, color: 'text-blue-400', bg: 'bg-blue-500/10', label: 'Переказ' },
      internal_transfer: { icon: ArrowLeftRight, color: 'text-indigo-400', bg: 'bg-indigo-500/10', label: 'Внутрішній' },
      loan_disbursement: { icon: TrendingUp, color: 'text-emerald-400', bg: 'bg-emerald-500/10', label: 'Кредит' },
      loan_payment: { icon: TrendingDown, color: 'text-orange-400', bg: 'bg-orange-500/10', label: 'Платіж' },
      deposit_open: { icon: PiggyBank, color: 'text-purple-400', bg: 'bg-purple-500/10', label: 'Депозит' },
      deposit_matured: { icon: Sparkles, color: 'text-emerald-400', bg: 'bg-emerald-500/10', label: 'Депозит' },
      commission: { icon: TrendingDown, color: 'text-red-400', bg: 'bg-red-500/10', label: 'Комісія' },
      bonus: { icon: Sparkles, color: 'text-amber-400', bg: 'bg-amber-500/10', label: 'Бонус' },
      emission: { icon: Plus, color: 'text-emerald-400', bg: 'bg-emerald-500/10', label: 'Емісія' },
    };
    return types[tx.transaction_type] || { icon: ArrowLeftRight, color: 'text-gray-400', bg: 'bg-gray-500/10', label: tx.transaction_type };
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-gray-400">Завантаження...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-slide-up">
      {/* Hero Balance Section */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-700 p-8 md:p-10">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iYSIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIj48cGF0aCBkPSJNMCAwaDQwdjQwSDB6IiBmaWxsPSJub25lIi8+PHBhdGggZD0iTTAgMGg0MHY0MEgweiIgZmlsbD0icmdiYSgyNTUsMjU1LDI1NSwwLjAzKSIvPjxwYXRoIGQ9Ik0yMCAwdjQwTTAgMjBoNDAiIHN0cm9rZT0icmdiYSgyNTUsMjU1LDI1NSwwLjA1KSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2EpIi8+PC9zdmc+')] opacity-40"></div>
        <div className="absolute -top-20 -right-20 w-60 h-60 bg-white/5 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-blue-300/10 rounded-full blur-2xl"></div>
        
        <div className="relative">
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="text-blue-100 text-sm font-medium mb-1">Загальний баланс</p>
              <div className="flex items-center gap-3">
                <h1 className="text-4xl md:text-5xl font-bold text-white">
                  {showBalance ? totalBalance.toLocaleString('uk-UA', { minimumFractionDigits: 2 }) : '••••••'}
                </h1>
                <span className="text-xl text-blue-200 font-medium">VCN</span>
              </div>
            </div>
            <button 
              onClick={() => setShowBalance(!showBalance)}
              className="p-3 rounded-xl bg-white/10 hover:bg-white/20 transition-all border border-white/10"
            >
              {showBalance ? <EyeOff className="w-5 h-5 text-white/80" /> : <Eye className="w-5 h-5 text-white/80" />}
            </button>
          </div>
          
          <div className="flex items-center gap-4 text-sm">
            <span className="px-3 py-1.5 rounded-lg bg-white/10 text-white/90 border border-white/10">
              {accounts.length} {accounts.length === 1 ? 'рахунок' : 'рахунків'}
            </span>
            <span className="flex items-center gap-1 text-emerald-300">
              <TrendingUp className="w-4 h-4" /> Активний
            </span>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { to: '/transfers', icon: Send, label: 'Переказ', color: 'from-blue-500 to-blue-600', shadow: 'shadow-blue-500/20' },
          { to: '/exchange', icon: RefreshCw, label: 'Обмін', color: 'from-cyan-500 to-teal-600', shadow: 'shadow-cyan-500/20' },
          { to: '/cards', icon: CreditCard, label: 'Картки', color: 'from-pink-500 to-rose-600', shadow: 'shadow-pink-500/20' },
          { to: '/deposits', icon: PiggyBank, label: 'Депозит', color: 'from-emerald-500 to-green-600', shadow: 'shadow-emerald-500/20' },
        ].map(({ to, icon: Icon, label, color, shadow }) => (
          <Link key={to} to={to} className="group card-hover !p-4 flex flex-col items-center gap-3">
            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center shadow-lg ${shadow} group-hover:scale-110 transition-transform duration-300`}>
              <Icon className="w-5 h-5 text-white" />
            </div>
            <span className="text-sm font-medium text-gray-300 group-hover:text-white transition-colors">{label}</span>
          </Link>
        ))}
      </div>

      {/* Accounts */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Мої рахунки</h2>
          <Link to="/accounts" className="text-sm text-blue-400 hover:text-blue-300 transition-colors">Керувати →</Link>
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          {accounts.map(acc => (
            <div key={acc.id} className="card-hover group">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${acc.account_type === 'checking' ? 'bg-blue-500/10 text-blue-400' : 'bg-emerald-500/10 text-emerald-400'}`}>
                    <Wallet className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-medium text-white">{acc.account_type === 'checking' ? 'Поточний' : 'Ощадний'}</p>
                    <div className="flex items-center gap-2">
                      <p className="font-mono text-xs text-gray-500">{acc.account_number}</p>
                      <button onClick={() => copyAccount(acc.account_number)} className="opacity-0 group-hover:opacity-100 transition-opacity">
                        {copied === acc.account_number ? <CheckCircle2 className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3 text-gray-500 hover:text-white" />}
                      </button>
                    </div>
                  </div>
                </div>
                <span className="badge-success">Активний</span>
              </div>
              <p className="text-2xl font-bold text-white">
                {showBalance ? acc.balance.toLocaleString('uk-UA', { minimumFractionDigits: 2 }) : '••••'}
                <span className="text-sm font-normal text-gray-400 ml-2">VCN</span>
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Transactions */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Останні операції</h2>
          <Link to="/transactions" className="text-sm text-blue-400 hover:text-blue-300 transition-colors">Всі операції →</Link>
        </div>
        
        {transactions.length === 0 ? (
          <div className="card text-center py-16">
            <div className="w-16 h-16 rounded-2xl bg-gray-800/50 flex items-center justify-center mx-auto mb-4">
              <Receipt className="w-8 h-8 text-gray-600" />
            </div>
            <p className="text-gray-500 text-lg">Операцій поки немає</p>
            <p className="text-gray-600 text-sm mt-1">Здійсніть перший переказ</p>
          </div>
        ) : (
          <div className="card !p-0 overflow-hidden divide-y divide-gray-800/50">
            {transactions.map(tx => {
              const info = getTypeInfo(tx);
              const Icon = info.icon;
              const isOutgoing = ['loan_payment', 'deposit_open', 'commission'].includes(tx.transaction_type) || (tx.from_account_id && !tx.to_account_id);
              
              return (
                <div key={tx.id} className="flex items-center justify-between px-6 py-4 hover:bg-white/[0.02] transition-colors">
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-xl ${info.bg} flex items-center justify-center`}>
                      <Icon className={`w-5 h-5 ${info.color}`} />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-white">{tx.description || info.label}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{new Date(tx.created_at).toLocaleString('uk-UA')}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className={`font-mono font-semibold ${isOutgoing ? 'text-red-400' : 'text-emerald-400'}`}>
                      {isOutgoing ? '-' : '+'}{tx.amount.toFixed(2)}
                    </span>
                    <p className="text-[11px] text-gray-500 mt-0.5">VCN</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
