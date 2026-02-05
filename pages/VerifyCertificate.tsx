import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { db } from '../store';
import { Certificate, Course, Participant, OrgSettings } from '../types';
import { generatePDF } from '../utils/pdfGenerator';
import QRCode from 'qrcode';
import { Download, Printer, ShieldCheck, AlertCircle, CheckCircle, Fingerprint, Building, ClipboardCheck, UserCheck, Layers, Wallet, Bookmark, Hash, Home, ArrowLeft, Calendar, Award, Star, Shield, Users } from 'lucide-react';

const VerifyCertificate: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [cert, setCert] = useState<Certificate | null>(null);
  const [course, setCourse] = useState<Course | null>(null);
  const [participant, setParticipant] = useState<Participant | null>(null);
  const [settings, setSettings] = useState<OrgSettings | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      // Direct verification from API to ensure no browser memory reliance
      try {
        const res = await fetch(`https://aixan.uz/server/api.php?action=get_certificate&id=${id}`);
        const data = await res.json();
        
        if (data && data.success && data.certificate) {
          const foundCert = data.certificate;
          setCert(foundCert);
          
          // Sync remaining details
          const syncData = await db.sync();
          if (syncData && syncData.success) {
            setSettings(syncData.settings);
            setCourse(syncData.courses.find((c: any) => c.id === foundCert.courseId) || null);
            setParticipant(syncData.participants.find((p: any) => p.id === foundCert.participantId) || null);
          }
        }
      } catch (err) {
        console.error("Verification error", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  const handleDownload = async () => {
    if (!cert || !course || !participant || !settings) return;
    const qrDataUrl = await QRCode.toDataURL(window.location.href, { errorCorrectionLevel: 'H' });
    const pdf = await generatePDF(cert, course, participant, settings, qrDataUrl);
    pdf.save(`Sertifikat_${cert.uniqueHash.substring(0,8)}.pdf`);
  };

  if (loading) return (
    <div className="h-screen bg-slate-900 flex flex-col items-center justify-center p-6 text-center">
      <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4" />
      <p className="text-blue-400 font-black uppercase tracking-widest text-[10px]">Ma'lumotlar bazadan tekshirilmoqda...</p>
    </div>
  );

  if (!cert) {
    return (
      <div className="h-screen bg-slate-100 flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-[2.5rem] shadow-2xl border border-red-100 text-center max-w-sm w-full">
          <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6 text-red-500"><AlertCircle size={32} /></div>
          <h1 className="text-xl font-black text-slate-900 mb-2">Ma'lumot Topilmadi</h1>
          <p className="text-slate-500 mb-8 text-sm font-medium">Ushbu sertifikat bazada mavjud emas yoki muddati o'tgan.</p>
          <button onClick={() => navigate('/')} className="w-full bg-slate-900 text-white py-4 rounded-2xl font-black uppercase tracking-widest text-[10px]">Bosh sahifaga</button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-slate-50 flex flex-col items-center justify-center p-2 lg:p-4 font-sans overflow-hidden">
      <div className="max-w-4xl w-full h-full max-h-[850px] flex flex-col space-y-3">
        
        <div className="flex items-center justify-between px-2 shrink-0">
          <Link to="/" className="flex items-center space-x-2 text-slate-400 font-black text-[9px] uppercase tracking-widest hover:text-slate-900 transition-colors">
            <ArrowLeft size={12} /> <span>Asosiy</span>
          </Link>
          <div className="flex items-center space-x-2 bg-emerald-50 text-emerald-700 px-3 py-1.5 rounded-full font-black text-[9px] uppercase tracking-widest border border-emerald-100">
             <CheckCircle size={12} /> <span>Bazadan tasdiqlandi</span>
          </div>
        </div>

        <div className="flex-1 bg-white rounded-[2.5rem] shadow-2xl border border-slate-200 overflow-hidden flex flex-col">
          <div className="bg-slate-900 p-5 lg:p-7 shrink-0 relative overflow-hidden">
            <div className="relative z-10 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-blue-600 rounded-2xl shadow-lg shadow-blue-500/20"><Building size={24} className="text-white" /></div>
                <div>
                  <h1 className="text-white text-xs lg:text-sm font-black leading-tight max-w-sm uppercase tracking-tight">{settings?.orgName}</h1>
                  <div className="flex items-center space-x-3 mt-1.5">
                    <span className="bg-slate-800 text-blue-400 px-2 py-0.5 rounded text-[9px] font-mono font-bold border border-blue-500/20">INN: {settings?.orgInn}</span>
                    <span className="bg-slate-800 text-emerald-400 px-2 py-0.5 rounded text-[9px] font-mono font-bold border border-emerald-500/20">ID: {cert.uniqueHash.substring(0, 12)}</span>
                  </div>
                </div>
              </div>
              <div className="bg-white/10 backdrop-blur-md px-4 py-2 rounded-xl border border-white/10 hidden lg:block text-right">
                <p className="text-white/40 text-[7px] font-black uppercase tracking-widest mb-0.5">Sertifikat Seriyasi</p>
                <p className="text-white font-black text-sm">{cert.certSeries} № {cert.certNumber}</p>
              </div>
            </div>
            <Fingerprint size={120} className="absolute -right-8 -bottom-8 text-white/5 rotate-12" />
          </div>

          <div className="flex-1 overflow-y-auto p-4 lg:p-6 space-y-4">
            <div className="p-6 rounded-[2.5rem] bg-blue-50/20 border border-blue-100 text-center relative overflow-hidden group">
               <div className="inline-flex items-center space-x-2 text-blue-600 font-black text-[9px] uppercase tracking-[0.3em] mb-2">
                  <UserCheck size={14} /> <span>Sertifikat Egasi</span>
               </div>
               <h2 className="text-3xl lg:text-4xl font-black text-slate-900 tracking-tighter leading-none mb-1">{participant?.name}</h2>
               <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">Malaka oshirish kursi tinglovchisi</p>
               <Award size={100} className="absolute -right-6 -bottom-6 text-blue-600/5 group-hover:scale-110 transition-transform" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
               <div className="p-4 rounded-[1.5rem] bg-slate-50 border-l-4 border-l-slate-900 border border-slate-100 flex items-center space-x-4">
                  <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center text-white shrink-0"><Shield size={20} /></div>
                  <div>
                    <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Markaz Direktori</p>
                    <p className="text-[11px] font-black text-slate-900 uppercase">{settings?.directorName}</p>
                  </div>
               </div>
               <div className="p-4 rounded-[1.5rem] bg-slate-50 border-l-4 border-l-blue-600 border border-slate-100 flex items-center space-x-4">
                  <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shrink-0"><Users size={20} /></div>
                  <div>
                    <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Kafedra Mudiri</p>
                    <p className="text-[11px] font-black text-slate-900 uppercase">{course?.departmentHead}</p>
                  </div>
               </div>
            </div>

            <div className="p-5 rounded-[1.5rem] border border-slate-100 bg-slate-50/50">
               <div className="flex items-center space-x-2 text-slate-400 mb-3 uppercase font-black text-[8px] tracking-widest border-b border-slate-200 pb-2">
                  <Bookmark size={12} /> <span>O'quv kursi tafsilotlari</span>
               </div>
               <h3 className="text-sm font-black text-slate-800 leading-snug mb-4">{course?.name}</h3>
               <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                  <div className="space-y-1">
                     <p className="text-[7px] text-slate-400 font-black uppercase">O'quv muddati</p>
                     <p className="text-[10px] font-black">{cert.startDate} - {cert.endDate}</p>
                  </div>
                  <div className="space-y-1">
                     <p className="text-[7px] text-slate-400 font-black uppercase">O'quv yuklamasi</p>
                     <p className="text-[10px] font-black">{course?.hours} soat / {course?.credits} kr.</p>
                  </div>
                  <div className="space-y-1">
                     <p className="text-[7px] text-slate-400 font-black uppercase">Diplom №</p>
                     <p className="text-[10px] font-black">{cert.diplomaSeries} {cert.diplomaNumber}</p>
                  </div>
                  <div className="space-y-1">
                     <p className="text-[7px] text-slate-400 font-black uppercase">Status</p>
                     <span className="inline-block px-2 py-0.5 bg-emerald-100 text-emerald-700 rounded text-[9px] font-black uppercase">Haqiqiy</span>
                  </div>
               </div>
            </div>
          </div>

          <div className="p-4 lg:p-6 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center gap-3 shrink-0">
             <button onClick={() => navigate('/')} className="w-full sm:w-auto flex items-center justify-center space-x-3 bg-white border border-slate-300 hover:border-slate-900 text-slate-900 px-6 py-4 rounded-2xl font-black uppercase tracking-widest text-[9px] transition-all">
                <Home size={16} className="text-slate-400" /> <span>Bosh sahifa</span>
             </button>
             <button onClick={handleDownload} className="w-full sm:flex-1 flex items-center justify-center space-x-4 bg-slate-900 hover:bg-slate-800 text-white px-6 py-4 rounded-2xl shadow-xl shadow-slate-900/20 font-black uppercase tracking-widest text-[9px] transition-all group">
                <Printer size={18} className="text-blue-400 group-hover:scale-110 transition-transform" /> <span>Sertifikatni Yuklab olish (PDF)</span>
             </button>
          </div>

        </div>

        <div className="flex items-center justify-between px-4 shrink-0 opacity-40">
           <p className="text-[7px] font-black text-slate-500 uppercase tracking-[0.5em]">UTFT DIGITAL CREDENTIAL PORTAL</p>
           <p className="text-[7px] font-black text-slate-500 uppercase tracking-widest">Baza: AIXAN.UZ SECURE DB</p>
        </div>

      </div>
    </div>
  );
};

export default VerifyCertificate;