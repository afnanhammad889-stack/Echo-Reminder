import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { BellRing, User, Lock, Mail, Eye, EyeOff, Info, BadgeAlert } from 'lucide-react';
import { UserProfile } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface LoginScreenProps {
  onLoginSuccess: (user: UserProfile) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLoginSuccess }) => {
  const [isRegisterState, setIsRegisterState] = useState(false);
  
  // Form Inputs
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [errorString, setErrorString] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Clear errors on tab toggle
  useEffect(() => {
    setErrorString(null);
  }, [isRegisterState]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setErrorString("Username and password are required.");
      return;
    }

    setLoading(true);
    setErrorString(null);

    const userDocRef = doc(db, 'users', username.trim().toLowerCase());

    try {
      if (isRegisterState) {
        // REGISTER logic
        if (!email.trim() || !fullName.trim()) {
          setErrorString("Full name and email are required for registration.");
          setLoading(false);
          return;
        }

        const userDoc = await getDoc(userDocRef);
        if (userDoc.exists()) {
          setErrorString(`Username "${username}" is already taken. Please choose another.`);
          setLoading(false);
          return;
        }

        const newUser: UserProfile = {
          username: username.trim().toLowerCase(),
          email: email.trim(),
          passwordHash: password, // Store simple password as requested by original specs
          fullName: fullName.trim(),
          isLoggedIn: true
        };

        await setDoc(userDocRef, newUser);
        onLoginSuccess(newUser);
      } else {
        // LOGIN logic
        // Seeding sandbox "demo" with "123456" path if it doesn't exist
        if (username.trim().toLowerCase() === 'demo' && password === '123456') {
          const demoDoc = await getDoc(userDocRef);
          if (!demoDoc.exists()) {
            const demoUser: UserProfile = {
              username: 'demo',
              email: 'demo@example.com',
              passwordHash: '123456',
              fullName: 'Demo User',
              isLoggedIn: true
            };
            await setDoc(userDocRef, demoUser);
            onLoginSuccess(demoUser);
            setLoading(false);
            return;
          }
        }

        const userDoc = await getDoc(userDocRef);
        if (!userDoc.exists()) {
          setErrorString("User does not exist. Try registering!");
          setLoading(false);
          return;
        }

        const userData = userDoc.data() as UserProfile;
        if (userData.passwordHash !== password) {
          setErrorString("Incorrect password. Please try again.");
          setLoading(false);
          return;
        }

        onLoginSuccess(userData);
      }
    } catch (e: any) {
      console.error(e);
      setErrorString(e.message || "An authentication error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-6 bg-[#f8fafc] font-sans antialiased text-slate-800">
      <div className="w-full max-w-md flex flex-col items-center">
        {/* Header Logo Graphic with High Density theme colors */}
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.4 }}
          className="w-16 h-16 bg-indigo-600 rounded-xl flex items-center justify-center p-3 mb-4 shadow-sm text-white"
        >
          <BellRing className="w-8 h-8 text-white animate-pulse" />
        </motion.div>

        <h1 className="text-2xl font-bold tracking-tight text-slate-900 text-center">
          Echo Reminders
        </h1>
        <p className="text-xs text-slate-500 mt-1.5 text-center px-4 font-semibold uppercase tracking-wider">
          Smart alerts and message scheduler
        </p>

        {/* Form Card */}
        <div className="w-full bg-white rounded-xl border border-slate-200 p-6 mt-6 shadow-xs">
          <h2 className="text-base font-bold text-slate-900 mb-5 border-b border-slate-100 pb-3">
            {isRegisterState ? 'Register New Account' : 'Secure Session Access'}
          </h2>

          <AnimatePresence mode="wait">
            {errorString && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="w-full bg-rose-50 text-rose-700 p-3 rounded-lg mb-4 flex items-start gap-2 border border-rose-100 text-xs font-semibold"
              >
                <BadgeAlert className="w-4 h-4 mt-0.5 flex-shrink-0 text-rose-600" />
                <span>{errorString}</span>
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Username Input */}
            <div className="relative">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1 px-1 block">Username</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className="w-4 h-4 text-slate-400" />
                </span>
                <input
                  type="text"
                  placeholder="e.g. talha"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 bg-white border border-slate-200 rounded-md text-xs text-slate-800 placeholder-slate-405 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                  id="username_input"
                  required
                />
              </div>
            </div>

            {isRegisterState && (
              <>
                {/* Email Address */}
                <div className="relative">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1 px-1 block">Email Address</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Mail className="w-4 h-4 text-slate-400" />
                    </span>
                    <input
                      type="email"
                      placeholder="e.g. test@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full pl-9 pr-4 py-2.5 bg-white border border-slate-200 rounded-md text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                      id="email_input"
                      required
                    />
                  </div>
                </div>

                {/* Full name input */}
                <div className="relative">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1 px-1 block">Full Name</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <User className="w-4 h-4 text-slate-400" />
                    </span>
                    <input
                      type="text"
                      placeholder="e.g. Talha Salman"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full pl-9 pr-4 py-2.5 bg-white border border-slate-200 rounded-md text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                      id="fullname_input"
                      required
                    />
                  </div>
                </div>
              </>
            )}

            {/* Password */}
            <div className="relative">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1 px-1 block">Password</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="w-4 h-4 text-slate-400" />
                </span>
                <input
                  type={isPasswordVisible ? "text" : "password"}
                  placeholder={isRegisterState ? "Configure password" : "••••••"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-9 pr-10 py-2.5 bg-white border border-slate-200 rounded-md text-xs text-slate-800 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                  id="password_input"
                  required
                />
                <button
                  type="button"
                  onClick={() => setIsPasswordVisible(!isPasswordVisible)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-650"
                >
                  {isPasswordVisible ? (
                    <Eye className="w-4 h-4" />
                  ) : (
                    <EyeOff className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 bg-indigo-600 text-white rounded-md text-xs font-bold shadow-xs transition hover:bg-indigo-700 flex items-center justify-center p-2 mt-4 cursor-pointer focus:ring-2 focus:ring-indigo-400"
              id="submit_button"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : isRegisterState ? (
                'Register Account'
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          {/* Setup registration trigger */}
          <button
            type="button"
            onClick={() => setIsRegisterState(!isRegisterState)}
            className="w-full mt-4 text-indigo-600 text-xs font-bold hover:underline bg-transparent border-none py-1 text-center cursor-pointer"
          >
            {isRegisterState ? 'Already registered? Login here' : "Establish New credentials? Register here"}
          </button>
        </div>

        {/* Informational Sandbox Banner (Slate & Indigo) */}
        {!isRegisterState && (
          <div className="w-full max-w-sm mt-5 p-4 bg-indigo-50 rounded-xl border border-indigo-100 flex items-start gap-2.5 text-indigo-950">
            <Info className="w-5 h-5 flex-shrink-0 mt-0.5 text-indigo-600" />
            <div>
              <h4 className="text-xs font-bold">Quick Sandbox Bypass</h4>
              <p className="text-[11px] text-indigo-900 mt-0.5 leading-relaxed">
                Use <strong className="font-bold">demo</strong> as Username and <strong className="font-bold">123456</strong> as Password to bypass instantly.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
