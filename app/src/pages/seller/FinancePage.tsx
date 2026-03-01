import { useState, useEffect } from 'react';
import {
  Wallet, ArrowUpRight, ArrowDownRight, Download, TrendingUp,
  LayoutGrid, List as ListIcon, Search, Sparkles, Clock,
  CheckCircle, FileText,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { DataPagination } from '@/components/common/DataPagination';
import { mockWallet } from '@/data/mockData';
import { toast } from 'sonner';

const FINANCE_TABS = [
  { key: 'transactions', label: 'Transactions', icon: ArrowDownRight },
  { key: 'settlements', label: 'Settlements', icon: CheckCircle },
  { key: 'statements', label: 'Statements', icon: FileText },
];

const SellerFinancePage = () => {
  const wallet = mockWallet;
  const [activeTab, setActiveTab] = useState('transactions');
  const [viewMode, setViewMode] = useState<'list' | 'grid'>(() =>
    (localStorage.getItem('sellerFinanceViewMode') as 'list' | 'grid') || 'list'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  useEffect(() => { localStorage.setItem('sellerFinanceViewMode', viewMode); }, [viewMode]);
  useEffect(() => { setPage(1); }, [searchQuery]);

  const filteredTransactions = wallet.transactions.filter(tx =>
    tx.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );
  const totalPages = Math.ceil(filteredTransactions.length / limit);
  const paginated = filteredTransactions.slice((page - 1) * limit, page * limit);

  const handleWithdraw = () => toast.success('Withdrawal request submitted!');

  return (
    <div className="space-y-6">
      {/* ── Hero Banner ── */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-700 p-6 shadow-xl shadow-emerald-200/40">
        <div className="absolute -top-10 -right-10 w-52 h-52 bg-white/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-12 right-36 w-36 h-36 bg-white/10 rounded-full blur-2xl" />
        <div className="relative flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 bg-white/20 rounded-xl flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <span className="text-white/70 text-xs font-semibold uppercase tracking-widest">Seller Center</span>
            </div>
            <h1 className="text-white text-2xl font-black tracking-tight">Finance</h1>
            <p className="text-white/60 text-sm mt-1">Manage your earnings and withdrawals</p>
          </div>
          <div className="flex items-end gap-4 flex-shrink-0">
            <div>
              <p className="text-white/60 text-xs font-semibold uppercase tracking-wide">Available Balance</p>
              <p className="text-white font-black text-3xl tracking-tight">₹{(wallet.balance / 100).toFixed(2)}</p>
            </div>
            <button
              onClick={handleWithdraw}
              className="px-5 py-2.5 bg-white text-emerald-700 font-black text-sm rounded-xl hover:bg-emerald-50 transition-colors shadow-lg"
            >
              Withdraw
            </button>
          </div>
        </div>
      </div>

      {/* ── Top 3 Finance Cards ── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: 'Total Earnings', value: '₹8.5L', sub: '+12% this month', icon: TrendingUp, gradient: 'from-emerald-500 via-emerald-600 to-teal-700', accent: 'bg-emerald-300', glow: 'shadow-emerald-300/40' },
          { label: 'Pending Settlement', value: '₹45,000', sub: 'Will settle in 2 days', icon: Clock, gradient: 'from-amber-500 via-yellow-500 to-orange-500', accent: 'bg-yellow-300', glow: 'shadow-amber-300/40' },
          { label: 'Total Withdrawals', value: '₹3.2L', sub: 'All time payout', icon: ArrowUpRight, gradient: 'from-violet-600 via-violet-700 to-purple-800', accent: 'bg-violet-300', glow: 'shadow-violet-300/40' },
        ].map((card, i) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
              whileHover={{ y: -6, scale: 1.02, transition: { duration: 0.2 } }}
            >
              <div className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${card.gradient} p-5 shadow-xl ${card.glow} shadow-lg`}>
                <div className="absolute -top-6 -right-6 w-24 h-24 bg-white/10 rounded-full blur-2xl" />
                <div className="relative flex items-start justify-between mb-4">
                  <div className="w-11 h-11 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center border border-white/20">
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                </div>
                <div className="relative">
                  <p className="text-3xl font-black text-white tracking-tight leading-none">{card.value}</p>
                  <p className="text-white/80 text-xs font-semibold mt-1.5 uppercase tracking-widest">{card.label}</p>
                  <p className="text-white/50 text-[11px] mt-0.5">{card.sub}</p>
                </div>
                <div className={`absolute bottom-0 left-0 right-0 h-1 ${card.accent} opacity-60`} />
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* ── Tabs Section ── */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {/* Tab nav */}
        <div className="flex items-center gap-1 p-2 border-b border-gray-100 overflow-x-auto">
          {FINANCE_TABS.map(tab => {
            const Icon = tab.icon;
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-all ${active ? 'bg-emerald-600 text-white shadow-sm' : 'text-gray-500 hover:text-gray-800 hover:bg-gray-100'
                  }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}

          {/* Spacer + toolbar only for transactions */}
          {activeTab === 'transactions' && (
            <div className="ml-auto flex items-center gap-2 flex-shrink-0">
              <div className="flex items-center bg-gray-100 rounded-xl p-1 gap-0.5">
                {(['list', 'grid'] as const).map(mode => (
                  <button
                    key={mode}
                    onClick={() => setViewMode(mode)}
                    className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${viewMode === mode ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
                  >
                    {mode === 'list' ? <ListIcon className="w-4 h-4" /> : <LayoutGrid className="w-4 h-4" />}
                  </button>
                ))}
              </div>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="pl-9 pr-4 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl w-44 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-transparent"
                />
              </div>
              <button className="flex items-center gap-1.5 px-3 py-2 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-xl border border-emerald-100 hover:bg-emerald-100 transition-colors">
                <Download className="w-3.5 h-3.5" /> Export
              </button>
            </div>
          )}
        </div>

        <div className="p-5">
          <motion.div key={activeTab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>

            {/* ── Transactions ── */}
            {activeTab === 'transactions' && (
              viewMode === 'list' ? (
                <div className="overflow-x-auto rounded-xl border border-gray-100">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-gray-50 border-b border-gray-100">
                        {['Type', 'Description', 'Date', 'Amount', 'Balance'].map(h => (
                          <th key={h} className="px-4 py-3 text-left font-bold text-gray-600 text-xs uppercase tracking-wide">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      <AnimatePresence>
                        {paginated.map((tx, idx) => (
                          <motion.tr
                            key={tx.id}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: idx * 0.03 }}
                            className="border-b border-gray-50 hover:bg-emerald-50/20 transition-colors"
                          >
                            <td className="px-4 py-3">
                              <div className={`w-9 h-9 rounded-xl flex items-center justify-center border ${tx.type === 'credit' ? 'bg-emerald-50 border-emerald-100 text-emerald-600' : 'bg-red-50 border-red-100 text-red-500'}`}>
                                {tx.type === 'credit' ? <ArrowDownRight className="w-4 h-4" /> : <ArrowUpRight className="w-4 h-4" />}
                              </div>
                            </td>
                            <td className="px-4 py-3 font-semibold text-gray-800">{tx.description}</td>
                            <td className="px-4 py-3 text-gray-400 text-xs">{new Date(tx.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                            <td className={`px-4 py-3 font-black text-base ${tx.type === 'credit' ? 'text-emerald-600' : 'text-red-500'}`}>
                              {tx.type === 'credit' ? '+' : '-'}₹{tx.amount.toLocaleString()}
                            </td>
                            <td className="px-4 py-3 text-gray-500 font-medium text-sm">₹{tx.balance.toLocaleString()}</td>
                          </motion.tr>
                        ))}
                      </AnimatePresence>
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <AnimatePresence>
                    {paginated.map((tx, idx) => (
                      <motion.div
                        key={tx.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.04 }}
                        className={`flex items-center gap-4 p-4 rounded-2xl border transition-all hover:shadow-sm ${tx.type === 'credit' ? 'border-emerald-100 bg-emerald-50/30' : 'border-red-100 bg-red-50/20'}`}
                      >
                        <div className={`w-11 h-11 rounded-xl flex items-center justify-center border flex-shrink-0 ${tx.type === 'credit' ? 'bg-emerald-50 border-emerald-100 text-emerald-600' : 'bg-red-50 border-red-100 text-red-500'}`}>
                          {tx.type === 'credit' ? <ArrowDownRight className="w-5 h-5" /> : <ArrowUpRight className="w-5 h-5" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-sm text-gray-800 truncate">{tx.description}</p>
                          <p className="text-xs text-gray-400">{new Date(tx.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</p>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <p className={`font-black text-base ${tx.type === 'credit' ? 'text-emerald-600' : 'text-red-500'}`}>
                            {tx.type === 'credit' ? '+' : '-'}₹{tx.amount.toLocaleString()}
                          </p>
                          <p className="text-[11px] text-gray-400">Bal: ₹{tx.balance.toLocaleString()}</p>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              )
            )}

            {activeTab === 'transactions' && filteredTransactions.length > 0 && (
              <div className="mt-5">
                <DataPagination
                  currentPage={page} totalPages={totalPages} onPageChange={setPage}
                  totalItems={filteredTransactions.length} itemsPerPage={limit}
                  onItemsPerPageChange={(n) => { setLimit(n); setPage(1); }}
                  label="transactions"
                />
              </div>
            )}

            {/* ── Settlements ── */}
            {activeTab === 'settlements' && (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.07 }}
                    className="flex items-center justify-between px-5 py-4 bg-emerald-50 border border-emerald-100 rounded-2xl hover:shadow-sm transition-all"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center">
                        <CheckCircle className="w-5 h-5 text-emerald-600" />
                      </div>
                      <div>
                        <p className="font-bold text-gray-800 text-sm">Settlement #{1000 + i}</p>
                        <p className="text-xs text-gray-400">Jan {15 - i}, 2024</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-black text-gray-800">₹{(25000 + i * 5000).toLocaleString()}</p>
                      <span className="text-[11px] font-bold bg-emerald-100 text-emerald-700 px-2.5 py-1 rounded-full border border-emerald-200">Completed</span>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}

            {/* ── Statements ── */}
            {activeTab === 'statements' && (
              <div className="space-y-3">
                {['January 2024', 'December 2023', 'November 2023'].map((month, i) => (
                  <motion.div
                    key={month}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.07 }}
                    className="flex items-center justify-between px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl hover:shadow-sm hover:border-violet-100 transition-all"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-violet-50 rounded-xl flex items-center justify-center">
                        <FileText className="w-5 h-5 text-violet-600" />
                      </div>
                      <p className="font-bold text-gray-800 text-sm">{month} Statement</p>
                    </div>
                    <button className="flex items-center gap-1.5 text-xs px-3 py-2 rounded-xl bg-white text-gray-700 border border-gray-200 hover:bg-violet-50 hover:text-violet-700 hover:border-violet-200 font-bold transition-all">
                      <Download className="w-3.5 h-3.5" /> Download
                    </button>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default SellerFinancePage;
