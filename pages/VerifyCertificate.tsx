
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { db } from '../store';
import { Certificate, Course, Participant, OrgSettings } from '../types';
import { generatePDF } from '../utils/pdfGenerator';
import QRCode from 'qrcode';
import { Download, Printer, ShieldCheck, AlertCircle, CheckCircle, Fingerprint, Building, ClipboardCheck, UserCheck, Layers, Wallet, Bookmark, Hash, Home, ArrowLeft, Calendar, Award, Star, Shield, Users, Globe, Briefcase } from 'lucide-react';

const VerifyCertificate: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [cert, setCert] = useState<Certificate | null>(null);
  const [course, setCourse] = useState<Course | null>(null);
  const [participant, setParticipant] = useState<Participant | null>(null);
  const [settings, setSettings] = useState<OrgSettings | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = () => {
      const allCerts = db.getCertificates();
      const foundCert = allCerts.find(c => c.id === id || c.uniqueHash === id);
      
      if (foundCert) {
        setCert(foundCert);
        setCourse(db.getCourses().find(c => c.id === foundCert.courseId) || null);
        setParticipant(db.getParticipants().find(p => p.id === foundCert.participantId) || null);
        setSettings(db.getSettings());
      }
      setLoading(false);
    };

    fetchData();
  }, [id]);

  const handleDownload = async () => {
    if (!cert || !course || !participant || !settings) return;
    
    const qrDataUrl = await QRCode.toDataURL(window.location.href, {
      errorCorrectionLevel: 'H'
    });
    
    const pdf = await generatePDF(cert, course, participant, settings, qrDataUrl);
    pdf.save(`Verified_Cert_${cert.certNumber}.pdf`);
  };

  if (loading) return (
    <div className="h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center">
      <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4" />
      <p className="text-slate-400 font-black uppercase tracking-widest text-[9px]">Tizim yuklanmoqda...</p>
    </div>
  );

  if (!cert) {
    return (
      <div className="h-screen bg-slate-100 flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-[2.5rem] shadow-2xl border border-red-100 text-center max-w-sm w-full">
          <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6 text-red-500">
             <AlertCircle size={32} />
          </div>
          <h1 className="text-xl font-black text-slate-900 mb-2">Topilmadi</h1>
          <p className="text-slate-500 mb-8 text-sm font-medium">Sertifikat bazada mavjud emas.</p>
          <button onClick={() => navigate('/')} className="w-full bg-slate-900 text-white py-4 rounded-2xl font-black uppercase tracking-widest text-[10px]">Orqaga qaytish</button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-slate-100 flex flex-col items-center justify-center p-2 lg:p-4 font-sans overflow-hidden">
      <div className="max-w-5xl w-full h-full max-h-[800px] flex flex-col space-y-2">
        
        {/* Top Header Row */}
        <div className="flex items-center justify-between px-4 shrink-0">
          <Link to="/" className="flex items-center space-x-2 text-slate-500 hover:text-slate-900 transition-colors font-black text-[9px] uppercase tracking-widest">
            <ArrowLeft size={14} />
            <span>Asosiy sahifa</span>
          </Link>
          <div className="flex items-center space-x-2 bg-emerald-500 text-white px-3 py-1 rounded-full font-black text-[9px] uppercase tracking-widest shadow-lg shadow-emerald-500/20">
             <ShieldCheck size={12} />
             <span>Sertifikat Tasdiqlandi</span>
          </div>
        </div>

        {/* Unified Screen Card */}
        <div className="flex-1 bg-white rounded-[3rem] shadow-2xl border border-slate-200 overflow-hidden flex flex-col">
          
          {/* Header Block: Org, INN, ID */}
          <div className="bg-slate-900 p-6 lg:px-8 shrink-0 relative overflow-hidden">
             <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div className="flex items-center space-x-5">
                   <div className="w-14 h-14 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/10">
                      <Building size={28} className="text-blue-400" />
                   </div>
                   <div>
                      <h1 className="text-white text-xs lg:text-sm font-black leading-tight max-w-xl uppercase tracking-tight">
                        {settings?.orgName}
                      </h1>
                      <div className="flex items-center space-x-4 mt-2">
                         <div className="flex items-center space-x-1.5">
                            <Hash size={12} className="text-slate-500" />
                            <span className="text-blue-400 font-mono text-[10px] font-bold uppercase tracking-widest">INN: {settings?.orgInn}</span>
                         </div>
                         <div className="flex items-center space-x-1.5">
                            <Fingerprint size={12} className="text-slate-500" />
                            <span className="text-emerald-400 font-mono text-[10px] font-bold uppercase tracking-widest">ID: {cert.uniqueHash.substring(0, 10)}</span>
                         </div>
                      </div>
                   </div>
                </div>
                <div className="hidden lg:block text-right">
                   <p className="text-slate-500 text-[8px] font-black uppercase tracking-widest mb-1">Hujjat turi</p>
                   <span className="bg-white/10 text-white px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest border border-white/5">Malaka Sertifikati</span>
                </div>
             </div>
             <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/10 rounded-full blur-[80px] -mr-32 -mt-32" />
          </div>

          {/* Body Block: Participant & Details */}
          <div className="flex-1 p-6 lg:p-8 overflow-y-auto space-y-6">
            
            {/* Participant Highlight */}
            <div className="text-center space-y-2 py-4">
               <div className="inline-flex items-center space-x-2 text-blue-600 font-black text-[10px] uppercase tracking-[0.3em] mb-2">
                  <UserCheck size={14} />
                  <span>Ishtirokchi Ma'lumotlari</span>
               </div>
               <h2 className="text-3xl lg:text-5xl font-black text-slate-900 tracking-tighter leading-none">
                 {participant?.name}
               </h2>
               <p className="text-slate-400 text-sm font-bold uppercase tracking-widest">Sertifikat Egasi</p>
            </div>

            {/* Grid 1: Course Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               <div className="p-5 rounded-[2rem] bg-slate-50 border border-slate-100 flex flex-col justify-center">
                  <div className="flex items-center space-x-2 text-slate-400 mb-2">
                     <Bookmark size={14} />
                     <span className="text-[9px] font-black uppercase tracking-widest">Kurs / Mutaxassislik</span>
                  </div>
                  <h3 className="text-sm lg:text-base font-black text-slate-900 leading-tight">
                    {course?.name}
                  </h3>
                  <div className="flex items-center space-x-3 mt-3">
                     <span className="bg-white border border-slate-200 px-2 py-1 rounded-lg text-[9px] font-black text-slate-600 uppercase tracking-widest">#{course?.code}</span>
                     <span className="bg-blue-600 text-white px-2 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest shadow-md shadow-blue-500/20">{course?.studyType}</span>
                  </div>
               </div>

               <div className="p-5 rounded-[2rem] bg-blue-50/30 border border-blue-100 flex flex-col justify-center">
                  <div className="flex items-center space-x-2 text-blue-600 mb-3">
                     <ClipboardCheck size={16} />
                     <span className="text-[9px] font-black uppercase tracking-widest">O'quv Yuklamasi</span>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                     <div>
                        <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Soat</p>
                        <p className="text-sm font-black text-slate-900">{course?.hours} Soat</p>
                     </div>
                     <div>
                        <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Kredit</p>
                        <p className="text-sm font-black text-slate-900">{course?.credits} Kredit</p>
                     </div>
                  </div>
               </div>
            </div>

            {/* Grid 2: Management (Director & Dept Head) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               <div className="p-4 rounded-[1.5rem] bg-white border border-slate-200 flex items-center space-x-4">
                  <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center text-white shrink-0">
                     <Shield size={20} />
                  </div>
                  <div>
                     <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Markaz Direktori</p>
                     <p className="text-[11px] font-black text-slate-900 uppercase">{settings?.directorName}</p>
                  </div>
               </div>

               <div className="p-4 rounded-[1.5rem] bg-white border border-slate-200 flex items-center space-x-4">
                  <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shrink-0">
                     <Users size={20} />
                  </div>
                  <div>
                     <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Kafedra Mudiri</p>
                     <p className="text-[11px] font-black text-slate-900 uppercase">{course?.departmentHead}</p>
                  </div>
               </div>
            </div>

            {/* Grid 3: Small Stats (Dates, Diploma) */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
               <div className="p-3 bg-slate-50 border border-slate-100 rounded-2xl text-center">
                  <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Boshlanish</p>
                  <p className="text-[10px] font-black text-slate-900">{cert.startDate}</p>
               </div>
               <div className="p-3 bg-slate-50 border border-slate-100 rounded-2xl text-center">
                  <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Tugallanish</p>
                  <p className="text-[10px] font-black text-slate-900">{cert.endDate}</p>
               </div>
               <div className="p-3 bg-slate-50 border border-slate-100 rounded-2xl text-center">
                  <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Diplom №</p>
                  <p className="text-[10px] font-black text-slate-900">{cert.diplomaSeries} {cert.diplomaNumber}</p>
               </div>
               <div className="p-3 bg-slate-50 border border-slate-100 rounded-2xl text-center">
                  <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Sertifikat №</p>
                  <p className="text-[10px] font-black text-blue-600">{cert.certSeries} {cert.certNumber}</p>
               </div>
            </div>

          </div>

          {/* Action Footer: Buttons */}
          <div className="p-4 lg:p-6 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center gap-3 shrink-0">
             <button 
                onClick={() => navigate('/')}
                className="w-full sm:w-auto flex items-center justify-center space-x-3 bg-white border border-slate-300 hover:border-slate-900 text-slate-900 px-6 py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] transition-all active:scale-95"
              >
                <Home size={16} className="text-slate-400" />
                <span>Asosiy sahifa</span>
              </button>

              <button 
                onClick={handleDownload}
                className="w-full sm:flex-1 flex items-center justify-center space-x-4 bg-slate-900 hover:bg-slate-800 text-white px-6 py-4 rounded-2xl shadow-2xl shadow-slate-900/20 font-black uppercase tracking-widest text-[10px] transition-all active:scale-95 group"
              >
                <Printer size={18} className="text-blue-400 group-hover:scale-125 transition-transform" />
                <span>PDF Sertifikatni Yuklash</span>
              </button>
          </div>

        </div>

        {/* System ID Footer */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2 px-6 shrink-0 opacity-50">
           <p className="text-[8px] font-black text-slate-500 uppercase tracking-[0.5em]">UTFT DIGITAL CREDENTIAL PORTAL</p>
           <div className="flex items-center space-x-4 text-[8px] text-slate-500 font-bold uppercase tracking-widest">
              <span>DB-VERSION: 2.5.1</span>
              <div className="flex items-center space-x-1">
                 <ShieldCheck size={10} />
                 <span>Verified System</span>
              </div>
           </div>
        </div>

      </div>
    </div>
  );
};

export default VerifyCertificate;
