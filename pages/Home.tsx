import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Search, ShieldCheck, Award, CheckCircle, AlertCircle, ArrowRight, Building2, ExternalLink, LayoutDashboard, Database, Wifi, WifiOff } from 'lucide-react';
import { db } from '../store';

const Home: React.FC = () => {
  const navigate = useNavigate();
  const [series, setSeries] = useState('');
  const [number, setNumber] = useState('');
  const [error, setError] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [serverStatus, setServerStatus] = useState<'checking' | 'online' | 'offline'>('checking');

  useEffect(() => {
    const auth = sessionStorage.getItem('certipro_auth');
    if (auth) {
      const parsed = JSON.parse(auth);
      if (parsed.isAuthenticated) {
        setIsLoggedIn(true);
      }
    }

    // Server bilan aloqani tekshirish
    const checkConnection = async () => {
      try {
        const syncResult = await db.sync();
        if (syncResult && syncResult.success) {
          setServerStatus('online');
        } else {
          setServerStatus('offline');
        }
      } catch (err) {
        setServerStatus('offline');
      }
    };

    checkConnection();
    // Har 30 soniyada aloqani qayta tekshirib turish
    const interval = setInterval(checkConnection, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const certs = db.getCertificates();
    const found = certs.find(c => 
      (
        c.certNumber === number && 
        (!series || c.certSeries.toLowerCase() === series.toLowerCase())
      ) ||
      (
        c.diplomaNumber === number && 
        (!series || c.diplomaSeries.toLowerCase() === series.toLowerCase())
      )
    );

    if (found) {
      navigate(`/verify/${found.id}`);
    } else {
      setError('Sertifikat topilmadi. Ma\'lumotlarni qayta tekshiring.');
    }
  };

  return (
    <div className="min-h-screen bg-white font-sans selection:bg-blue-100">
      {/* Navigation */}
      <nav className="fixed top-0 inset-x-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center space-x-6">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-500/20 rotate-3">
                <Award size={24} />
              </div>
              <span className="text-xl font-black text-slate-900 tracking-tight">CertiPro</span>
            </div>
            
            {/* Nav Status Indicator */}
            <div className={`hidden md:flex items-center space-x-2 px-3 py-1.5 rounded-full border ${
              serverStatus === 'online' ? 'bg-emerald-50 border-emerald-100 text-emerald-600' : 
              serverStatus === 'offline' ? 'bg-red-50 border-red-100 text-red-600' : 
              'bg-slate-50 border-slate-100 text-slate-400'
            }`}>
              <div className={`w-2 h-2 rounded-full animate-pulse ${
                serverStatus === 'online' ? 'bg-emerald-500' : 
                serverStatus === 'offline' ? 'bg-red-500' : 
                'bg-slate-400'
              }`} />
              <span className="text-[10px] font-black uppercase tracking-widest">
                {serverStatus === 'online' ? 'Baza bilan aloqa bor' : 
                 serverStatus === 'offline' ? 'Baza bilan aloqa uzildi' : 
                 'Aloqa tekshirilmoqda...'}
              </span>
            </div>
          </div>
          
          {isLoggedIn ? (
            <Link 
              to="/dashboard" 
              className="px-6 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-black uppercase tracking-widest hover:bg-blue-700 transition-all flex items-center space-x-2 shadow-lg shadow-blue-500/20"
            >
              <LayoutDashboard size={18} />
              <span>Boshqaruv paneli</span>
            </Link>
          ) : (
            <Link 
              to="/login" 
              className="text-sm font-black text-slate-900 uppercase tracking-widest hover:text-blue-600 transition-colors flex items-center space-x-2"
            >
              <span>Tizimga kirish</span>
              <ArrowRight size={16} />
            </Link>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
        {/* Background elements */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full -z-10">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-50 rounded-full blur-[100px] opacity-60" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-50 rounded-full blur-[100px] opacity-60" />
        </div>

        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div className="space-y-8 animate-in fade-in slide-in-from-left-8 duration-700">
            <div className="inline-flex items-center space-x-2 bg-blue-50 text-blue-700 px-4 py-2 rounded-full font-black text-[10px] uppercase tracking-[0.2em] border border-blue-100">
              <ShieldCheck size={14} />
              <span>Ishonchli va Xavfsiz</span>
            </div>
            <h1 className="text-5xl lg:text-7xl font-black text-slate-900 leading-[1.1] tracking-tight">
              Sertifikatlarni <span className="text-blue-600">Onlayn</span> Tekshirish Portali
            </h1>
            <p className="text-lg text-slate-500 font-medium leading-relaxed max-w-xl">
              Tibbiyot xodimlarining kasbiy malakasini rivojlantirish markazi tomonidan berilgan barcha sertifikatlarning haqiqiyligini bir zumda tekshiring.
            </p>
            
            <div className="flex flex-wrap gap-4">
               {isLoggedIn && (
                 <Link 
                   to="/dashboard"
                   className="bg-slate-900 text-white px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-xs flex items-center space-x-3 hover:bg-slate-800 transition-all shadow-xl shadow-slate-900/20"
                 >
                   <LayoutDashboard size={18} />
                   <span>Boshqaruvga o'tish</span>
                 </Link>
               )}
               <div className="flex flex-wrap gap-4 items-center">
                 <div className="flex items-center space-x-2 text-slate-400 font-bold text-xs uppercase tracking-widest">
                    <CheckCircle size={16} className="text-emerald-500" />
                    <span>QR Code</span>
                 </div>
                 <div className="flex items-center space-x-2 text-slate-400 font-bold text-xs uppercase tracking-widest border-l border-slate-200 pl-4">
                    <CheckCircle size={16} className="text-emerald-500" />
                    <span>Raqamli ID</span>
                 </div>
               </div>
            </div>
          </div>

          {/* Verification Card */}
          <div className="animate-in fade-in slide-in-from-right-8 duration-1000">
            <div className="bg-white rounded-[3rem] shadow-[0_50px_100px_rgba(0,0,0,0.08)] border border-slate-100 p-8 lg:p-12 relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                <ShieldCheck size={120} className="-rotate-12" />
              </div>
              
              <div className="relative z-10 space-y-8">
                <div className="space-y-2">
                  <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tight">Sertifikatni Tekshirish</h3>
                  <p className="text-sm text-slate-400 font-bold uppercase tracking-wider">Haqiqiyligini tasdiqlash uchun ma'lumotlarni kiriting</p>
                </div>

                <form onSubmit={handleVerify} className="space-y-6">
                  {error && (
                    <div className="bg-red-50 border border-red-100 text-red-600 p-4 rounded-2xl flex items-center space-x-3 text-sm font-bold animate-in shake duration-300">
                      <AlertCircle size={20} className="shrink-0" />
                      <span>{error}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="md:col-span-1 space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Seriya</label>
                      <input 
                        type="text" 
                        placeholder="TX"
                        value={series}
                        onChange={e => setSeries(e.target.value)}
                        className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-black text-slate-900 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-600 outline-none transition-all uppercase placeholder:text-slate-300"
                      />
                    </div>
                    <div className="md:col-span-2 space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Raqam</label>
                      <input 
                        required
                        type="text" 
                        placeholder="000000"
                        value={number}
                        onChange={e => setNumber(e.target.value)}
                        className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-black text-slate-900 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-600 outline-none transition-all placeholder:text-slate-300"
                      />
                    </div>
                  </div>

                  <button 
                    type="submit"
                    className="w-full flex items-center justify-center space-x-4 bg-slate-900 hover:bg-slate-800 text-white py-6 rounded-[2rem] font-black uppercase tracking-[0.2em] text-xs shadow-2xl shadow-slate-900/40 transition-all transform active:scale-[0.98]"
                  >
                    <Search size={20} className="text-blue-400" />
                    <span>Natijani Ko'rish</span>
                  </button>
                </form>

                <div className="pt-8 border-t border-slate-100 grid grid-cols-2 gap-8">
                  <div className="space-y-1">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Ma'lumotlar bazasi</p>
                    <div className="flex items-center space-x-2">
                       <Database size={14} className="text-slate-400" />
                       <p className="text-sm font-black text-slate-900">AIXAN.UZ SECURE DB</p>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Tizim holati</p>
                    <div className="flex items-center space-x-2">
                       <div className={`w-2 h-2 rounded-full animate-pulse ${
                         serverStatus === 'online' ? 'bg-emerald-500' : 
                         serverStatus === 'offline' ? 'bg-red-500' : 
                         'bg-slate-300'
                       }`} />
                       <p className={`text-sm font-black ${
                         serverStatus === 'online' ? 'text-emerald-600' : 
                         serverStatus === 'offline' ? 'text-red-600' : 
                         'text-slate-400'
                       }`}>
                         {serverStatus === 'online' ? 'Onlayn (Aloqa bor)' : 
                          serverStatus === 'offline' ? 'Oflayn (Aloqa uzilgan)' : 
                          'Tekshirilmoqda...'}
                       </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-100 py-12">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-slate-900 rounded-lg flex items-center justify-center text-white">
              <Award size={18} />
            </div>
            <span className="font-black text-slate-900">CertiPro</span>
          </div>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
            &copy; {new Date().getFullYear()} CertiPro Digital Credentials.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Home;