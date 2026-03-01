import { useState, useEffect } from 'react';
import {
  Video, Calendar, Users, ShoppingBag, Play, Settings,
  LayoutGrid, List as ListIcon, Sparkles, TrendingUp,
  Eye, Radio, Zap,
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { motion, AnimatePresence } from 'framer-motion';
import { DataPagination } from '@/components/common/DataPagination';
import { toast } from 'sonner';

const LIVE_TABS = [
  { key: 'past', label: 'Past Streams', icon: Video },
  { key: 'upcoming', label: 'Upcoming', icon: Calendar },
  { key: 'schedule', label: 'Schedule Stream', icon: Radio },
  { key: 'settings', label: 'Settings', icon: Settings },
];

const PAST_STREAMS = [
  { id: 1, title: 'New Collection Launch #1', date: 'Jan 11, 2024', viewers: 234, sold: 12, revenue: 45000, status: 'ended' },
  { id: 2, title: 'New Collection Launch #2', date: 'Jan 12, 2024', viewers: 356, sold: 18, revenue: 62000, status: 'ended' },
  { id: 3, title: 'New Collection Launch #3', date: 'Jan 13, 2024', viewers: 180, sold: 9, revenue: 28000, status: 'ended' },
  { id: 4, title: 'Festive Season Sale', date: 'Jan 14, 2024', viewers: 512, sold: 24, revenue: 98000, status: 'ended' },
  { id: 5, title: 'Weekend Exclusive', date: 'Jan 15, 2024', viewers: 289, sold: 15, revenue: 52000, status: 'ended' },
];

const STREAM_STAT_CARDS = [
  { label: 'Total Streams', value: '24', sub: 'All time', icon: Video, gradient: 'from-rose-500 via-red-500 to-orange-600', accent: 'bg-red-300', glow: 'shadow-red-300/40' },
  { label: 'Total Viewers', value: '12.5K', sub: 'Across all streams', icon: Users, gradient: 'from-violet-600 via-violet-700 to-purple-800', accent: 'bg-violet-300', glow: 'shadow-violet-300/40' },
  { label: 'Products Sold', value: '156', sub: 'Via live streams', icon: ShoppingBag, gradient: 'from-emerald-500 via-emerald-600 to-teal-700', accent: 'bg-emerald-300', glow: 'shadow-emerald-300/40' },
  { label: 'Revenue', value: '₹4.2L', sub: 'Total earned', icon: TrendingUp, gradient: 'from-blue-500 via-blue-600 to-indigo-700', accent: 'bg-blue-300', glow: 'shadow-blue-300/40' },
];

const SellerLiveStreamPage = () => {
  const [activeTab, setActiveTab] = useState('past');
  const [viewMode, setViewMode] = useState<'list' | 'grid'>(() =>
    (localStorage.getItem('sellerStreamsViewMode') as 'list' | 'grid') || 'grid'
  );
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  useEffect(() => { localStorage.setItem('sellerStreamsViewMode', viewMode); }, [viewMode]);

  const totalPages = Math.ceil(PAST_STREAMS.length / limit);
  const paginated = PAST_STREAMS.slice((page - 1) * limit, page * limit);

  const handleGoLive = () => toast.success('Starting live stream...');
  const handleSchedule = (e: React.FormEvent) => { e.preventDefault(); toast.success('Stream scheduled!'); };

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-rose-600 via-red-600 to-orange-600 p-6 shadow-xl shadow-red-200/40">
        <div className="absolute -top-10 -right-10 w-52 h-52 bg-white/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-12 right-36 w-36 h-36 bg-white/10 rounded-full blur-2xl" />

        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 bg-white/20 rounded-xl flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <span className="text-white/70 text-xs font-semibold uppercase tracking-widest">Seller Center</span>
            </div>
            <h1 className="text-white text-2xl font-black tracking-tight">Live Stream</h1>
            <p className="text-white/60 text-sm mt-1">Connect with customers in real-time and sell more</p>
            <div className="flex flex-wrap gap-2 mt-3">
              <span className="inline-flex items-center gap-1.5 bg-white/15 text-white text-xs font-semibold px-3 py-1.5 rounded-full border border-white/20">
                <Video className="w-3 h-3" /> 24 Past Streams
              </span>
              <span className="inline-flex items-center gap-1.5 bg-white/15 text-white text-xs font-semibold px-3 py-1.5 rounded-full border border-white/20">
                <Zap className="w-3 h-3" /> ₹4.2L Revenue
              </span>
            </div>
          </div>
          <button
            onClick={handleGoLive}
            className="flex items-center gap-2 px-5 py-3 bg-white text-red-600 font-black text-sm rounded-xl hover:bg-red-50 transition-colors shadow-lg flex-shrink-0"
          >
            <Play className="w-4 h-4 fill-red-600" /> Go Live Now
          </button>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {STREAM_STAT_CARDS.map((card, i) => {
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
                  <TrendingUp className="w-4 h-4 text-white/40" />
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

      {/* Tabs */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="flex items-center gap-1 p-2 border-b border-gray-100 overflow-x-auto">
          {LIVE_TABS.map(tab => {
            const Icon = tab.icon;
            const active = activeTab === tab.key;
            return (
              <button key={tab.key} onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-all ${active ? 'bg-red-500 text-white shadow-sm' : 'text-gray-500 hover:text-gray-800 hover:bg-gray-100'}`}>
                <Icon className="w-3.5 h-3.5" />{tab.label}
              </button>
            );
          })}

          {activeTab === 'past' && (
            <div className="ml-auto flex items-center gap-2 flex-shrink-0">
              <div className="flex items-center bg-gray-100 rounded-xl p-1 gap-0.5">
                {(['list', 'grid'] as const).map(mode => (
                  <button key={mode} onClick={() => setViewMode(mode)}
                    className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${viewMode === mode ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}>
                    {mode === 'list' ? <ListIcon className="w-4 h-4" /> : <LayoutGrid className="w-4 h-4" />}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="p-5">
          <AnimatePresence mode="wait">
            <motion.div key={activeTab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>

              {/* Past Streams */}
              {activeTab === 'past' && (
                <>
                  {viewMode === 'list' ? (
                    <div className="overflow-x-auto rounded-xl border border-gray-100">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="bg-gray-50 border-b border-gray-100">
                            {['Stream', 'Date', 'Status', 'Viewers', 'Products Sold', 'Revenue', ''].map(h => (
                              <th key={h} className="px-4 py-3 text-left font-bold text-gray-600 text-xs uppercase tracking-wide">{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {paginated.map((s, idx) => (
                            <motion.tr key={s.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: idx * 0.04 }}
                              className="group border-b border-gray-50 hover:bg-red-50/20 transition-colors">
                              <td className="px-4 py-3">
                                <div className="flex items-center gap-2">
                                  <div className="w-9 h-9 bg-gradient-to-br from-rose-100 to-purple-100 rounded-xl flex items-center justify-center">
                                    <Video className="w-4 h-4 text-rose-400" />
                                  </div>
                                  <span className="font-semibold text-gray-800">{s.title}</span>
                                </div>
                              </td>
                              <td className="px-4 py-3 text-xs text-gray-400">{s.date}</td>
                              <td className="px-4 py-3">
                                <span className="text-[11px] font-bold bg-gray-100 text-gray-500 border border-gray-200 px-2.5 py-1 rounded-full">Ended</span>
                              </td>
                              <td className="px-4 py-3">
                                <span className="flex items-center gap-1 text-gray-700 font-medium text-sm"><Users className="w-3.5 h-3.5 text-violet-400" />{s.viewers}</span>
                              </td>
                              <td className="px-4 py-3">
                                <span className="flex items-center gap-1 text-gray-700 font-medium text-sm"><ShoppingBag className="w-3.5 h-3.5 text-blue-400" />{s.sold}</span>
                              </td>
                              <td className="px-4 py-3 font-black text-emerald-600">₹{s.revenue.toLocaleString()}</td>
                              <td className="px-4 py-3">
                                <button className="opacity-0 group-hover:opacity-100 flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-xl bg-gray-100 text-gray-600 hover:bg-red-50 hover:text-red-600 font-semibold transition-all">
                                  <Eye className="w-3.5 h-3.5" /> Replay
                                </button>
                              </td>
                            </motion.tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      <AnimatePresence>
                        {paginated.map((s, idx) => (
                          <motion.div key={s.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.05 }} whileHover={{ y: -5, transition: { duration: 0.2 } }}>
                            <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all group">
                              <div className="relative h-36 bg-gradient-to-br from-rose-100 via-pink-50 to-purple-100 flex items-center justify-center">
                                <Video className="w-10 h-10 text-rose-300" />
                                <div className="absolute top-2.5 left-2.5">
                                  <span className="text-[11px] font-bold bg-gray-800/70 text-white px-2.5 py-1 rounded-full backdrop-blur-sm">Ended</span>
                                </div>
                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                  <button className="flex items-center gap-1.5 text-xs font-bold px-4 py-2 bg-white/20 hover:bg-white/30 text-white rounded-xl border border-white/30 backdrop-blur-sm transition-all">
                                    <Play className="w-3.5 h-3.5" /> Replay
                                  </button>
                                </div>
                              </div>
                              <div className="p-4">
                                <h3 className="font-black text-sm text-gray-800 mb-0.5 line-clamp-1">{s.title}</h3>
                                <p className="text-xs text-gray-400 mb-3">{s.date}</p>
                                <div className="grid grid-cols-3 gap-2 border-t border-gray-100 pt-3 text-center">
                                  <div>
                                    <p className="text-[10px] text-gray-400 font-semibold uppercase tracking-wide">Viewers</p>
                                    <p className="font-black text-gray-800 text-sm">{s.viewers}</p>
                                  </div>
                                  <div>
                                    <p className="text-[10px] text-gray-400 font-semibold uppercase tracking-wide">Sold</p>
                                    <p className="font-black text-gray-800 text-sm">{s.sold}</p>
                                  </div>
                                  <div>
                                    <p className="text-[10px] text-gray-400 font-semibold uppercase tracking-wide">Revenue</p>
                                    <p className="font-black text-emerald-600 text-sm">₹{(s.revenue / 1000).toFixed(0)}K</p>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </motion.div>
                        ))}
                      </AnimatePresence>
                    </div>
                  )}
                  <div className="mt-5">
                    <DataPagination currentPage={page} totalPages={totalPages} onPageChange={setPage}
                      totalItems={PAST_STREAMS.length} itemsPerPage={limit}
                      onItemsPerPageChange={(n) => { setLimit(n); setPage(1); }} label="streams" />
                  </div>
                </>
              )}

              {/* Upcoming */}
              {activeTab === 'upcoming' && (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <Calendar className="w-8 h-8 text-blue-300" />
                  </div>
                  <p className="font-black text-gray-700 text-lg">No upcoming streams</p>
                  <p className="text-gray-400 text-sm mt-1 mb-5">Schedule your next live shopping event</p>
                  <button onClick={() => setActiveTab('schedule')}
                    className="flex items-center gap-2 px-5 py-2.5 bg-red-500 hover:bg-red-600 text-white font-bold text-sm rounded-xl transition-colors">
                    <Radio className="w-4 h-4" /> Schedule a Stream
                  </button>
                </div>
              )}

              {/* Schedule Stream */}
              {activeTab === 'schedule' && (
                <form onSubmit={handleSchedule} className="max-w-lg space-y-5">
                  <h3 className="font-black text-gray-800 flex items-center gap-2">
                    <Radio className="w-4 h-4 text-red-500" /> Schedule New Stream
                  </h3>
                  <div className="space-y-1.5">
                    <Label className="text-sm font-semibold text-gray-600">Stream Title</Label>
                    <Input placeholder="Enter stream title" required className="rounded-xl border-gray-200 focus-visible:ring-red-400" />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-sm font-semibold text-gray-600">Description</Label>
                    <Textarea placeholder="Describe what you'll be showcasing..." rows={3} className="rounded-xl resize-none border-gray-200 focus-visible:ring-red-400" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label className="text-sm font-semibold text-gray-600">Date</Label>
                      <Input type="date" required className="rounded-xl border-gray-200 focus-visible:ring-red-400" />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-sm font-semibold text-gray-600">Time</Label>
                      <Input type="time" required className="rounded-xl border-gray-200 focus-visible:ring-red-400" />
                    </div>
                  </div>
                  <button type="submit"
                    className="flex items-center gap-2 px-5 py-2.5 bg-red-500 hover:bg-red-600 text-white text-sm font-bold rounded-xl transition-colors">
                    <Radio className="w-4 h-4" /> Schedule Stream
                  </button>
                </form>
              )}

              {/* Settings */}
              {activeTab === 'settings' && (
                <div className="max-w-lg space-y-3">
                  <h3 className="font-black text-gray-800 flex items-center gap-2 mb-4">
                    <Settings className="w-4 h-4 text-gray-500" /> Stream Settings
                  </h3>
                  {[
                    { label: 'Enable Chat', desc: 'Allow viewers to chat during stream', enabled: true },
                    { label: 'Product Showcase', desc: 'Show products during stream', enabled: true },
                    { label: 'Recording', desc: 'Record stream for replay', enabled: false },
                    { label: 'Guest Invites', desc: 'Allow guests to join your stream', enabled: false },
                  ].map((setting, i) => (
                    <motion.div key={setting.label} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
                      className="flex items-center justify-between px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl hover:border-red-100 transition-colors">
                      <div>
                        <p className="font-bold text-sm text-gray-800">{setting.label}</p>
                        <p className="text-xs text-gray-400 mt-0.5">{setting.desc}</p>
                      </div>
                      <button className={`text-xs font-bold px-3 py-1.5 rounded-xl border transition-all ${setting.enabled ? 'bg-emerald-50 text-emerald-700 border-emerald-100 hover:bg-emerald-100' : 'bg-gray-100 text-gray-500 border-gray-200 hover:bg-gray-200'}`}>
                        {setting.enabled ? '✓ Enabled' : 'Disabled'}
                      </button>
                    </motion.div>
                  ))}
                </div>
              )}

            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default SellerLiveStreamPage;
