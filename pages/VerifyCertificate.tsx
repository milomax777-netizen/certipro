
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
      <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4" />
      <p className="text-slate-400 font-black uppercase tracking-widest text-[10px]">Ma'lumotlar yuklanmoqda...</p>
    </div>
  );

  if (!cert) {
    return (
      <div className="h-screen bg-slate-100 flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-[2.5rem] shadow-2xl border border-red-100 text-center max-w-sm w-full">
          <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6 text-red-500">
             <AlertCircle size={40} />
          </div>
          <h1 className="text-xl font-black text-slate-900 mb-2">Ma'lumot Topilmadi</h1>
          <p className="text-slate-500 mb-8 text-sm font-medium">Tizimda bunday identifikatsiya kodiga ega sertifikat mavjud emas.</p>
          <button onClick={() => navigate('/')} className="w-full bg-slate-900 text-white py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-slate-800 transition-all">Bosh sahifaga qaytish</button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-slate-50 flex flex-col items-center justify-center p-2 lg:p-4 font-sans overflow-hidden">
      <div className="max-w-4xl w-full h-full max-h-[850px] flex flex-col space-y-3">
        
        {/* Navigation & Status Header */}
        <div className="flex items-center justify-between px-2 shrink-0">
          <Link to="/" className="flex items-center space-x-2 text-slate-400 hover:text-slate-900 transition-colors font-black text-[9px] uppercase tracking-widest">
            <ArrowLeft size={12} />
            <span>Asosiy sahifa</span>
          </Link>
          <div className="flex items-center space-x-2 bg-emerald-50 text-emerald-700 px-3 py-1.5 rounded-full font-black text-[9px] uppercase tracking-widest border border-emerald-100">
             <CheckCircle size={12} />
             <span>Sertifikat Tasdiqlandi</span>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 bg-white rounded-[2.5rem] shadow-2xl border border-slate-200 overflow-hidden flex flex-col">
          
          {/* 1. Top Section: Org & Main ID Info */}
          <div className="bg-slate-900 p-5 lg:p-7 shrink-0 relative overflow-hidden">
            <div className="relative z-10 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-blue-600 rounded-2xl shadow-lg">
                  <Building size={24} className="text-white" />
                </div>
                <div>
                  <h1 className="text-white text-sm lg:text-base font-black leading-tight max-w-md">{settings?.orgName}</h1>
                  <div className="flex items-center space-x-3 mt-1.5">
                    <span className="bg-slate-800 text-blue-400 px-2 py-0.5 rounded text-[10px] font-mono font-bold">INN: {settings?.orgInn}</span>
                    <span className="bg-slate-800 text-emerald-400 px-2 py-0.5 rounded text-[10px] font-mono font-bold">ID: {cert.uniqueHash.substring(0, 12)}</span>
                  </div>
                </div>
              </div>
              <div className="bg-white/10 backdrop-blur-md px-4 py-2 rounded-xl border border-white/10 hidden lg:block">
                <p className="text-white/50 text-[8px] font-black uppercase tracking-widest mb-0.5">Sertifikat №</p>
                <p className="text-white font-black text-sm">{cert.certSeries} {cert.certNumber}</p>
              </div>
            </div>
            <Fingerprint size={100} className="absolute -right-6 -bottom-6 text-white/5 rotate-12" />
          </div>

          {/* 2. Scrollable Middle: Participant, Course, and Staff */}
          <div className="flex-1 overflow-y-auto p-4 lg:p-6 space-y-4">
            
            {/* Participant Card */}
            <div className="p-5 rounded-[2rem] bg-blue-50/30 border border-blue-100 relative group overflow-hidden">
              <div className="flex items-center space-x-3 mb-3">
                <div className="p-2 bg-blue-600 rounded-lg text-white">
                  <UserCheck size={18} />
                </div>
                <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest">Sertifikat Egasi</span>
              </div>
              <h2 className="text-2xl lg:text-3xl font-black text-slate-900 tracking-tight leading-none mb-1">{participant?.name}</h2>
              <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">Malaka oshiruvchi / Ishtirokchi</p>
              <Award className="absolute -right-4 -bottom-4 text-blue-600/5 group-hover:text-blue-600/10 transition-colors" size={100} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Course Info */}
              <div className="space-y-3">
                <div className="p-4 rounded-[1.5rem] bg-slate-50 border border-slate-100 h-full flex flex-col justify-between">
                   <div>
                     <div className="flex items-center space-x-2 mb-2 text-slate-400">
                       <Bookmark size={14} />
                       <span className="text-[9px] font-black uppercase tracking-widest">O'quv kursi</span>
                     </div>
                     <h3 className="text-sm font-black text-slate-800 leading-snug">{course?.name}</h3>
                   </div>
                   <div className="mt-4 grid grid-cols-2 gap-2">
                      <div className="p-2 bg-white rounded-xl border border-slate-100 text-center">
                        <p className="text-[8px] text-slate-400 font-black uppercase">Yuklama</p>
                        <p className="text-[10px] font-black text-slate-900">{course?.credits} Kredit / {course?.hours}s</p>
                      </div>
                      <div className="p-2 bg-white rounded-xl border border-slate-100 text-center">
                        <p className="text-[8px] text-slate-400 font-black uppercase">Turi</p>
                        <p className="text-[10px] font-black text-slate-900">{course?.studyType}</p>
                      </div>
                   </div>
                </div>
              </div>

              {/* Staff / Personnel Info (Separated Clearly) */}
              <div className="grid grid-cols-1 gap-3">
                <div className="p-4 rounded-[1.5rem] border-l-4 border-l-blue-600 bg-slate-50 border border-slate-100">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-white rounded-xl shadow-sm">
                      <Shield size={16} className="text-blue-600" />
                    </div>
                    <div>
                      <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Markaz Direktori</p>
                      <p className="text-xs font-black text-slate-900">{settings?.directorName}</p>
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-[1.5rem] border-l-4 border-l-purple-600 bg-slate-50 border border-slate-100">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-white rounded-xl shadow-sm">
                      <Users size={16} className="text-purple-600" />
                    </div>
                    <div>
                      <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Kafedra Mudiri</p>
                      <p className="text-xs font-black text-slate-900">{course?.departmentHead}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Time & Validations */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
               <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                  <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">O'quv Boshlanishi</p>
                  <p className="text-[10px] font-black text-slate-800">{cert.startDate}</p>
               </div>
               <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                  <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">O'quv Tugashi</p>
                  <p className="text-[10px] font-black text-slate-800">{cert.endDate}</p>
               </div>
               <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                  <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Diplom №</p>
                  <p className="text-[10px] font-black text-slate-800">{cert.diplomaSeries} {cert.diplomaNumber}</p>
               </div>
               <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-100">
                  <p className="text-[8px] font-black text-emerald-600 uppercase tracking-widest mb-1">Amal qilish</p>
                  <p className="text-[10px] font-black text-emerald-800">{settings?.footerValidityText}</p>
               </div>
            </div>
          </div>

          {/* 3. Bottom Action Footer */}
          <div className="p-4 lg:p-6 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center gap-3 shrink-0">
            <button 
              onClick={() => navigate('/')}
              className="w-full sm:w-auto flex items-center justify-center space-x-3 bg-white border border-slate-300 hover:border-slate-900 text-slate-900 px-6 py-3.5 rounded-2xl font-black uppercase tracking-widest text-[10px] transition-all active:scale-95"
            >
              <Home size={16} className="text-slate-400" />
              <span>Asosiyga qaytish</span>
            </button>

            <button 
              onClick={handleDownload}
              className="w-full sm:flex-1 flex items-center justify-center space-x-4 bg-slate-900 hover:bg-slate-800 text-white px-6 py-3.5 rounded-2xl shadow-xl shadow-slate-900/20 font-black uppercase tracking-widest text-[10px] transition-all active:scale-95 group"
            >
              <Printer size={16} className="text-blue-400 group-hover:scale-110 transition-transform" />
              <span>Rasmiy Sertifikatni Yuklash (PDF)</span>
            </button>
          </div>
        </div>

        {/* Legal Disclaimer Footer */}
        <div className="flex items-center justify-between px-4 shrink-0">
          <p className="text-[8px] font-black text-slate-400 uppercase tracking-[0.5em]">UTFT DIGITAL CREDENTIAL PORTAL</p>
          <div className="flex items-center space-x-2 text-[8px] text-slate-400 font-bold uppercase tracking-widest">
             <ShieldCheck size={10} />
             <span>INN: {settings?.orgInn}</span>
          </div>
        </div>

      </div>
    </div>
  );
};

export default VerifyCertificate;
