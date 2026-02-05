
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { ChevronLeft, Save, UserPlus, Book, Hash, Calendar, TrendingUp } from 'lucide-react';
import { db } from '../store';
import { Certificate, Participant } from '../types';

const CreateCertificate: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const location = useLocation();
  
  const isEditMode = location.pathname.includes('/edit/');
  const isRenewMode = location.pathname.includes('/renew/');

  const courses = db.getCourses();
  const participants = db.getParticipants();

  const [formData, setFormData] = useState({
    participantId: '',
    courseId: '',
    issueDate: new Date().toISOString().split('T')[0],
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
    newName: '',
    newPhone: '',
    certSeries: '',
    certNumber: '',
    diplomaSeries: '',
    diplomaNumber: '',
    status: 'Sertifikat berish'
  });

  const [isNewParticipant, setIsNewParticipant] = useState(false);
  const [loading, setLoading] = useState(isEditMode || isRenewMode);

  useEffect(() => {
    if (isEditMode || isRenewMode) {
      const cert = db.getCertificates().find(c => c.id === id);
      if (cert) {
        if (isEditMode) {
          setFormData({
            participantId: cert.participantId,
            courseId: cert.courseId,
            issueDate: cert.issueDate,
            startDate: cert.startDate || new Date().toISOString().split('T')[0],
            endDate: cert.endDate || new Date().toISOString().split('T')[0],
            newName: '',
            newPhone: '',
            certSeries: cert.certSeries,
            certNumber: cert.certNumber,
            diplomaSeries: cert.diplomaSeries,
            diplomaNumber: cert.diplomaNumber,
            status: cert.status
          });
        } else if (isRenewMode) {
          const nextSerial = db.getNextSerialNumber();
          setFormData({
            participantId: cert.participantId,
            courseId: cert.courseId,
            issueDate: new Date().toISOString().split('T')[0],
            startDate: new Date().toISOString().split('T')[0],
            endDate: new Date().toISOString().split('T')[0],
            newName: '',
            newPhone: '',
            certSeries: cert.certSeries,
            certNumber: nextSerial,
            diplomaSeries: cert.diplomaSeries,
            diplomaNumber: cert.diplomaNumber,
            status: 'Malaka oshirish'
          });
        }
      } else {
        alert("Sertifikat topilmadi!");
        navigate('/certificates');
      }
      setLoading(false);
    } else {
      const nextSerial = db.getNextSerialNumber();
      setFormData(prev => ({ ...prev, certNumber: nextSerial }));
    }
  }, [id, isEditMode, isRenewMode, navigate]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    let pId = formData.participantId;

    if (isNewParticipant) {
      const newP: Participant = {
        id: Math.random().toString(36).substr(2, 9),
        name: formData.newName,
        phone: formData.newPhone
      };
      db.saveParticipant(newP);
      pId = newP.id;
    }

    if (!pId || !formData.courseId) {
      alert("Iltimos, ishtirokchi va kursni tanlang.");
      return;
    }

    const certData: Certificate = {
      id: isEditMode ? id! : Math.random().toString(36).substr(2, 9),
      participantId: pId,
      courseId: formData.courseId,
      issueDate: formData.issueDate,
      startDate: formData.startDate,
      endDate: formData.endDate,
      uniqueHash: isEditMode ? (db.getCertificates().find(c => c.id === id)?.uniqueHash || btoa(Math.random().toString()).slice(0, 32)) : btoa(Math.random().toString()).slice(0, 32),
      certSeries: formData.certSeries,
      certNumber: formData.certNumber,
      serialNumber: `${formData.certSeries} ${formData.certNumber}`.trim(),
      diplomaSeries: formData.diplomaSeries,
      diplomaNumber: formData.diplomaNumber,
      status: formData.status
    };

    db.saveCertificate(certData);
    navigate('/certificates');
  };

  if (loading) return null;

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-in slide-in-from-bottom-4 duration-500 pb-20">
      <button 
        onClick={() => navigate('/certificates')}
        className="flex items-center text-slate-500 hover:text-slate-900 transition-colors"
      >
        <ChevronLeft size={20} className="mr-1" />
        Orqaga qaytish
      </button>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className={`${isRenewMode ? 'bg-emerald-900' : 'bg-slate-900'} p-8 text-white transition-colors duration-500`}>
          <div className="flex items-center space-x-4">
             <div className={`p-3 rounded-2xl ${isRenewMode ? 'bg-emerald-500' : 'bg-blue-600'} shadow-lg`}>
               {isRenewMode ? <TrendingUp size={32} /> : <Book size={32} />}
             </div>
             <div>
                <h1 className="text-2xl font-bold">
                  {isEditMode ? 'Sertifikatni tahrirlash' : isRenewMode ? 'Malaka oshirish (Yangi sertifikat)' : 'Sertifikat berish'}
                </h1>
                <p className="text-slate-400 mt-1">
                  {isEditMode 
                    ? 'Mavjud sertifikat ma\'lumotlarini o\'zgartirish.' 
                    : isRenewMode 
                      ? 'Ishtirokchi uchun yangi o\'quv sikli asosida sertifikat yaratish.' 
                      : 'Ishtirokchiga yangi sertifikat biriktirish.'}
                </p>
             </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-8">
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900 flex items-center">
                <UserPlus size={20} className="mr-2 text-blue-600" />
                Ishtirokchi ma'lumotlari
              </h2>
              {(!isEditMode && !isRenewMode) && (
                <button type="button" onClick={() => setIsNewParticipant(!isNewParticipant)} className="text-sm font-semibold text-blue-600">
                  {isNewParticipant ? 'Ro\'yxatdan tanlash' : 'Yangi qo\'shish'}
                </button>
              )}
            </div>

            {isNewParticipant ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input required type="text" placeholder="F.I.SH" value={formData.newName} onChange={(e) => setFormData({ ...formData, newName: e.target.value })} className="w-full px-4 py-2.5 bg-slate-50 border rounded-xl outline-none" />
                <input required type="tel" placeholder="Telefon" value={formData.newPhone} onChange={(e) => setFormData({ ...formData, newPhone: e.target.value })} className="w-full px-4 py-2.5 bg-slate-50 border rounded-xl outline-none" />
              </div>
            ) : (
              <select 
                required 
                disabled={isRenewMode}
                value={formData.participantId} 
                onChange={(e) => setFormData({ ...formData, participantId: e.target.value })} 
                className={`w-full px-4 py-2.5 bg-slate-50 border rounded-xl outline-none ${isRenewMode ? 'opacity-70 cursor-not-allowed font-bold' : ''}`}
              >
                <option value="">Ishtirokchini tanlang...</option>
                {participants.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            )}
          </section>

          <section className="space-y-4">
            <h2 className="text-lg font-bold text-slate-900 flex items-center">
              <Book size={20} className="mr-2 text-purple-600" />
              Sertifikat ma'lumotlari
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1 col-span-full">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Kursni tanlang</label>
                <select required value={formData.courseId} onChange={(e) => setFormData({ ...formData, courseId: e.target.value })} className="w-full px-4 py-3 bg-slate-50 border rounded-xl outline-none text-sm font-bold">
                  <option value="">Kursni tanlang...</option>
                  {courses.map(c => (
                    <option key={c.id} value={c.id}>{c.name} (#{c.code}) - {c.cycleType}</option>
                  ))}
                </select>
              </div>

              {/* Added Course Dates */}
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">O'quv boshlanish sanasi</label>
                <input required type="date" value={formData.startDate} onChange={(e) => setFormData({ ...formData, startDate: e.target.value })} className="w-full px-4 py-3 bg-slate-50 border rounded-xl outline-none text-sm font-bold" />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">O'quv tugash sanasi</label>
                <input required type="date" value={formData.endDate} onChange={(e) => setFormData({ ...formData, endDate: e.target.value })} className="w-full px-4 py-3 bg-slate-50 border rounded-xl outline-none text-sm font-bold" />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Sertifikat Seriyasi</label>
                <input required type="text" placeholder="Masalan: TX" value={formData.certSeries} onChange={(e) => setFormData({ ...formData, certSeries: e.target.value })} className="w-full px-4 py-3 bg-slate-50 border rounded-xl outline-none text-sm font-bold" />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Sertifikat Raqami</label>
                <input required type="text" placeholder="00012" value={formData.certNumber} onChange={(e) => setFormData({ ...formData, certNumber: e.target.value })} className="w-full px-4 py-3 bg-slate-50 border rounded-xl outline-none text-sm font-bold" />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Diplom Seriyasi</label>
                <input required type="text" placeholder="MM" value={formData.diplomaSeries} onChange={(e) => setFormData({ ...formData, diplomaSeries: e.target.value })} className="w-full px-4 py-3 bg-slate-50 border rounded-xl outline-none text-sm font-bold" />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Diplom raqami</label>
                <input required type="text" placeholder="300937" value={formData.diplomaNumber} onChange={(e) => setFormData({ ...formData, diplomaNumber: e.target.value })} className="w-full px-4 py-3 bg-slate-50 border rounded-xl outline-none text-sm font-bold" />
              </div>
              <div className="space-y-1 col-span-full">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Sertifikat berilgan sana</label>
                <input required type="date" value={formData.issueDate} onChange={(e) => setFormData({ ...formData, issueDate: e.target.value })} className="w-full px-4 py-3 bg-slate-50 border rounded-xl outline-none text-sm font-bold" />
              </div>
            </div>
          </section>

          <button 
            type="submit" 
            className={`w-full flex items-center justify-center space-x-2 px-6 py-4 rounded-2xl font-black uppercase tracking-widest text-sm shadow-xl transition-all active:scale-95 ${isRenewMode ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-slate-900 hover:bg-slate-800'} text-white`}
          >
            {isRenewMode ? <TrendingUp size={20} /> : <Save size={20} />}
            <span>{isEditMode ? "O'zgarishlarni saqlash" : isRenewMode ? "Malaka oshirish (Saqlash)" : "Sertifikatni saqlash"}</span>
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreateCertificate;
