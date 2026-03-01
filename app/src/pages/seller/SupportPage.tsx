import { useState } from 'react';
import {
  Headphones, MessageSquare, Phone, Mail, Send,
  Sparkles, ChevronDown, ChevronUp, CheckCircle, Clock,
  HelpCircle, Ticket, Shield,
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';

const SUPPORT_TABS = [
  { key: 'ticket', label: 'Create Ticket', icon: Ticket },
  { key: 'faq', label: 'FAQs', icon: HelpCircle },
  { key: 'history', label: 'Ticket History', icon: Clock },
];

const FAQS = [
  { q: 'How do I add a new product?', a: 'Go to Products > Add Product and fill in the product details including title, description, price, and images.' },
  { q: 'How do I process an order?', a: 'Navigate to Orders, click on any pending order, then update its status to Confirmed, Shipped, or Delivered.' },
  { q: 'When will I receive my payment?', a: 'Payments are settled within 7 business days after successful delivery confirmation.' },
  { q: 'How do I set up discounts and offers?', a: 'Go to Offers section, click Create Offer and configure the discount type, amount, and validity period.' },
  { q: 'How can I see my shop analytics?', a: 'Visit the Analytics page from the sidebar to view revenue, orders, product performance, and customer trends.' },
];

const TICKET_HISTORY = [
  { id: 'TKT-001', subject: 'Order not showing in dashboard', date: 'Jan 10, 2024', status: 'resolved' },
  { id: 'TKT-002', subject: 'Payment settlement delayed', date: 'Jan 5, 2024', status: 'resolved' },
  { id: 'TKT-003', subject: 'Product image not uploading', date: 'Dec 28, 2023', status: 'closed' },
];

const CONTACT_METHODS = [
  { label: 'Call Us', detail: '+91 1800-123-4567', sub: 'Mon–Sat, 9AM–6PM', icon: Phone, bg: 'bg-blue-50', iconColor: 'text-blue-600', border: 'border-blue-100' },
  { label: 'Email Us', detail: 'seller@sareemarket.com', sub: '24/7 support', icon: Mail, bg: 'bg-emerald-50', iconColor: 'text-emerald-600', border: 'border-emerald-100' },
  { label: 'Live Chat', detail: 'Chat with us', sub: 'Responds in 5 min', icon: MessageSquare, bg: 'bg-violet-50', iconColor: 'text-violet-600', border: 'border-violet-100' },
];

const SellerSupportPage = () => {
  const [activeTab, setActiveTab] = useState('ticket');
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [category, setCategory] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Support ticket submitted! We'll respond within 24 hours.");
  };

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-violet-600 via-purple-600 to-indigo-700 p-6 shadow-xl shadow-violet-200/40">
        <div className="absolute -top-10 -right-10 w-52 h-52 bg-white/10 rounded-full blur-3xl" />
        <div className="relative">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 bg-white/20 rounded-xl flex items-center justify-center">
              <Headphones className="w-4 h-4 text-white" />
            </div>
            <span className="text-white/70 text-xs font-semibold uppercase tracking-widest">Seller Center</span>
          </div>
          <h1 className="text-white text-2xl font-black tracking-tight">Support Center</h1>
          <p className="text-white/60 text-sm mt-1">Get help from our expert seller support team</p>
          <div className="flex flex-wrap gap-2 mt-3">
            <span className="inline-flex items-center gap-1.5 bg-white/15 text-white text-xs font-semibold px-3 py-1.5 rounded-full border border-white/20">
              <Shield className="w-3 h-3" /> 24/7 Support
            </span>
            <span className="inline-flex items-center gap-1.5 bg-white/15 text-white text-xs font-semibold px-3 py-1.5 rounded-full border border-white/20">
              <Sparkles className="w-3 h-3" /> Avg response: 2 hrs
            </span>
          </div>
        </div>
      </div>

      {/* Contact Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {CONTACT_METHODS.map((cm, i) => {
          const Icon = cm.icon;
          return (
            <motion.div key={cm.label} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }} whileHover={{ y: -5, transition: { duration: 0.2 } }}>
              <div className={`bg-white border ${cm.border} rounded-2xl p-5 shadow-sm hover:shadow-md transition-all`}>
                <div className={`w-12 h-12 ${cm.bg} rounded-2xl flex items-center justify-center mb-4 border ${cm.border}`}>
                  <Icon className={`w-6 h-6 ${cm.iconColor}`} />
                </div>
                <p className="font-black text-gray-800 text-sm">{cm.label}</p>
                <p className={`text-sm font-semibold ${cm.iconColor} mt-0.5`}>{cm.detail}</p>
                <p className="text-xs text-gray-400 mt-0.5">{cm.sub}</p>
                <button className={`mt-4 w-full py-2 text-xs font-bold rounded-xl border ${cm.border} ${cm.bg} ${cm.iconColor} hover:opacity-80 transition-opacity`}>
                  Contact Now
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="flex items-center gap-1 p-2 border-b border-gray-100 overflow-x-auto">
          {SUPPORT_TABS.map(tab => {
            const Icon = tab.icon;
            const active = activeTab === tab.key;
            return (
              <button key={tab.key} onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-all ${active ? 'bg-violet-600 text-white shadow-sm' : 'text-gray-500 hover:text-gray-800 hover:bg-gray-100'}`}>
                <Icon className="w-3.5 h-3.5" />{tab.label}
              </button>
            );
          })}
        </div>

        <div className="p-6">
          <AnimatePresence mode="wait">
            <motion.div key={activeTab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>

              {activeTab === 'ticket' && (
                <form onSubmit={handleSubmit} className="max-w-xl space-y-5">
                  <h3 className="font-black text-gray-800 flex items-center gap-2">
                    <Ticket className="w-4 h-4 text-violet-500" /> Create Support Ticket
                  </h3>
                  <div className="space-y-1.5">
                    <Label className="text-sm font-semibold text-gray-600">Subject</Label>
                    <Input placeholder="What's your issue about?" required className="rounded-xl border-gray-200 focus-visible:ring-violet-400" />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-sm font-semibold text-gray-600">Category</Label>
                    <select value={category} onChange={e => setCategory(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-400 text-gray-700">
                      <option value="">Select category</option>
                      <option>Order Issue</option>
                      <option>Payment & Finance</option>
                      <option>Product Listing</option>
                      <option>Technical Problem</option>
                      <option>Account & Security</option>
                      <option>Other</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-sm font-semibold text-gray-600">Description</Label>
                    <Textarea placeholder="Describe your issue in detail..." rows={5} required className="rounded-xl resize-none border-gray-200 focus-visible:ring-violet-400" />
                  </div>
                  <button type="submit" className="flex items-center gap-2 px-5 py-2.5 bg-violet-600 hover:bg-violet-700 text-white text-sm font-bold rounded-xl transition-colors">
                    <Send className="w-4 h-4" /> Submit Ticket
                  </button>
                </form>
              )}

              {activeTab === 'faq' && (
                <div className="max-w-2xl space-y-3">
                  <h3 className="font-black text-gray-800 flex items-center gap-2 mb-4">
                    <HelpCircle className="w-4 h-4 text-blue-500" /> Frequently Asked Questions
                  </h3>
                  {FAQS.map((faq, i) => (
                    <div key={i} className="border border-gray-100 rounded-2xl overflow-hidden hover:border-violet-100 transition-colors">
                      <button onClick={() => setOpenFaq(openFaq === i ? null : i)}
                        className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-gray-50 transition-colors">
                        <span className="font-semibold text-sm text-gray-800">{faq.q}</span>
                        {openFaq === i ? <ChevronUp className="w-4 h-4 text-violet-500 flex-shrink-0" /> : <ChevronDown className="w-4 h-4 text-gray-400 flex-shrink-0" />}
                      </button>
                      <AnimatePresence>
                        {openFaq === i && (
                          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }} className="overflow-hidden">
                            <div className="px-5 pb-4 text-sm text-gray-500 leading-relaxed border-t border-gray-100 bg-violet-50/40 pt-3">{faq.a}</div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'history' && (
                <div className="max-w-2xl space-y-3">
                  <h3 className="font-black text-gray-800 flex items-center gap-2 mb-4">
                    <Clock className="w-4 h-4 text-emerald-500" /> Ticket History
                  </h3>
                  {TICKET_HISTORY.map((t, i) => (
                    <motion.div key={t.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
                      className="flex items-center justify-between px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl hover:border-emerald-100 hover:shadow-sm transition-all">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center border border-emerald-100">
                          <CheckCircle className="w-5 h-5 text-emerald-600" />
                        </div>
                        <div>
                          <p className="font-bold text-sm text-gray-800">{t.subject}</p>
                          <p className="text-xs text-gray-400">{t.id} · {t.date}</p>
                        </div>
                      </div>
                      <span className={`text-[11px] font-bold px-3 py-1.5 rounded-full border ${t.status === 'resolved' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-gray-100 text-gray-500 border-gray-200'}`}>
                        {t.status === 'resolved' ? '✓ Resolved' : 'Closed'}
                      </span>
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

export default SellerSupportPage;
