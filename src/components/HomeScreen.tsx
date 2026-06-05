import React, { useState } from 'react';
import { UserProfile, Reminder } from '../types';
import { 
  Plus, Search, Settings, Check, Trash2, Bell, Sparkles, Send, 
  Layers, FilterX, HelpCircle, X, Menu, Calendar, Clock, LogOut, ChevronRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface HomeScreenProps {
  currentUser: UserProfile;
  reminders: Reminder[];
  onAddReminderClick: () => void;
  onSettingsClick: () => void;
  onToggleReminderActive: (reminder: Reminder, active: boolean) => void;
  onDeleteReminder: (reminder: Reminder) => void;
}

export const formatTimeMillis = (timeMillis: number): string => {
  const date = new Date(timeMillis);
  return date.toLocaleString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  }).replace(',', ' at');
};

export const HomeScreen: React.FC<HomeScreenProps> = ({
  currentUser,
  reminders,
  onAddReminderClick,
  onSettingsClick,
  onToggleReminderActive,
  onDeleteReminder
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Pending' | 'Sent'>('All');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const categories = ['All', 'General', 'Work', 'Personal', 'Health', 'Future Message'];

  // Dynamic filter query implementation matching Kotlin search rules & Sidebar filters
  const filteredReminders = reminders.filter((item) => {
    const matchesSearch = 
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.message.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.recipient && item.recipient.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesCategory = selectedCategory === 'All' ? true : item.category === selectedCategory;

    let matchesStatus = true;
    if (statusFilter === 'Pending') {
      matchesStatus = !item.isSent;
    } else if (statusFilter === 'Sent') {
      matchesStatus = item.isSent;
    }

    return matchesSearch && matchesCategory && matchesStatus;
  });

  const activeCount = reminders.filter(r => r.isActive && !r.isSent).length;
  const completedCount = reminders.filter(r => r.isSent).length;

  // Upcoming logical reminder: closest targetTime in future, active and not yet sent
  const upcomingReminder = reminders
    .filter(r => r.isActive && !r.isSent && r.targetTime > Date.now())
    .sort((a, b) => a.targetTime - b.targetTime)[0];

  const initials = currentUser.fullName
    .split(' ')
    .filter(Boolean)
    .map(n => n.charAt(0).toUpperCase())
    .join('') || currentUser.username.slice(0, 2).toUpperCase();

  const getCategoryColor = (cat: string) => {
    switch (cat) {
      case 'Work': return { bg: 'bg-indigo-50 border-indigo-200', text: 'text-indigo-700', bullet: 'bg-indigo-500' };
      case 'Personal': return { bg: 'bg-amber-50 border-amber-200', text: 'text-amber-700', bullet: 'bg-amber-500' };
      case 'Health': return { bg: 'bg-emerald-50 border-emerald-200', text: 'text-emerald-700', bullet: 'bg-emerald-500' };
      case 'Future Message': return { bg: 'bg-rose-50 border-rose-200', text: 'text-rose-700', bullet: 'bg-rose-500' };
      default: return { bg: 'bg-blue-50 border-blue-200', text: 'text-blue-700', bullet: 'bg-blue-500' };
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#f8fafc] text-slate-800 font-sans flex overflow-hidden">
      
      {/* 1. Sidebar Container (Desktop always visible, Mobile is toggleable overlay) */}
      <aside className={`
        fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-slate-200 flex flex-col shrink-0 transition-transform duration-300 md:translate-x-0 md:static md:h-screen
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `} id="sidebar_container">
        
        {/* Brand Header */}
        <div className="p-6">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold text-sm shadow-sm">
                ER
              </div>
              <div>
                <span className="font-bold text-base tracking-tight block text-slate-900 leading-tight">Echo</span>
                <span className="text-[10px] text-indigo-600 font-bold tracking-wider uppercase">Reminders</span>
              </div>
            </div>
            
            {/* Mobile close sidebar button */}
            <button 
              onClick={() => setIsSidebarOpen(false)}
              className="p-1 px-2 text-slate-500 hover:bg-slate-100 rounded-md md:hidden"
              aria-label="Close Sidebar"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Quick Filters / Lists Navigation */}
          <span className="text-[10px] uppercase tracking-wider font-extrabold text-slate-400 px-3 block mb-2.5">
            Overview
          </span>
          <nav className="space-y-1 mb-6">
            <button 
              onClick={() => {
                setStatusFilter('All');
                setSelectedCategory('All');
                setIsSidebarOpen(false);
              }}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-md font-medium text-xs transition-all ${
                statusFilter === 'All' && selectedCategory === 'All'
                  ? 'bg-indigo-50 text-indigo-700'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Layers className="w-4 h-4 mr-0.5" />
                <span>All Reminders</span>
              </div>
              <span className="text-[10px] bg-slate-100 font-bold px-2 py-0.5 rounded text-slate-600">
                {reminders.length}
              </span>
            </button>

            <button 
              onClick={() => {
                setStatusFilter('Pending');
                setSelectedCategory('All');
                setIsSidebarOpen(false);
              }}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-md font-medium text-xs transition-all ${
                statusFilter === 'Pending'
                  ? 'bg-indigo-50 text-indigo-700'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 mr-0.5" />
                <span>Scheduled</span>
              </div>
              <span className="text-[10px] bg-[#E8DEF8] font-bold px-2 py-0.5 rounded text-[#21005D]">
                {activeCount}
              </span>
            </button>

            <button 
              onClick={() => {
                setStatusFilter('Sent');
                setSelectedCategory('All');
                setIsSidebarOpen(false);
              }}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-md font-medium text-xs transition-all ${
                statusFilter === 'Sent'
                  ? 'bg-indigo-50 text-indigo-700'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Check className="w-4 h-4 mr-0.5" />
                <span>Delivered</span>
              </div>
              <span className="text-[10px] bg-emerald-50 font-bold px-2 py-0.5 rounded text-emerald-700">
                {completedCount}
              </span>
            </button>
          </nav>

          {/* Collections & Categories Section */}
          <div className="mt-6">
            <span className="text-[10px] uppercase tracking-wider font-extrabold text-slate-400 px-3 block mb-2.5">
              Collections
            </span>
            <div className="space-y-1">
              {categories.slice(1).map((cat) => {
                const colorMap = getCategoryColor(cat);
                const isCatSel = selectedCategory === cat;
                return (
                  <button 
                    key={cat}
                    onClick={() => {
                      setSelectedCategory(cat);
                      setIsSidebarOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-1.5 text-xs rounded transition-all ${
                      isCatSel
                        ? 'bg-indigo-50/70 text-indigo-900 font-semibold border-l-2 border-indigo-600'
                        : 'text-slate-650 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${colorMap.bullet}`}></span>
                      <span>{cat}</span>
                    </div>
                    <ChevronRight className="w-3 h-3 text-slate-400 opacity-60" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Profile Element at standard bottom margin */}
        <div className="mt-auto p-4 border-t border-slate-100 bg-slate-50/50">
          <button 
            onClick={onSettingsClick}
            className="w-full flex items-center gap-3 p-2 rounded-xl hover:bg-white text-left transition"
            id="sidebar_profile_button"
          >
            <div className="w-9 h-9 rounded-full bg-slate-200 border border-slate-300 flex items-center justify-center font-bold text-indigo-700 text-xs">
              {initials.slice(0, 2)}
            </div>
            <div className="flex flex-col overflow-hidden">
              <span className="text-xs font-bold text-slate-800 truncate leading-tight">
                {currentUser.fullName}
              </span>
              <span className="text-[9px] font-extrabold tracking-wider uppercase text-slate-400">
                @{currentUser.username}
              </span>
            </div>
            <Settings className="w-4 h-4 ml-auto text-slate-400 hover:text-slate-600" />
          </button>
        </div>
      </aside>

      {/* 2. Mobile backdrop blur screen cover */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsSidebarOpen(false)}
            className="fixed inset-0 z-30 bg-slate-900/40 backdrop-blur-xs md:hidden"
            id="mobile_sidebar_backdrop"
          />
        )}
      </AnimatePresence>

      {/* 3. Main Dashboard Column Panel */}
      <main className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto">
        
        {/* App Bar / Header Navigation Row */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 shrink-0 sticky top-0 z-20">
          <div className="flex items-center gap-3 w-full max-w-sm md:max-w-md">
            {/* Hamburger Button on small screen */}
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg md:hidden"
              aria-label="Open sidebar drawer"
              id="hamburger_trigger"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Desktop / Global Search Wrapper */}
            <div className="flex items-center bg-slate-100/80 rounded-md px-3 py-1.5 w-full border border-slate-200 max-w-xs md:max-w-sm focus-within:bg-white focus-within:border-indigo-400 transition-all">
              <Search className="w-4 h-4 text-slate-400 mr-2" />
              <input
                type="text"
                placeholder="Search code, texts, recipient..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-transparent border-none text-xs outline-none w-full text-slate-800"
                id="search_bar_input"
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery('')} className="p-0.5">
                  <X className="w-3.5 h-3.5 text-slate-400 hover:text-slate-600" />
                </button>
              )}
            </div>
          </div>

          {/* Quick Header Right actions block */}
          <div className="flex items-center gap-2 md:gap-3">
            {/* Quick settings trigger */}
            <button 
              onClick={onSettingsClick}
              className="p-2 text-slate-400 hover:text-slate-600 rounded-full transition"
              aria-label="Settings Page"
            >
              <Settings className="w-5 h-5" />
            </button>

            {/* Main Action Create CTA button */}
            <button
              onClick={onAddReminderClick}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 md:px-4 md:py-2 rounded-md text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all focus:outline-none cursor-pointer"
              id="create_reminder_header_btn"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Create Reminder</span>
            </button>
          </div>
        </header>

        {/* Inner Content Block */}
        <section className="p-6 md:p-8 flex-1 flex flex-col justify-between max-w-5xl w-full mx-auto space-y-6">
          
          <div>
            {/* View title with metadata density tags */}
            <div className="flex items-end justify-between mb-6">
              <div>
                <h1 className="text-xl md:text-2xl font-bold text-slate-900 tracking-tight">Active Queue Control</h1>
                <p className="text-xs text-slate-500 mt-1">
                  You have <span className="text-indigo-600 font-bold">{activeCount} pending</span> and <span className="text-emerald-600 font-bold">{completedCount} delivered</span> triggers in total.
                </p>
              </div>

              {/* Grid selectors or category tag pill highlights */}
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] bg-indigo-50 border border-indigo-100 text-indigo-700 px-2.5 py-1 rounded font-bold uppercase tracking-wider">
                  Category: {selectedCategory}
                </span>
                {statusFilter !== 'All' && (
                  <span className="text-[10px] bg-slate-100 border border-slate-200 text-slate-700 px-2.5 py-1 rounded font-bold uppercase tracking-wider">
                    Show: {statusFilter}
                  </span>
                )}
              </div>
            </div>

            {/* Upcoming Hero bento banner embedded neatly */}
            {upcomingReminder && (
              <div className="w-full bg-linear-to-r from-indigo-500 to-purple-600 rounded-xl p-5 text-white shadow-xs flex flex-col justify-between relative overflow-hidden mb-6">
                <div>
                  <div className="flex justify-between items-start mb-3">
                    <span className="px-2 py-0.5 bg-white/20 text-white text-[10px] font-bold rounded uppercase tracking-wider backdrop-blur-xs">
                      Next Alarm Due
                    </span>
                    <span className="text-[10px] font-mono opacity-80">ID: ER-001A</span>
                  </div>
                  <h3 className="text-md font-bold text-white line-clamp-1">
                    To: {upcomingReminder.recipient || "Me (" + upcomingReminder.category + ")"}
                  </h3>
                  <p className="text-xs text-white/95 line-clamp-1 mt-1 leading-normal italic">
                    "{upcomingReminder.message}"
                  </p>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-white/20 mt-3">
                  <div className="flex items-center gap-1.5 text-white font-bold text-xs">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{formatTimeMillis(upcomingReminder.targetTime)}</span>
                  </div>
                  <span className="text-[10px] text-white/80">Pending Live Sync</span>
                </div>
              </div>
            )}

            {/* Compact Horizontal Quick Category filtering slider for mobile flexibility */}
            <div className="flex gap-1.5 overflow-x-auto pb-4 scrollbar-none no-scrollbar md:hidden">
              {categories.map((cat) => {
                const matches = cat === selectedCategory;
                return (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1 rounded-full text-[11px] font-bold whitespace-nowrap transition cursor-pointer border ${
                      matches
                        ? 'bg-indigo-600 border-indigo-600 text-white'
                        : 'bg-white border-slate-200 text-slate-650 hover:bg-slate-50'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            {/* Cards Grid layout matching High Density Design exactly */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {filteredReminders.length === 0 ? (
                <div className="col-span-1 sm:col-span-2 py-16 bg-white border border-slate-200 rounded-xl flex flex-col items-center justify-center text-center">
                  <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 mb-3">
                    <FilterX className="w-6 h-6" />
                  </div>
                  <h4 className="text-sm font-bold text-slate-800">No Reminders in View</h4>
                  <p className="text-xs text-slate-500 mt-1 max-w-xs px-4">
                    There are no schedules matching active selection. Create new ones using the "+" trigger block!
                  </p>
                </div>
              ) : (
                filteredReminders.map((reminder) => {
                  const isAlive = !reminder.isSent && reminder.isActive;
                  const cColor = getCategoryColor(reminder.category);
                  return (
                    <div
                      key={reminder.id}
                      className="bg-white border border-slate-200 rounded-xl p-4 hover:border-indigo-300 hover:shadow-md transition-all flex flex-col justify-between group h-40"
                    >
                      {/* Top Meta Details Row */}
                      <div>
                        <div className="flex justify-between items-start mb-2.5">
                          <span className={`px-2 py-0.5 text-[9px] font-bold rounded uppercase tracking-wide border ${cColor.bg} ${cColor.text}`}>
                            {reminder.category}
                          </span>
                          <span className="text-[9px] font-mono text-slate-400">
                            ID: ER-{reminder.id.slice(0, 5).toUpperCase()}
                          </span>
                        </div>

                        {/* Text values */}
                        <div className="min-w-0">
                          <h3 className="font-bold text-slate-800 text-sm leading-snug truncate">
                            {reminder.title}
                          </h3>
                          <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed mt-1 italic">
                            "{reminder.message}"
                          </p>
                          {reminder.recipient && (
                            <span className="text-[10px] text-indigo-600 font-semibold block mt-0.5 truncate">
                              Recipient: {reminder.recipient}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Bottom row actions block */}
                      <div className="flex items-center justify-between pt-2.5 border-t border-slate-100 mt-auto">
                        
                        <div className="flex items-center gap-1.5 text-xs text-slate-600 font-semibold">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          <span className="text-[11px] truncate w-28 md:w-36 text-slate-500">
                            {formatTimeMillis(reminder.targetTime)}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5">
                          {/* Sleek Toggle Switch */}
                          <button
                            onClick={() => onToggleReminderActive(reminder, !reminder.isActive)}
                            disabled={reminder.isSent}
                            className={`w-9 h-5 rounded-full p-0.5 transition relative flex items-center focus:outline-none ${
                              reminder.isSent 
                                ? 'opacity-35 cursor-not-allowed bg-slate-200'
                                : reminder.isActive ? 'bg-indigo-600' : 'bg-slate-200'
                            }`}
                            id={`card_toggle_${reminder.id}`}
                          >
                            <div className={`w-4 h-4 bg-white rounded-full shadow-xs transition transform duration-200 ${
                              reminder.isActive ? 'translate-x-4' : 'translate-x-0'
                            }`} />
                          </button>

                          {/* Delete schedule Button */}
                          <button
                            onClick={() => onDeleteReminder(reminder)}
                            className="p-1 text-slate-400 hover:text-rose-500 hover:bg-slate-50 rounded-md transition"
                            aria-label="Delete alarm"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                      </div>

                    </div>
                  );
                })
              )}
            </div>

          </div>

          {/* Analytics / Sticky Status Footer Panel inside viewport conforming to specifications */}
          <div className="bg-slate-900 text-white rounded-xl p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-md mt-8">
            <div className="flex flex-wrap gap-6 sm:gap-10">
              <div className="flex flex-col">
                <span className="text-indigo-400 text-[9px] font-bold uppercase tracking-widest">Total Triggers</span>
                <span className="text-xl font-bold mt-0.5">{reminders.length}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-emerald-400 text-[9px] font-bold uppercase tracking-widest">Delivered Logs</span>
                <span className="text-xl font-bold mt-0.5">{completedCount}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-amber-400 text-[9px] font-bold uppercase tracking-widest">Pending Sync</span>
                <span className="text-xl font-bold mt-0.5">{activeCount}</span>
              </div>
            </div>
            
            <div className="text-left md:text-right w-full md:w-auto">
              <div className="text-[10px] text-slate-400">Firebase Realtime Sync</div>
              <div className="flex items-center md:justify-end gap-1.5 mt-1">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                <span className="text-xs font-semibold text-slate-200">Connected</span>
              </div>
            </div>
          </div>

        </section>
      </main>

      {/* Floating Action Button for easy quick addition */}
      <button
        onClick={onAddReminderClick}
        className="fixed bottom-6 right-6 w-14 h-14 bg-indigo-600 text-white rounded-full flex items-center justify-center shadow-lg hover:bg-indigo-700 hover:scale-105 active:scale-95 transition-all z-40 md:hidden"
        id="add_reminder_fab"
        aria-label="Add Reminder"
      >
        <Plus className="w-6 h-6" />
      </button>

    </div>
  );
};
