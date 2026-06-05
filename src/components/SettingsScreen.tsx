import React, { useState } from 'react';
import { UserProfile, Reminder } from '../types';
import { ArrowLeft, Bug, Check, LogOut, Info, AlertTriangle, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';

interface SettingsScreenProps {
  currentUser: UserProfile;
  reminders: Reminder[];
  onBackClick: () => void;
  onLogout: () => void;
  onTriggerTestAlarm: () => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  currentUser,
  reminders,
  onBackClick,
  onLogout,
  onTriggerTestAlarm
}) => {
  const [testFeedbackVisible, setTestFeedbackVisible] = useState(false);

  const handleTestAlert = () => {
    onTriggerTestAlarm();
    setTestFeedbackVisible(true);
    setTimeout(() => {
      setTestFeedbackVisible(false);
    }, 4000);
  };

  const troubleshootingSteps = [
    "Verify that notification banner access can display in this sandbox frame browser tab.",
    "Make sure your audio/sound system is unmuted to hear the clean scheduled chirps and alerts.",
    "Allow browser alarm & reminder permissions when prompted for alerts to pop up dynamically."
  ];

  const initials = currentUser.fullName
    .split(' ')
    .filter(Boolean)
    .map(n => n.charAt(0).toUpperCase())
    .join('') || currentUser.username.slice(0, 2).toUpperCase();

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
          <span className="font-bold text-sm tracking-tight text-slate-950">System Configuration & Profile</span>
        </div>

        <button
          onClick={onLogout}
          className="bg-rose-600 hover:bg-rose-700 text-white px-4 py-1.5 rounded-md text-xs font-bold shadow-xs transition"
        >
          Logout Session
        </button>
      </header>

      <div className="max-w-xl mx-auto px-5 mt-6 space-y-6">
        
        {/* Profile Highlight Card with High Density design theme */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full bg-linear-to-r from-indigo-500 to-indigo-700 rounded-xl p-5 text-white shadow-xs flex items-center gap-5"
        >
          {/* Avatar circles */}
          <div className="w-14 h-14 bg-white/20 border border-white/20 rounded-full flex items-center justify-center font-bold text-white text-xl">
            {initials.slice(0, 2)}
          </div>

          <div>
            <span className="text-[9px] font-extrabold uppercase tracking-widest text-indigo-200">Logged in profile</span>
            <h2 className="text-lg font-bold leading-tight mt-0.5">{currentUser.fullName}</h2>
            <div className="flex items-center gap-1.5 mt-1 text-xs text-indigo-100">
              <span>{currentUser.email}</span>
              <span>•</span>
              <span className="font-mono">@{currentUser.username}</span>
            </div>
          </div>
        </motion.div>

        {/* Device Integration Sandbox Card */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="w-full bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4"
        >
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-indigo-50 text-indigo-700 border border-indigo-100 rounded-md flex items-center justify-center">
              <Bug className="w-4.5 h-4.5" />
            </div>
            <h3 className="font-bold text-sm text-slate-900">Device Integration Sandbox</h3>
          </div>

          <p className="text-xs text-slate-500 leading-relaxed">
            Trigger a real-time system alarm delay (1.5 seconds) to immediately check if your browser's notification systems are receiving from the scheduler.
          </p>

          <button
            onClick={handleTestAlert}
            className="w-full h-11 bg-indigo-600 hover:bg-indigo-700 text-white rounded-md text-xs font-bold flex items-center justify-center gap-2 transition shadow-xs cursor-pointer"
            id="verify_trigger_button"
          >
            <Bug className="w-4 h-4" />
            <span>Dispatch Test Chime Alert (1.5s delay)</span>
          </button>

          {testFeedbackVisible && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="w-full bg-emerald-50 border border-emerald-100 rounded-md p-2.5 flex items-center justify-center gap-2"
            >
              <Check className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              <span className="text-[11px] font-bold text-emerald-800">
                Sandbox Alarm set! Let's wait 1.5s for the sound alert dialog...
              </span>
            </motion.div>
          )}
        </motion.div>

        {/* Troubleshooting Step Checklist Block */}
        <div className="space-y-3">
          <h3 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-1">
            Sandbox Troubleshooting Checklist
          </h3>

          <div className="w-full bg-white rounded-xl p-5 border border-slate-200 shadow-xs space-y-3.5">
            {troubleshootingSteps.map((step, idx) => (
              <div key={idx} className="flex gap-3 items-start">
                <div className="w-5 h-5 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-650 flex-shrink-0 flex items-center justify-center text-[10px] font-bold">
                  {idx + 1}
                </div>
                <p className="text-xs text-slate-650 leading-normal mt-0.5">{step}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Security / System Stats Badge footer */}
        <div className="w-full p-4 bg-slate-100 border border-slate-200 rounded-xl flex items-center gap-3">
          <ShieldCheck className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          <div className="min-w-0 flex-1">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Storage Verification</span>
            <span className="text-[11px] font-medium text-slate-700 block truncate mt-0.5">
              Persistent metadata synchronized to central Firestore database.
            </span>
          </div>
        </div>

        {/* Logout Safe Action Button */}
        <button
          onClick={onLogout}
          className="w-full h-11 bg-rose-50 hover:bg-rose-100 border border-rose-250 text-rose-700 rounded-md font-bold text-xs flex items-center justify-center gap-1.5 transition mt-6 cursor-pointer"
          id="logout_button"
        >
          <LogOut className="w-4.5 h-4.5" />
          <span>Exit Safe Session & Clear Cache</span>
        </button>

      </div>
    </div>
  );
};
