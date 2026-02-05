
import React, { useState, useMemo } from 'react';
import { Search, PlusCircle, Download, ExternalLink, Award, User, Filter, Edit2, Trash2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { db } from '../store';
import { generatePDF } from '../utils/pdfGenerator';
import QRCode from 'qrcode';
import { UserRole } from '../types';

interface CertificateListProps {
  role: UserRole;
}

const CertificateList: React.FC<CertificateListProps> = ({ role }) => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [certs, setCerts] = useState(db.getCertificates());
  
  const courses = db.getCourses();
  const participants = db.getParticipants();
  const settings = db.getSettings();

  const filteredCerts = useMemo(() => {
    return certs.filter(cert => {
      const p = participants.find(p => p.id === cert.participantId);
      const c = courses.find(c => c.id === cert.courseId);
      const searchStr = `${p?.name} ${c?.name} ${c?.code} ${cert.uniqueHash} ${cert.certSeries} ${cert.certNumber}`.toLowerCase();
      return searchStr.includes(searchTerm.toLowerCase());
    }).reverse();
  }, [certs, participants, courses, searchTerm]);

  const handleDelete = (id: string) => {
    if (window.confirm("Haqiqatdan ham ushbu sertifikatni yo'q qilmoqchimisiz? Bu amalni ortga qaytarib bo'lmaydi.")) {
      db.deleteCertificate(id);
      setCerts(db.getCertificates());
    }
  };

  const handleDownload = async (certId: string) => {
    const cert = certs.find(c => c.id === certId);
    if (!cert) return;

    const course = courses.find(c => c.id === cert.courseId)!;
    const participant = participants.find(p => p.id === cert.participantId)!;
    
    const baseUrl = window.location.href.split('#')[0];
    const verifyUrl = `${baseUrl}#/verify/${cert.id}`;
    
    const qrDataUrl = await QRCode.toDataURL(verifyUrl, {
      errorCorrectionLevel: 'H',
      margin: 1,
      width: 400,
      color: {
        dark: '#000000',
        light: '#ffffff'
      }
    });

    const pdf = await generatePDF(cert, course, participant, settings, qrDataUrl);
    pdf.save(`Sertifikat_${participant.name.replace(/\s+/g, '_')}_${cert.certNumber}.pdf`);
  };

  return (
    <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Sertifikatlar Boshqaruvi</h1>
          <p className="text-slate-500">Barcha berilgan sertifikatlar va ularning statusi.</p>
        </div>
        <Link 
          to="/certificates/create"
          className="flex items-center justify-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl font-semibold transition-all shadow-lg shadow-blue-500/20"
        >
          <PlusCircle size={20} />
          <span>Yangi Sertifikat Berish</span>
        </Link>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              placeholder="F.I.SH, Kurs Nomi yoki ID bo'yicha qidirish..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 transition-all outline-none"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50/50 text-slate-500 text-xs font-semibold uppercase tracking-wider">
                <th className="px-6 py-4">Ishtirokchi</th>
                <th className="px-6 py-4">Kurs</th>
                <th className="px-6 py-4">Sana</th>
                <th className="px-6 py-4">Sertifikat №</th>
                <th className="px-6 py-4 text-right">Amallar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredCerts.map((cert) => {
                const participant = participants.find(p => p.id === cert.participantId);
                const course = courses.find(c => c.id === cert.courseId);
                return (
                  <tr key={cert.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-xs uppercase">
                          {participant?.name.charAt(0)}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-slate-900">{participant?.name}</p>
                          <p className="text-xs text-slate-400">{participant?.phone}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="text-sm text-slate-900 font-bold">{course?.name}</span>
                        <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest">#{course?.code}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-500">
                      {cert.issueDate}
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-xs font-bold text-slate-700">
                        {cert.certSeries} {cert.certNumber}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end space-x-2">
                        {role === 'SUPER_ADMIN' && (
                          <>
                            <button
                              onClick={() => handleDelete(cert.id)}
                              className="p-2 text-slate-400 hover:text-red-600 transition-colors"
                              title="Sertifikatni yo'q qilish"
                            >
                              <Trash2 size={18} />
                            </button>
                            <button
                              onClick={() => navigate(`/certificates/edit/${cert.id}`)}
                              className="p-2 text-slate-400 hover:text-blue-600 transition-colors"
                              title="Tahrirlash"
                            >
                              <Edit2 size={18} />
                            </button>
                          </>
                        )}
                        <Link
                          to={`/verify/${cert.id}`}
                          className="p-2 text-slate-400 hover:text-blue-600 transition-colors"
                          title="Online tekshirish"
                        >
                          <ExternalLink size={18} />
                        </Link>
                        <button
                          onClick={() => handleDownload(cert.id)}
                          className="p-2 text-slate-400 hover:text-blue-600 transition-colors"
                          title="PDF yuklash"
                        >
                          <Download size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filteredCerts.length === 0 && (
            <div className="py-20 text-center">
              <Award className="mx-auto text-slate-200 mb-4" size={48} />
              <p className="text-slate-500">Hech qanday sertifikat topilmadi.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CertificateList;
