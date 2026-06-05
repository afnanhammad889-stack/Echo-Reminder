import React, { useState, useEffect, useRef } from 'react';
import { UserProfile, Reminder } from './types';
import { LoginScreen } from './components/LoginScreen';
import { HomeScreen } from './components/HomeScreen';
import { AddEditReminderScreen } from './components/AddEditReminderScreen';
import { SettingsScreen } from './components/SettingsScreen';
import { db } from './firebase';
import { 
  collection, query, where, onSnapshot, doc, setDoc, 
  deleteDoc, updateDoc, writeBatch, getDoc, getDocs 
} from 'firebase/firestore';
import { BellRing, Volume2, AlarmClock, CheckCircle, ShieldAlert } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<'splash_checker' | 'login' | 'home' | 'add' | 'settings'>('splash_checker');
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [activeTriggeredReminder, setActiveTriggeredReminder] = useState<Reminder | null>(null);
  
  // Audio chime repeating interval reference
  const ringingIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // 1. Play synthesized purity audio chime using Web Audio API
  const playPurityChime = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      
      // High-tone purity node 1
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.connect(gain1);
      gain1.connect(ctx.destination);
      osc1.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
      gain1.gain.setValueAtTime(0.12, ctx.currentTime);
      gain1.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
      osc1.start();
      osc1.stop(ctx.currentTime + 0.5);
      
      // Secondary tone slightly delayed
      setTimeout(() => {
        if (ctx.state === 'closed') return;
        const osc2 = ctx.createOscillator();
        const gain2 = ctx.createGain();
        osc2.connect(gain2);
        gain2.connect(ctx.destination);
        osc2.frequency.setValueAtTime(880, ctx.currentTime); // A5
        gain2.gain.setValueAtTime(0.12, ctx.currentTime);
        gain2.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
        osc2.start();
        osc2.stop(ctx.currentTime + 0.6);
      }, 150);
    } catch (err) {
      console.warn("Failed to compose system audio chirp feedback:", err);
    }
  };

  // 2. Continuous chiming when activeTriggeredReminder is displayed
  useEffect(() => {
    if (activeTriggeredReminder) {
      playPurityChime();
      ringingIntervalRef.current = setInterval(() => {
        playPurityChime();
      }, 1800);
    } else {
      if (ringingIntervalRef.current) {
        clearInterval(ringingIntervalRef.current);
        ringingIntervalRef.current = null;
      }
    }

    return () => {
      if (ringingIntervalRef.current) {
        clearInterval(ringingIntervalRef.current);
      }
    };
  }, [activeTriggeredReminder]);

  // 3. Auto Login Verification on Mount (Splash Checker stage)
  useEffect(() => {
    const cachedUser = localStorage.getItem('echo_logged_in_user');
    if (cachedUser) {
      try {
        const parsed = JSON.parse(cachedUser) as UserProfile;
        
        // Match / verify against network db
        const userRef = doc(db, 'users', parsed.username);
        getDoc(userRef).then((uDoc) => {
          if (uDoc.exists()) {
            const currentProfile = uDoc.data() as UserProfile;
            setCurrentUser(currentProfile);
            setCurrentScreen('home');
          } else {
            localStorage.removeItem('echo_logged_in_user');
            setCurrentScreen('login');
          }
        }).catch(() => {
          // Fallback to cache if network is down
          setCurrentUser(parsed);
          setCurrentScreen('home');
        });
      } catch (e) {
        localStorage.removeItem('echo_logged_in_user');
        setCurrentScreen('login');
      }
    } else {
      setTimeout(() => {
        setCurrentScreen('login');
      }, 1200);
    }
  }, []);

  // 4. Real-time synchronized subscriber to Reminders doc matching Username UID
  useEffect(() => {
    if (!currentUser) {
      setReminders([]);
      return;
    }

    const qReminders = query(
      collection(db, 'reminders'),
      where('userId', '==', currentUser.username)
    );

    const unsubscribe = onSnapshot(qReminders, (snapshot) => {
      const items: Reminder[] = [];
      snapshot.forEach((doc) => {
        items.push({ id: doc.id, ...doc.data() } as Reminder);
      });
      
      // Chronological sort: newest creation date first
      setReminders(items.sort((a, b) => b.createdAt - a.createdAt));
    }, (err) => {
      console.error("Firestore onSnapshot subscription failed:", err);
    });

    return () => unsubscribe();
  }, [currentUser]);

  // 5. Polling Engine ticking every second to trigger due/past reminders
  useEffect(() => {
    const checkInterval = setInterval(async () => {
      if (!currentUser || reminders.length === 0 || activeTriggeredReminder) return;

      const now = Date.now();
      // Find the first active reminder whose schedule has arrived
      const dueReminder = reminders.find(
        (r) => r.isActive && !r.isSent && r.targetTime <= now
      );

      if (dueReminder) {
        setActiveTriggeredReminder(dueReminder);
      }
    }, 1000);

    return () => clearInterval(checkInterval);
  }, [currentUser, reminders, activeTriggeredReminder]);

  // 6. Navigation Actions handlers
  const handleLoginSuccess = (user: UserProfile) => {
    localStorage.setItem('echo_logged_in_user', JSON.stringify(user));
    setCurrentUser(user);
    setCurrentScreen('home');
  };

  const handleLogout = () => {
    localStorage.removeItem('echo_logged_in_user');
    setCurrentUser(null);
    setCurrentScreen('login');
  };

  const handleToggleActive = async (reminder: Reminder, active: boolean) => {
    try {
      const reminderRef = doc(db, 'reminders', reminder.id);
      await updateDoc(reminderRef, { isActive: active });
    } catch (err) {
      console.error("Failed to toggle reminder active status:", err);
    }
  };

  const handleDeleteReminder = async (reminder: Reminder) => {
    try {
      const reminderRef = doc(db, 'reminders', reminder.id);
      await deleteDoc(reminderRef);
    } catch (err) {
      console.error("Failed to delete reminder:", err);
    }
  };

  const handleSaveReminder = async (data: {
    title: string;
    message: string;
    targetTime: number;
    repeatType: 'NONE' | 'DAILY' | 'WEEKLY' | 'MONTHLY';
    category: 'General' | 'Work' | 'Personal' | 'Health' | 'Future Message';
    recipient: string | null;
  }) => {
    if (!currentUser) return;

    try {
      const remindersColRef = collection(db, 'reminders');
      // Create random doc ID
      const newDocRef = doc(remindersColRef);
      
      const newReminder: Reminder = {
        id: newDocRef.id,
        title: data.title,
        message: data.message,
        targetTime: data.targetTime,
        repeatType: data.repeatType,
        category: data.category,
        isActive: true,
        isSent: false,
        recipient: data.recipient,
        createdAt: Date.now(),
        userId: currentUser.username
      };

      await setDoc(newDocRef, newReminder);
      setCurrentScreen('home');
    } catch (err) {
      console.error("Failed to write schedule into cloud DB:", err);
    }
  };

  // 7. Verify Trigger Sandbox test alarm (1.5 seconds delay)
  const handleTriggerTestAlarm = async () => {
    if (!currentUser) return;

    try {
      const testColRef = collection(db, 'reminders');
      const testDocRef = doc(testColRef);

      const testReminder: Reminder = {
        id: testDocRef.id,
        title: "Sandbox System Test Alert",
        message: "Successful! This verifies that Echo Reminders scheduled alerts are active and running perfectly.",
        targetTime: Date.now() + 1500, // 1.5 seconds in the future
        repeatType: 'NONE',
        category: 'General',
        isActive: true,
        isSent: false,
        recipient: null,
        createdAt: Date.now(),
        userId: currentUser.username
      };

      await setDoc(testDocRef, testReminder);
    } catch (err) {
      console.error("Failed to dispatch test notification:", err);
    }
  };

  // 8. Dismiss alarm and apply Recurrence recurrence check calculations.
  const handleDismissReminder = async () => {
    if (!activeTriggeredReminder) return;

    const r = activeTriggeredReminder;
    const documentRef = doc(db, 'reminders', r.id);

    try {
      if (r.repeatType === 'NONE') {
        // Simple alarm is completed
        await updateDoc(documentRef, {
          isSent: true,
          isActive: false
        });
      } else {
        // Calculate next recurred instance targets
        let intervalMillis = 0;
        if (r.repeatType === 'DAILY') {
          intervalMillis = 24 * 60 * 60 * 1000; // 24 hours
        } else if (r.repeatType === 'WEEKLY') {
          intervalMillis = 7 * 24 * 60 * 60 * 1000; // 7 days
        } else if (r.repeatType === 'MONTHLY') {
          intervalMillis = 30 * 24 * 60 * 60 * 1000; // Simple 30 days
        }

        // Set next alarm trigger path
        await updateDoc(documentRef, {
          targetTime: r.targetTime + intervalMillis,
          isSent: false, // reset back to dispatch instance
          isActive: true
        });
      }
    } catch (error) {
      console.error("Failed to advance/dismiss reminder doc:", error);
    } finally {
      setActiveTriggeredReminder(null);
    }
  };

  // 9. Snooze trigger (postpone by 5 minutes)
  const handleSnoozeReminder = async () => {
    if (!activeTriggeredReminder) return;

    const r = activeTriggeredReminder;
    const documentRef = doc(db, 'reminders', r.id);

    try {
      const snoozeMillis = 5 * 60 * 1000; // 5 minutes
      await updateDoc(documentRef, {
        targetTime: Date.now() + snoozeMillis,
        isSent: false,
        isActive: true
      });
    } catch (error) {
      console.error("Failed to snooze reminder:", error);
    } finally {
      setActiveTriggeredReminder(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] relative overflow-hidden font-sans">
      
      {/* Screen Render Switch */}
      <AnimatePresence mode="wait">
        {currentScreen === 'splash_checker' && (
          <motion.div
            key="splash"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-[#f8fafc] z-50 flex flex-col items-center justify-center p-6"
          >
            <div className="w-16 h-16 bg-indigo-600 rounded-xl flex items-center justify-center p-3 shadow-md mb-4 animate-pulse">
              <BellRing className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-xl font-bold text-slate-900">Initializing Echo</h1>
            <p className="text-[11px] text-slate-500 mt-1 font-semibold uppercase tracking-wider">Checking security credentials...</p>
            
            <div className="w-8 h-8 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin mt-10"></div>
          </motion.div>
        )}

        {currentScreen === 'login' && (
          <motion.div
            key="login"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <LoginScreen onLoginSuccess={handleLoginSuccess} />
          </motion.div>
        )}

        {currentScreen === 'home' && currentUser && (
          <motion.div
            key="home"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <HomeScreen 
              currentUser={currentUser} 
              reminders={reminders}
              onAddReminderClick={() => setCurrentScreen('add')}
              onSettingsClick={() => setCurrentScreen('settings')}
              onToggleReminderActive={handleToggleActive}
              onDeleteReminder={handleDeleteReminder}
            />
          </motion.div>
        )}

        {currentScreen === 'add' && (
          <motion.div
            key="add"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            transition={{ duration: 0.25 }}
          >
            <AddEditReminderScreen 
              onBackClick={() => setCurrentScreen('home')} 
              onSaveReminder={handleSaveReminder} 
            />
          </motion.div>
        )}

        {currentScreen === 'settings' && currentUser && (
          <motion.div
            key="settings"
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 50 }}
            transition={{ duration: 0.25 }}
          >
            <SettingsScreen 
              currentUser={currentUser} 
              reminders={reminders}
              onBackClick={() => setCurrentScreen('home')} 
              onLogout={handleLogout}
              onTriggerTestAlarm={handleTriggerTestAlarm}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Magnificent Triggered Alarm Overlay Modal popup - Styled as High Density */}
      <AnimatePresence>
        {activeTriggeredReminder && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-6"
            id="alarm_triggered_dialog"
          >
            <motion.div
              initial={{ scale: 0.9, y: 30 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 30 }}
              className="bg-white rounded-xl w-full max-w-sm p-6 overflow-hidden shadow-2xl border border-slate-200 text-center flex flex-col items-center text-slate-800"
            >
              {/* Pulsing Alarm icon */}
              <div className="w-14 h-14 rounded-full bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-700 relative mb-4">
                <div className="absolute inset-0 bg-indigo-50/50 rounded-full animate-ping"></div>
                <BellRing className="w-6 h-6 relative z-10 text-indigo-650" />
              </div>

              <span className="text-[10px] uppercase font-extrabold tracking-widest text-indigo-700 bg-indigo-50 border border-indigo-100 px-3 py-1 rounded mb-3">
                {activeTriggeredReminder.category} Action Alarm
              </span>

              <h2 className="text-lg font-bold line-clamp-1 truncate w-full px-2 text-slate-900">
                {activeTriggeredReminder.title}
              </h2>
              
              <p className="text-xs text-slate-500 leading-relaxed mt-2 max-h-24 overflow-y-auto w-full px-3 italic">
                "{activeTriggeredReminder.message}"
              </p>

              {activeTriggeredReminder.recipient && (
                <div className="mt-4 p-2.5 bg-slate-50 border border-slate-250 rounded-md w-full text-[11px] font-bold text-slate-700">
                  Recipient Link: {activeTriggeredReminder.recipient}
                </div>
              )}

              {/* Snooze & Complete Buttons */}
              <div className="grid grid-cols-2 gap-3 w-full mt-6">
                <button
                  onClick={handleSnoozeReminder}
                  className="h-11 bg-slate-100 hover:bg-slate-200 transition text-slate-800 rounded-md text-xs font-bold cursor-pointer select-none"
                  id="snooze_trigger"
                >
                  Snooze (5m)
                </button>
                <button
                  onClick={handleDismissReminder}
                  className="h-11 bg-indigo-600 hover:bg-indigo-700 transition text-white rounded-md text-xs font-bold cursor-pointer select-none shadow-sm"
                  id="dismiss_trigger"
                >
                  Dismiss / Complete
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
