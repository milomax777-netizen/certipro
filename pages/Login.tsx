
import React, { useState } from 'react';
import { Award, Lock, User, ArrowRight } from 'lucide-react';
import { db } from '../store';
import { User as UserType } from '../types';

interface LoginProps {
  onLogin: (user: UserType) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const users = db.getUsers();
    
    // Foydalanuvchini topish va parolni tekshirish
    const user = users.find(u => u.username.toLowerCase() === username.toLowerCase());
    
    // Haqiqiy parol tekshiruvi (U7jh6@12)
    if (user && password === 'U7jh6@12') {
      onLogin(user);
    } else {
      setError('Username yoki parol noto\'g\'ri!');
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-6 relative overflow-hidden">
      {/* Decorative Orbs */}
      <div className="absolute top-0 -left-20 w-80 h-80 bg-blue-600 rounded-full mix-blend-multiply filter blur-[120px] opacity-20 animate-pulse" />
      <div className="absolute bottom-0 -right-20 w-80 h-80 bg-purple-600 rounded-full mix-blend-multiply filter blur-[120px] opacity-20 animate-pulse" />

      <div className="w-full max-w-md space-y-8 relative z-10">
        <div className="text-center space-y-4">
          <div className="w-20 h-20 bg-blue-600 rounded-3xl flex items-center justify-center text-white mx-auto shadow-2xl shadow-blue-500/40 rotate-12">
            <Award size={48} />
          </div>
          <div>
            <h1 className="text-4xl font-black text-white tracking-tight">CertiPro</h1>
            <p className="text-slate-400 mt-2">Digital Credential Management System</p>
          </div>
        </div>

        <div className="bg-slate-800/50 backdrop-blur-xl p-8 rounded-[2.5rem] border border-slate-700/50 shadow-2xl">
          <form onSubmit={handleLogin} className="space-y-6">
            {error && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-2xl text-sm text-center font-medium">
                {error}
              </div>
            )}

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Username</label>
              <div className="relative group">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-blue-500 transition-colors" size={20} />
                <input
                  type="text"
                  required
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 bg-slate-900/50 border border-slate-700 rounded-2xl text-white focus:ring-2 focus:ring-blue-500/40 outline-none transition-all"
                  placeholder="admin yoki superadmin"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Parol</label>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-blue-500 transition-colors" size={20} />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 bg-slate-900/50 border border-slate-700 rounded-2xl text-white focus:ring-2 focus:ring-blue-500/40 outline-none transition-all"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full group flex items-center justify-center space-x-3 bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 rounded-2xl transition-all shadow-xl shadow-blue-600/20"
            >
              <span>Xavfsiz Kirish</span>
              <ArrowRight className="group-hover:translate-x-1 transition-transform" size={20} />
            </button>
          </form>
        </div>

        <div className="text-center">
          <p className="text-slate-500 text-sm">
            Faqat vakolatli xodimlar uchun &bull; <span className="text-slate-400 font-semibold">Himoyalangan tizim</span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
