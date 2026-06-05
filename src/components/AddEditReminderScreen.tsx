import React, { useState, useEffect } from 'react';
import { Reminder } from '../types';
import { ArrowLeft, AlertCircle, Calendar as CalendarIcon, Clock, Bell, UserPlus } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface AddEditReminderScreenProps {
  onBackClick: () => void;
  onSaveReminder: (data: {
    title: string;
    message: string;
    targetTime: number;
    repeatType: 'NONE' | 'DAILY' | 'WEEKLY' | 'MONTHLY';
    category: 'General' | 'Work' | 'Personal' | 'Health' | 'Future Message';
    recipient: string | null;
  }) => void;
}

export const AddEditReminderScreen: React.FC<AddEditReminderScreenProps> = ({
  onBackClick,
  onSaveReminder
}) => {
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'General' | 'Work' | 'Personal' | 'Health' | 'Future Message'>('General');
  const [recipient, setRecipient] = useState('');
  const [selectedRepeatType, setSelectedRepeatType] = useState<'NONE' | 'DAILY' | 'WEEKLY' | 'MONTHLY'>('NONE');

  const categories: Array<'General' | 'Work' | 'Personal' | 'Health' | 'Future Message'> = [
    'General', 'Work', 'Personal', 'Health', 'Future Message'
  ];

  const repeatOptions: Array<{ code: 'NONE' | 'DAILY' | 'WEEKLY' | 'MONTHLY'; label: string }> = [
    { code: 'NONE', label: 'One-time' },
    { code: 'DAILY', label: 'Daily' },
    { code: 'WEEKLY', label: 'Weekly' },
    { code: 'MONTHLY', label: 'Monthly' }
  ];

  // Logic to initialize target time 5 minutes into the future
  const getFutureTime = () => {
    const d = new Date();
    d.setMinutes(d.getMinutes() + 5);
    return d;
  };

  const initialFuture = getFutureTime();
  const pad = (n: number) => n.toString().padStart(2, '0');

  // Input bindings for HTML date and time inputs
  const [dateInput, setDateInput] = useState(
    `${initialFuture.getFullYear()}-${pad(initialFuture.getMonth() + 1)}-${pad(initialFuture.getDate())}`
  );
  const [timeInput, setTimeInput] = useState(
    `${pad(initialFuture.getHours())}:${pad(initialFuture.getMinutes())}`
  );

  const [scheduledEpoch, setScheduledEpoch] = useState<number>(initialFuture.getTime());
  const [isTimeInPastWarning, setIsTimeInPastWarning] = useState(false);
  const [validationErrorString, setValidationErrorString] = useState<string | null>(null);

  // Recalculate Epoch & Past time warning whenever inputs modify
  useEffect(() => {
    if (dateInput && timeInput) {
      const [year, month, day] = dateInput.split('-').map(Number);
      const [hour, minute] = timeInput.split(':').map(Number);
      
      const targetDate = new Date(year, month - 1, day, hour, minute, 0, 0);
      const targetMillis = targetDate.getTime();
      
      setScheduledEpoch(targetMillis);
      setIsTimeInPastWarning(targetMillis < Date.now());
    }
  }, [dateInput, timeInput]);

  // Periodic checker to update warning if current time advances past scheduled Epoch
  useEffect(() => {
    const interval = setInterval(() => {
      setIsTimeInPastWarning(scheduledEpoch < Date.now());
    }, 5000);
    return () => clearInterval(interval);
  }, [scheduledEpoch]);

  const handleSave = () => {
    setValidationErrorString(null);

    if (!title.trim()) {
      setValidationErrorString("Title cannot be empty!");
      return;
    }
    if (!message.trim()) {
      setValidationErrorString("Message description cannot be empty!");
      return;
    }
    if (selectedCategory === 'Future Message' && !recipient.trim()) {
      setValidationErrorString("Please supply a Recipient Name or Phone Coordinate!");
      return;
    }

    onSaveReminder({
      title: title.trim(),
      message: message.trim(),
      targetTime: scheduledEpoch,
      repeatType: selectedRepeatType,
      category: selectedCategory,
      recipient: selectedCategory === 'Future Message' ? recipient.trim() : null
    });
  };

  const getCategoryColor = (cat: string) => {
    switch (cat) {
      case 'Work': return { bg: 'bg-indigo-50 border-indigo-200', text: 'text-indigo-700' };
      case 'Personal': return { bg: 'bg-amber-50 border-amber-200', text: 'text-amber-700' };
      case 'Health': return { bg: 'bg-emerald-50 border-emerald-200', text: 'text-emerald-700' };
      case 'Future Message': return { bg: 'bg-rose-50 border-rose-200', text: 'text-rose-700' };
      default: return { bg: 'bg-blue-50 border-blue-200', text: 'text-blue-700' };
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#f8fafc] font-sans antialiased text-slate-800 pb-16">
      
      {/* Top Header AppBar Row */}
      <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 shrink-0 sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <button
            onClick={onBackClick}
            className="p-2 text-slate-650 hover:bg-slate-100 rounded-lg transition"
            aria-label="Back to home"
          >
            <ArrowLeft className="w-5 h-5 text-slate-700" />
          </button>
          <span className="font-bold text-sm tracking-tight text-slate-950">Create New Action Trigger</span>
        </div>

        <button
          onClick={handleSave}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-1.5 rounded-md text-xs font-bold shadow-xs transition-all cursor-pointer"
        >
          Confirm Schedule
        </button>
      </header>

      <div className="max-w-xl mx-auto px-5 mt-6 space-y-5">
        
        {/* Dynamic Alerts inside high density viewport */}
        <AnimatePresence>
          {validationErrorString && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="bg-rose-50 text-rose-700 border border-rose-100 rounded-lg overflow-hidden shadow-xs"
            >
              <div className="p-3.5 flex items-center gap-2.5">
                <AlertCircle className="w-5 h-5 flex-shrink-0 text-rose-600" />
                <span className="text-xs font-bold leading-normal">{validationErrorString}</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Past Warning alerting system */}
        <AnimatePresence>
          {isTimeInPastWarning && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="bg-amber-50 text-amber-800 rounded-lg overflow-hidden border border-amber-200 shadow-xs"
            >
              <div className="p-3.5 flex items-center gap-2.5">
                <Clock className="w-5 h-5 flex-shrink-0 text-amber-600" />
                <span className="text-xs font-bold leading-normal">
                  Immediate Alarm mode: Selected scheduled is in past, causing instant notification pop-up.
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Form panel bento element */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 shadow-xs">
          
          {/* Title row */}
          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 px-1 block">
              Reminder Title
            </label>
            <input
              type="text"
              placeholder="e.g. compound interest audit, birthday letters"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-md text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 font-medium"
              id="add_reminder_title_input"
              required
            />
          </div>

          {/* Description body context */}
          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 px-1 block">
              Message Context Body
            </label>
            <textarea
              placeholder="Describe what alert should echo when timer triggers (supports offline, system sound, and push triggers)..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={4}
              className="w-full px-4 py-3 bg-white border border-slate-200 rounded-md text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 font-medium leading-relaxed resize-none"
              id="add_reminder_body_input"
              required
            />
          </div>

          {/* Category badges selective selection */}
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-1 block">
              Select Collection
            </label>
            <div className="flex flex-wrap gap-1.5 px-0.5">
              {categories.map((cat) => {
                const isSel = cat === selectedCategory;
                const cStyle = getCategoryColor(cat);
                const emoji = cat === 'Work' ? '💼' : cat === 'Personal' ? '🏠' : cat === 'Health' ? '💊' : cat === 'Future Message' ? '✉️' : '🔔';
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1.5 rounded text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all border ${
                      isSel
                        ? 'bg-indigo-600 border-indigo-600 text-white shadow-xs'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <span>{emoji}</span>
                    <span>{cat}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Recipient conditional render input */}
          <AnimatePresence>
            {selectedCategory === 'Future Message' && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="pt-2 border-t border-slate-100 mt-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 px-1 block">
                    Recipient Coordinates
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <UserPlus className="w-4 h-4 text-slate-400" />
                    </span>
                    <input
                      type="text"
                      placeholder="e.g. +1 (555-2201) or email self"
                      value={recipient}
                      onChange={(e) => setRecipient(e.target.value)}
                      className="w-full pl-9 pr-4 py-2.5 bg-white border border-slate-200 rounded-md text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 font-medium"
                      id="add_reminder_recipient_input"
                    />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Schedule Selectors DateTime block */}
          <div className="space-y-2 pt-2 border-t border-slate-150">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-1 block">
              Scheduled Date & Time Limits
            </label>
            <div className="grid grid-cols-2 gap-3">
              {/* Date Input */}
              <div className="relative bg-slate-50 hover:bg-slate-100 transition text-slate-800 rounded-md px-3 py-2 flex items-center gap-2 cursor-pointer border border-slate-200">
                <CalendarIcon className="w-4 h-4 flex-shrink-0 text-slate-400" />
                <input
                  type="date"
                  value={dateInput}
                  onChange={(e) => setDateInput(e.target.value)}
                  className="w-full bg-transparent border-none text-xs font-semibold text-slate-700 focus:outline-none cursor-pointer"
                  style={{ colorScheme: 'light' }}
                  id="date_picker_trigger"
                />
              </div>

              {/* Time Input */}
              <div className="relative bg-slate-50 hover:bg-slate-100 transition text-slate-800 rounded-md px-3 py-2 flex items-center gap-2 cursor-pointer border border-slate-200">
                <Clock className="w-4 h-4 flex-shrink-0 text-slate-400" />
                <input
                  type="time"
                  value={timeInput}
                  onChange={(e) => setTimeInput(e.target.value)}
                  className="w-full bg-transparent border-none text-xs font-semibold text-slate-700 focus:outline-none cursor-pointer"
                  id="time_picker_trigger"
                />
              </div>
            </div>
          </div>

          {/* Recurrence selection options layout */}
          <div className="space-y-2 pt-2 border-t border-slate-150">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-1 block">
              Recurrence Setting
            </label>
            <div className="grid grid-cols-4 gap-1.5">
              {repeatOptions.map((opt) => {
                const isSelected = opt.code === selectedRepeatType;
                return (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => setSelectedRepeatType(opt.code)}
                    className={`py-2 rounded text-xs font-semibold border transition text-center select-none cursor-pointer ${
                      isSelected
                        ? 'bg-indigo-55 bg-indigo-600 text-white border-indigo-600'
                        : 'bg-white border-slate-200 text-slate-650 hover:bg-slate-50'
                    }`}
                    id={`repeat_option_${opt.code}`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

        </div>

        {/* Safe Create Action Buttons */}
        <div className="flex gap-3 pt-4">
          <button
            onClick={onBackClick}
            className="flex-1 h-11 bg-slate-200 hover:bg-slate-300 transition text-slate-800 rounded-md text-xs font-bold cursor-pointer transition-all"
          >
            Cancel Back
          </button>
          
          <button
            onClick={handleSave}
            className="flex-1 h-11 bg-indigo-600 hover:bg-indigo-700 transition text-white rounded-md text-xs font-bold flex items-center justify-center gap-2 cursor-pointer shadow-xs transition-all"
            id="save_reminder_button"
          >
            <Bell className="w-4 h-4" />
            <span>Schedule Trigger</span>
          </button>
        </div>

      </div>
    </div>
  );
};
