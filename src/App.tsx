/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Calculator, 
  ListChecks, 
  MapPin, 
  Moon, 
  BookOpen, 
  HandHeart, 
  FileText, 
  Trash2, 
  Download,
  Menu,
  X,
  ChevronRight,
  Info
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
// @ts-ignore
import html2pdf from 'html2pdf.js';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface AssetInput {
  id: string;
  label: string;
  value: number;
}

interface TrackerEntry {
  id: string;
  name: string;
  amount: number;
  date: string;
}

const NISAB_AMOUNT = 236250;

export default function App() {
  const [activeTab, setActiveTab] = useState('calc');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  // Calculator State
  const [userData, setUserData] = useState({
    name: '',
    address: '',
    date: new Date().toISOString().split('T')[0]
  });
  
  const [assets, setAssets] = useState<AssetInput[]>([
    { id: 'cash', label: 'নগদ টাকা (ব্যাংক ও হাতে)', value: 0 },
    { id: 'gold', label: 'স্বর্ণের বিক্রয় মূল্য', value: 0 },
    { id: 'silver', label: 'রৌপ্যের বিক্রয় মূল্য', value: 0 },
    { id: 'business', label: 'ব্যবসার মালামাল', value: 0 },
    { id: 'investment', label: 'অন্যান্য বিনিয়োগ/শেয়ার', value: 0 },
    { id: 'receivable', label: 'প্রাপ্য ঋণ (যা ফেরত পাওয়া যাবে)', value: 0 },
  ]);

  // Tracker State
  const [trackerEntries, setTrackerEntries] = useState<TrackerEntry[]>([]);
  const [newEntry, setNewEntry] = useState({ name: '', amount: '' });

  useEffect(() => {
    const savedTracker = localStorage.getItem('zakatTracker');
    if (savedTracker) {
      setTrackerEntries(JSON.parse(savedTracker));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('zakatTracker', JSON.stringify(trackerEntries));
  }, [trackerEntries]);

  const totalWealth = useMemo(() => {
    return assets.reduce((sum, asset) => sum + asset.value, 0);
  }, [assets]);

  const zakatAmount = useMemo(() => {
    return totalWealth >= NISAB_AMOUNT ? totalWealth * 0.025 : 0;
  }, [totalWealth]);

  const handleAssetChange = (id: string, value: string) => {
    const numValue = parseFloat(value) || 0;
    setAssets(prev => prev.map(a => a.id === id ? { ...a, value: numValue } : a));
  };

  const addToTracker = () => {
    if (newEntry.name && newEntry.amount) {
      const entry: TrackerEntry = {
        id: crypto.randomUUID(),
        name: newEntry.name,
        amount: parseFloat(newEntry.amount),
        date: new Date().toLocaleDateString('bn-BD')
      };
      setTrackerEntries(prev => [entry, ...prev]);
      setNewEntry({ name: '', amount: '' });
    }
  };

  const deleteEntry = (id: string) => {
    setTrackerEntries(prev => prev.filter(e => e.id !== id));
  };

  const generatePDF = () => {
    const element = document.getElementById('pdf-template');
    if (!element) return;

    const opt = {
      margin: 10,
      filename: `Zakat_Report_${userData.name || 'User'}_2026.pdf`,
      image: { type: 'jpeg' as const, quality: 0.98 },
      html2canvas: { scale: 2 },
      jsPDF: { unit: 'mm' as const, format: 'a4' as const, orientation: 'portrait' as const }
    };

    html2pdf().from(element).set(opt).save();
  };

  const tabs = [
    { id: 'calc', label: 'ক্যালকুলেটর', icon: Calculator },
    { id: 'tracker', label: 'যাকাত ট্র্যাকার', icon: ListChecks },
    { id: 'location', label: 'যাকাত লোকেশন', icon: MapPin },
    { id: 'fitra', label: 'ফিতরা ও সাদাকা', icon: Moon },
    { id: 'quran', label: 'দলিল ও প্রমাণ', icon: BookOpen },
    { id: 'rules', label: 'বন্টনের খাতসমূহ', icon: HandHeart },
  ];

  return (
    <div className="flex flex-col min-h-screen font-sans">
      {/* Mobile Header */}
      <header className="md:hidden bg-brand-green text-white p-4 flex justify-between items-center sticky top-0 z-50 shadow-md">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-yellow-500 rounded-full flex items-center justify-center">
            <HandHeart className="w-5 h-5 text-green-900" />
          </div>
          <span className="font-bold text-sm">HALIMA COMPUTER</span>
        </div>
        <button onClick={() => setIsSidebarOpen(!isSidebarOpen)}>
          {isSidebarOpen ? <X /> : <Menu />}
        </button>
      </header>

      <div className="flex-grow flex flex-col md:flex-row">
        {/* Sidebar */}
        <aside className={cn(
          "fixed inset-0 z-40 md:relative md:translate-x-0 transition-transform duration-300 ease-in-out md:w-80 sidebar-gradient text-white p-6 shadow-2xl flex flex-col",
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}>
          <div className="hidden md:block text-center mb-8">
            <div className="w-16 h-16 bg-yellow-500 rounded-full flex items-center justify-center mx-auto mb-3 shadow-lg">
              <HandHeart className="w-8 h-8 text-green-900" />
            </div>
            <h1 className="text-lg font-bold">HALIMA COMPUTER</h1>
            <p className="text-[12px] tracking-widest opacity-80 uppercase">Zakat Management System</p>
          </div>
          
          <nav className="space-y-1 flex-grow">
            {tabs.map(tab => (
              <button 
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  setIsSidebarOpen(false);
                }}
                className={cn(
                  "w-full flex items-center p-3 rounded-xl transition-all group",
                  activeTab === tab.id 
                    ? "bg-white/20 border-r-4 border-yellow-400 shadow-inner" 
                    : "hover:bg-white/10"
                )}
              >
                <tab.icon className={cn(
                  "w-5 h-5 mr-3 transition-colors",
                  activeTab === tab.id ? "text-yellow-400" : "text-white/60 group-hover:text-white"
                )} />
                <span className="text-[15px]">{tab.label}</span>
              </button>
            ))}
          </nav>
          
          <div className="mt-8 p-4 bg-green-900/50 rounded-2xl border border-green-700/50 backdrop-blur-sm">
            <div className="flex items-center justify-between mb-1">
              <p className="font-bold text-yellow-400 text-xs uppercase">নিসাব (২০২৬)</p>
              <Info className="w-3 h-3 text-white/40" />
            </div>
            <p className="text-xl font-bold font-mono">৳ {NISAB_AMOUNT.toLocaleString('bn-BD')}</p>
            <p className="text-[10px] italic opacity-60 mt-1">রৌপ্য (৫২.৫ তোলা) ভিত্তিক</p>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-4 md:p-8 overflow-y-auto bg-slate-50">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
            >
              {activeTab === 'calc' && (
                <section>
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                    <div>
                      <h2 className="text-3xl md:text-4xl font-bold text-brand-green">যাকাত ক্যালকুলেটর</h2>
                      <p className="text-slate-500 mt-1">আপনার সম্পদের সঠিক হিসাব করুন</p>
                    </div>
                    <span className="text-sm bg-emerald-100 text-emerald-800 px-4 py-1.5 rounded-full font-bold shadow-sm border border-emerald-200">
                      রমজান ২০২৬
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 space-y-6">
                      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                        <h3 className="text-xs font-bold text-slate-400 mb-4 uppercase tracking-wider flex items-center gap-2">
                          <FileText className="w-4 h-4" /> ব্যক্তিগত তথ্য
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-600">নাম</label>
                            <input 
                              type="text" 
                              value={userData.name}
                              onChange={e => setUserData(prev => ({ ...prev, name: e.target.value }))}
                              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-emerald focus:bg-white outline-none transition-all" 
                              placeholder="আপনার নাম"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-600">ঠিকানা</label>
                            <input 
                              type="text" 
                              value={userData.address}
                              onChange={e => setUserData(prev => ({ ...prev, address: e.target.value }))}
                              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-emerald focus:bg-white outline-none transition-all" 
                              placeholder="ঠিকানা"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-600">তারিখ</label>
                            <input 
                              type="date" 
                              value={userData.date}
                              onChange={e => setUserData(prev => ({ ...prev, date: e.target.value }))}
                              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-emerald focus:bg-white outline-none transition-all"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {assets.map(asset => (
                          <div key={asset.id} className="input-card group">
                            <label className="text-[12px] font-bold text-slate-500 block mb-1 group-hover:text-brand-emerald transition-colors">
                              {asset.label}:
                            </label>
                            <div className="relative">
                              <span className="absolute left-0 top-1/2 -translate-y-1/2 text-slate-400 font-bold">৳</span>
                              <input 
                                type="number" 
                                value={asset.value || ''}
                                onChange={e => handleAssetChange(asset.id, e.target.value)}
                                className="w-full bg-transparent border-b border-slate-200 py-1 pl-5 outline-none text-lg font-bold focus:border-brand-emerald transition-all" 
                                placeholder="0"
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-6">
                      <div className="bg-brand-green text-white p-8 rounded-3xl shadow-xl border-b-8 border-yellow-500 relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16 blur-2xl" />
                        <div className="relative z-10">
                          <p className="text-yellow-400 text-xs font-bold uppercase tracking-widest mb-1">মোট সম্পদ</p>
                          <h4 className="text-4xl font-black mb-6">৳ {totalWealth.toLocaleString('bn-BD')}</h4>
                          <div className="h-px bg-white/10 mb-6" />
                          <p className="text-emerald-300 text-xs font-bold uppercase tracking-widest mb-1">নিট যাকাত (২.৫%)</p>
                          <h4 className="text-5xl font-black">
                            {zakatAmount > 0 ? `৳ ${zakatAmount.toLocaleString('bn-BD')}` : 'প্রযোজ্য নয়'}
                          </h4>
                          {totalWealth < NISAB_AMOUNT && totalWealth > 0 && (
                            <p className="text-[10px] text-yellow-200/70 mt-4 italic">
                              * আপনার সম্পদ নিসাব (৳ {NISAB_AMOUNT.toLocaleString('bn-BD')}) এর নিচে।
                            </p>
                          )}
                        </div>
                      </div>
                      
                      <button 
                        onClick={generatePDF}
                        className="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold hover:bg-black transition-all flex items-center justify-center shadow-lg group active:scale-95"
                      >
                        <Download className="w-5 h-5 mr-2 text-emerald-400 group-hover:animate-bounce" /> 
                        রিপোর্ট ডাউনলোড করুন
                      </button>

                      <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-100">
                        <h5 className="text-emerald-800 font-bold text-sm mb-2 flex items-center gap-2">
                          <Info className="w-4 h-4" /> গুরুত্বপূর্ণ নোট
                        </h5>
                        <p className="text-xs text-emerald-700 leading-relaxed">
                          যাকাত ফরজ হওয়ার জন্য সম্পদের ওপর এক চন্দ্রবছর অতিবাহিত হওয়া শর্ত। আপনার সকল যাকাতযোগ্য সম্পদের বর্তমান বাজারমূল্য এখানে প্রদান করুন।
                        </p>
                      </div>
                    </div>
                  </div>
                </section>
              )}

              {activeTab === 'tracker' && (
                <section className="max-w-4xl mx-auto">
                  <h2 className="text-3xl font-bold text-brand-green mb-8 flex items-center gap-3">
                    <ListChecks className="w-8 h-8" /> যাকাত বিতরণ ট্র্যাকার
                  </h2>
                  <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 mb-8">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-500">গ্রহীতার নাম</label>
                        <input 
                          type="text" 
                          value={newEntry.name}
                          onChange={e => setNewEntry(prev => ({ ...prev, name: e.target.value }))}
                          className="w-full p-3 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-brand-emerald" 
                          placeholder="নাম লিখুন"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-500">টাকার পরিমাণ</label>
                        <input 
                          type="number" 
                          value={newEntry.amount}
                          onChange={e => setNewEntry(prev => ({ ...prev, amount: e.target.value }))}
                          className="w-full p-3 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-brand-emerald" 
                          placeholder="৳ 0.00"
                        />
                      </div>
                      <div className="flex items-end">
                        <button 
                          onClick={addToTracker}
                          className="w-full bg-brand-green text-white font-bold py-3.5 rounded-xl hover:bg-emerald-900 transition-colors shadow-md active:scale-95"
                        >
                          এন্ট্রি যোগ করুন
                        </button>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead className="bg-slate-50">
                          <tr>
                            <th className="p-4 border-b text-xs font-bold text-slate-500 uppercase">গ্রহীতার নাম</th>
                            <th className="p-4 border-b text-xs font-bold text-slate-500 uppercase">পরিমাণ</th>
                            <th className="p-4 border-b text-xs font-bold text-slate-500 uppercase">তারিখ</th>
                            <th className="p-4 border-b text-xs font-bold text-slate-500 uppercase text-center">অ্যাকশন</th>
                          </tr>
                        </thead>
                        <tbody>
                          {trackerEntries.length === 0 ? (
                            <tr>
                              <td colSpan={4} className="p-12 text-center text-slate-400 italic">
                                কোনো এন্ট্রি পাওয়া যায়নি। নতুন এন্ট্রি যোগ করুন।
                              </td>
                            </tr>
                          ) : (
                            trackerEntries.map(entry => (
                              <motion.tr 
                                layout
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                key={entry.id} 
                                className="hover:bg-slate-50 transition-colors group"
                              >
                                <td className="p-4 border-b font-bold text-slate-700">{entry.name}</td>
                                <td className="p-4 border-b text-emerald-700 font-bold">৳ {entry.amount.toLocaleString('bn-BD')}</td>
                                <td className="p-4 border-b text-slate-500 text-sm">{entry.date}</td>
                                <td className="p-4 border-b text-center">
                                  <button 
                                    onClick={() => deleteEntry(entry.id)}
                                    className="text-slate-300 hover:text-red-500 transition-colors p-2 rounded-lg hover:bg-red-50"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </td>
                              </motion.tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </section>
              )}

              {activeTab === 'location' && (
                <section>
                  <h2 className="text-3xl font-bold text-brand-green mb-8 flex items-center gap-3">
                    <MapPin className="w-8 h-8" /> যাকাত বিতরণ এলাকা
                  </h2>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <div className="bg-white p-4 rounded-3xl shadow-lg border border-slate-200 h-[450px] overflow-hidden">
                      <iframe 
                        src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3651.9024424301395!2d90.3901748!3d23.7508665!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMjPCsDQ1JDAzLjEiTiA5MMKwMjMnMjQuNiJF!5e0!3m2!1sen!2sbd!4v1645000000000!5m2!1sen!2sbd" 
                        width="100%" 
                        height="100%" 
                        style={{ border: 0 }} 
                        allowFullScreen 
                        loading="lazy"
                        className="rounded-2xl"
                      ></iframe>
                    </div>
                    <div className="space-y-6">
                      <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200">
                        <h3 className="font-bold text-brand-green text-xl mb-6 border-b border-slate-100 pb-4 flex items-center gap-2">
                          <MapPin className="w-5 h-5 text-red-500" /> নির্ধারিত বিতরণ কেন্দ্রসমূহ
                        </h3>
                        <ul className="space-y-6">
                          {[
                            { name: 'হালিমা কম্পিউটার সেন্টার (প্রধান কেন্দ্র)', address: 'উত্তর বাড্ডা, ঢাকা-১২১২', icon: MapPin },
                            { name: 'আঞ্চলিক অফিস - সিলেট', address: 'জিন্দাবাজার, সিলেট সদর', icon: MapPin },
                            { name: 'আঞ্চলিক অফিস - চট্টগ্রাম', address: 'আগ্রাবাদ এক্সেস রোড', icon: MapPin },
                          ].map((loc, i) => (
                            <li key={i} className="flex items-start group">
                              <div className="bg-red-50 p-2.5 rounded-xl mr-4 group-hover:bg-red-100 transition-colors">
                                <loc.icon className="w-5 h-5 text-red-500" />
                              </div>
                              <div>
                                <p className="font-bold text-slate-800 group-hover:text-brand-green transition-colors">{loc.name}</p>
                                <p className="text-sm text-slate-500">{loc.address}</p>
                              </div>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="bg-blue-50 p-6 rounded-3xl border border-blue-100">
                        <p className="text-blue-800 text-sm leading-relaxed">
                          <strong>বিঃদ্রঃ:</strong> আমাদের সকল কেন্দ্র সকাল ৯টা থেকে বিকাল ৫টা পর্যন্ত খোলা থাকে। যাকাত বিতরণের জন্য আগে থেকে যোগাযোগ করার অনুরোধ রইল।
                        </p>
                      </div>
                    </div>
                  </div>
                </section>
              )}

              {activeTab === 'fitra' && (
                <section>
                  <h2 className="text-3xl font-bold text-brand-green mb-8 flex items-center gap-3">
                    <Moon className="w-8 h-8" /> ফিতরা ও সাধারণ সাদাকা গাইড
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="bg-white p-8 rounded-3xl border-t-8 border-yellow-500 shadow-sm hover:shadow-md transition-shadow">
                      <h3 className="text-2xl font-bold text-brand-green mb-4">সাদাকাতুল ফিতর (২০২৬)</h3>
                      <div className="prose prose-slate max-w-none text-slate-600 space-y-4 text-sm leading-relaxed">
                        <p>
                          <strong>১. ফিতরা কার ওপর ওয়াজিব?</strong><br />
                          ঈদুল ফিতরের দিন সুবহে সাদিকের সময় যার কাছে যাকাতের নিসাব পরিমাণ সম্পদ নিত্যপ্রয়োজনীয় জিনিসের অতিরিক্ত হিসেবে বিদ্যমান থাকে, তার ওপর ফিতরা আদায় করা ওয়াজিব।
                        </p>
                        <p>
                          <strong>২. কখন আদায় করতে হয়?</strong><br />
                          উত্তম সময়: ঈদের নামাজের উদ্দেশ্যে ঈদগাহে যাওয়ার আগে আদায় করা সবচেয়ে উত্তম। রমজান চলাকালীন যেকোনো সময় আদায় করা যায়।
                        </p>
                        <div className="bg-yellow-50 p-5 rounded-2xl border border-yellow-100 mt-6">
                          <p className="font-bold text-sm text-yellow-800 mb-3 uppercase tracking-wider">প্রতি জনপ্রতি ফিতরার হার (সম্ভাব্য):</p>
                          <ul className="space-y-2">
                            <li className="flex justify-between items-center border-b border-yellow-200/50 pb-2">
                              <span>🍞 আটা (১.৬৫ কেজি)</span>
                              <span className="font-bold">৳ ১১৫ (সর্বনিম্ন)</span>
                            </li>
                            <li className="flex justify-between items-center border-b border-yellow-200/50 pb-2">
                              <span>🍇 কিসমিস (৩.৩ কেজি)</span>
                              <span className="font-bold">৳ ১,৯৮০</span>
                            </li>
                            <li className="flex justify-between items-center">
                              <span>🌴 খেজুর (৩.৩ কেজি)</span>
                              <span className="font-bold">৳ ২,৬৪০</span>
                            </li>
                          </ul>
                        </div>
                      </div>
                    </div>
                    
                    <div className="bg-white p-8 rounded-3xl border-t-8 border-blue-500 shadow-sm hover:shadow-md transition-shadow">
                      <h3 className="text-2xl font-bold text-blue-800 mb-4">সাধারণ সাদাকা ও দান</h3>
                      <div className="space-y-6">
                        <div className="bg-slate-50 p-6 rounded-2xl italic text-slate-600 border-l-4 border-blue-500">
                          "যারা নিজেদের ধন-সম্পদ আল্লাহর পথে ব্যয় করে, তাদের দৃষ্টান্ত একটি বীজের মতো, যা সাতটি শীষ উৎপন্ন করে এবং প্রতিটি শীষে থাকে ১০০টি দানা।" 
                          <p className="not-italic font-bold text-xs mt-2 text-slate-400">— সূরা বাকারা: ২৬১</p>
                        </div>
                        <div className="space-y-4">
                          <h4 className="font-bold text-blue-900 flex items-center gap-2">
                            <HandHeart className="w-5 h-5" /> সাদাকা জারিয়া
                          </h4>
                          <p className="text-sm text-slate-600 leading-relaxed">
                            মসজিদ নির্মাণ, টিউবওয়েল স্থাপন বা দ্বীনি ইলম প্রসারে ব্যয় করা হলো সাদাকায়ে জারিয়া, যার সওয়াব মৃত্যুর পরেও অব্যাহত থাকে। এটি একটি স্থায়ী বিনিয়োগ যা আখেরাতে আপনার জন্য ছায়া হয়ে দাঁড়াবে।
                          </p>
                        </div>
                        <div className="bg-blue-50 p-5 rounded-2xl border border-blue-100">
                          <p className="text-blue-800 text-sm font-medium">
                            দান সম্পদ কমায় না, বরং বরকত বৃদ্ধি করে। আপনার সামর্থ্য অনুযায়ী নিয়মিত সাদাকা করার অভ্যাস গড়ে তুলুন।
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </section>
              )}

              {activeTab === 'quran' && (
                <section className="max-w-4xl mx-auto">
                  <h2 className="text-3xl font-bold text-brand-green mb-10 border-b-4 border-yellow-500 pb-4 inline-block">
                    কুরআন ও হাদিসের দলিল
                  </h2>
                  <div className="grid gap-8">
                    {[
                      { 
                        arabic: "وَأَقِيمُوا الصَّلَاةَ وَآتُوا الزَّكَاةَ ۚ", 
                        bangla: "তোমরা নামাজ কায়েম করো এবং যাকাত প্রদান করো।", 
                        ref: "[আল-বাকারা: ১১০]" 
                      },
                      { 
                        arabic: "خُذْ مِنْ أَمْوَالِهِمْ صَدَقَةً تُطَهِّرُهُمْ وَتُزَكِّيهِم بِهَا", 
                        bangla: "তাদের সম্পদ থেকে যাকাত গ্রহণ করুন, যা দিয়ে আপনি তাদেরকে পবিত্র ও পরিশুদ্ধ করবেন।", 
                        ref: "[আত-তাওবাহ: ১০৩]" 
                      },
                      { 
                        arabic: "وَالَّذِينَ هُمْ لِلزََّاةِ فَاعِلُونَ", 
                        bangla: "এবং যারা যাকাত দানে সক্রিয়।", 
                        ref: "[আল-মুমিনুন: ৪]" 
                      }
                    ].map((item, i) => (
                      <motion.div 
                        whileHover={{ scale: 1.02 }}
                        key={i} 
                        className="bg-white p-8 rounded-3xl shadow-sm border-r-8 border-brand-green relative overflow-hidden group"
                      >
                        <div className="absolute top-0 left-0 w-1 h-full bg-slate-100 group-hover:bg-brand-green transition-colors" />
                        <p className="arabic-text mb-4 group-hover:text-emerald-700 transition-colors">{item.arabic}</p>
                        <p className="font-bold text-slate-700 text-lg mb-1">{item.bangla}</p>
                        <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">{item.ref}</p>
                      </motion.div>
                    ))}
                  </div>
                </section>
              )}

              {activeTab === 'rules' && (
                <section>
                  <div className="mb-10 border-b-2 border-slate-200 pb-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                    <div>
                      <h2 className="text-3xl md:text-4xl font-bold text-brand-green uppercase">যাকাত বন্টনের ৮টি খাত</h2>
                      <p className="text-slate-500 mt-1">যাকাতের অর্থ যেখানে ব্যয় করা যাবে</p>
                    </div>
                    <span className="bg-yellow-100 text-yellow-800 text-xs font-bold px-4 py-2 rounded-full uppercase tracking-wider shadow-sm border border-yellow-200">
                      সূরা আত-তাওবাহ: ৬০
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[
                      { title: '১. ফকির (Fakir)', desc: 'যার সামান্য সম্পদ আছে কিন্তু তা দিয়ে জীবনধারণের মৌলিক প্রয়োজন মেটে না।', icon: HandHeart },
                      { title: '২. মিসকীন (Miskin)', desc: 'ফকিরের চেয়েও বেশি অভাবগ্রস্ত। যার কাছে কিছুই নেই এবং লজ্জায় কারো কাছে হাত পাতে না।', icon: HandHeart },
                      { title: '৩. আমিলিন', desc: 'যারা সরকারিভাবে যাকাত সংগ্রহ, হিসাবরক্ষণ ও বন্টনের কাজে নিয়োজিত।', icon: ListChecks },
                      { title: '৪. মুয়াল্লাফাতুল কুলুব', desc: 'যাদের ঈমান মজবুত করতে বা ইসলামের প্রতি আগ্রহী করে তুলতে আর্থিক সহায়তা প্রয়োজন।', icon: Moon },
                      { title: '৫. রিকাব', desc: 'দাস মুক্তি ও বন্দি মুক্তি। বর্তমানে এটি ঋণের দায়ে বন্দিদের ক্ষেত্রে প্রযোজ্য হতে পারে।', icon: BookOpen },
                      { title: '৬. আল-গারিমীন (ঋণগ্রস্ত)', desc: 'এমন ব্যক্তি যিনি বৈধ প্রয়োজনে ঋণ নিয়েছেন কিন্তু তা পরিশোধ করার ক্ষমতা নেই।', icon: Calculator },
                      { title: '৭. ফি-সাবিলিল্লাহ', desc: 'আল্লাহর পথে দ্বীন প্রচার বা দ্বীনি ইলম অর্জনকারীদের জন্য এটি প্রযোজ্য।', icon: BookOpen },
                      { title: '৮. ইবনুস সাবিল (মুসাফির)', desc: 'সফররত অবস্থায় কোনো ব্যক্তি নিঃস্ব হয়ে পড়লে তাকে গন্তব্যে পৌঁছানোর জন্য।', icon: MapPin },
                    ].map((item, i) => (
                      <div key={i} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 hover:shadow-md hover:border-brand-emerald transition-all group">
                        <div className="flex items-start">
                          <div className="bg-emerald-50 text-brand-emerald w-12 h-12 rounded-2xl flex items-center justify-center mr-4 group-hover:bg-brand-green group-hover:text-white transition-all shadow-sm">
                            <item.icon className="w-6 h-6" />
                          </div>
                          <div className="flex-1">
                            <h4 className="font-bold text-slate-800 text-lg mb-2 group-hover:text-brand-green transition-colors">{item.title}</h4>
                            <p className="text-sm text-slate-500 leading-relaxed">{item.desc}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-12 p-6 bg-yellow-50 rounded-3xl border-l-8 border-yellow-400 shadow-sm">
                    <p className="text-sm text-yellow-900 leading-relaxed">
                      <strong>দ্রষ্টব্য:</strong> যাকাত প্রদানের সময় আপনার নিকটাত্মীয়দের (যেমন ভাই, বোন, ফুফু, মামা) অগ্রাধিকার দেওয়া উত্তম যদি তারা অভাবী হন। তবে নিজের পিতামাতা, সন্তান বা স্ত্রীকে যাকাত দেওয়া জায়েজ নয়।
                    </p>
                  </div>
                </section>
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* PDF Template (Hidden) */}
      <div id="pdf-template" className="fixed -left-[9999px] top-0 w-[190mm] bg-white text-black p-[40px] font-sans">
        <div className="text-center border-b-4 border-brand-green pb-6 mb-8">
          <h1 className="text-brand-green text-3xl font-bold mb-1">HALIMA COMPUTER & STATIONARIES</h1>
          <p className="text-xl text-slate-500">যাকাত হিসাব ও প্রত্যয়নপত্র - ২০২৬</p>
        </div>
        
        <div className="grid grid-cols-2 gap-4 mb-8 text-sm">
          <div>
            <p><strong>যাকাতদাতার নাম:</strong> {userData.name || '..................'}</p>
            <p><strong>ঠিকানা:</strong> {userData.address || '..................'}</p>
          </div>
          <div className="text-right">
            <p><strong>তারিখ:</strong> {userData.date}</p>
            <p><strong>নিসাব:</strong> ৳ {NISAB_AMOUNT.toLocaleString('bn-BD')}</p>
          </div>
        </div>

        <table className="w-full border-collapse mb-8">
          <thead>
            <tr className="bg-brand-green text-white">
              <th className="p-3 border border-slate-200 text-left">সম্পদের বিবরণ</th>
              <th className="p-3 border border-slate-200 text-right">পরিমাণ (টাকা)</th>
            </tr>
          </thead>
          <tbody>
            {assets.filter(a => a.value > 0).map(asset => (
              <tr key={asset.id}>
                <td className="p-3 border border-slate-200">{asset.label}</td>
                <td className="p-3 border border-slate-200 text-right">৳ {asset.value.toLocaleString('bn-BD')}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="font-bold bg-slate-50">
              <td className="p-3 border border-slate-200">মোট যাকাতযোগ্য সম্পদ</td>
              <td className="p-3 border border-slate-200 text-right">৳ {totalWealth.toLocaleString('bn-BD')}</td>
            </tr>
            <tr className="font-bold text-brand-green text-lg">
              <td className="p-3 border border-slate-200">প্রদেয় যাকাত (২.৫%)</td>
              <td className="p-3 border border-slate-200 text-right">
                {zakatAmount > 0 ? `৳ ${zakatAmount.toLocaleString('bn-BD')}` : 'যাকাত ফরজ হয়নি'}
              </td>
            </tr>
          </tfoot>
        </table>
        
        <div className="border-2 border-brand-green p-6 rounded-2xl bg-slate-50 mb-12">
          <p className="font-bold underline mb-3 text-brand-green">প্রত্যয়নপত্র:</p>
          <p className="text-sm leading-relaxed text-justify text-slate-700">
            আমি এই মর্মে প্রত্যয়ন করছি যে, উপরোক্ত যাকাত হিসাবটি ইসলামী শরীয়াহ মোতাবেক সর্বশেষ নিসাব (৳ {NISAB_AMOUNT.toLocaleString('bn-BD')}) এবং ২.৫% হার অনুযায়ী গণনা করা হয়েছে। উল্লিখিত সম্পদের মালিক যদি নিসাব পরিমাণ সম্পদের মালিক হন এবং ১ বছর পূর্ণ হয়, তবে তাঁর ওপর উক্ত পরিমাণ যাকাত আদায় করা ফরজ। আল্লাহ আমাদের দান কবুল করুন।
          </p>
        </div>

        <div className="grid grid-cols-2 gap-20 mt-20">
          <div className="text-center">
            <div className="border-t border-black pt-2">
              <p className="text-xs font-bold">কর্তৃপক্ষের স্বাক্ষর</p>
            </div>
          </div>
          <div className="text-center">
            <div className="border-t border-black pt-2">
              <p className="text-xs font-bold">বিশিষ্ট আলেমের স্বাক্ষর</p>
            </div>
          </div>
        </div>
      </div>

      <footer className="bg-slate-900 text-white p-8 text-center border-t border-slate-800">
        <div className="max-w-4xl mx-auto">
          <p className="text-yellow-500 font-bold text-lg mb-2">HALIMA COMPUTER & STATIONARIES</p>
          <div className="flex flex-col md:flex-row items-center justify-center gap-2 md:gap-6 text-sm text-slate-400">
            <p>ডিজাইন ও ডেভেলপমেন্ট: <span className="text-white font-bold">মোঃ আলবাব হোসেন</span></p>
            <div className="hidden md:block w-1 h-1 bg-slate-700 rounded-full" />
            <p>যোগাযোগ: ০১৯১২৩৯১১৬৬</p>
          </div>
          <p className="text-[10px] opacity-40 mt-6 uppercase tracking-[0.2em]">&copy; ২০২৬ সকল স্বত্ব সংরক্ষিত</p>
        </div>
      </footer>
    </div>
  );
}
