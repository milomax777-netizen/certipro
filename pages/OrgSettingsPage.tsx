
import React, { useState } from 'react';
import { Save, Building, Palette, ShieldCheck, Globe, UserCheck, FileText, Image as ImageIcon, Monitor, Smartphone, TextQuote, ClipboardCheck } from 'lucide-react';
import { db } from '../store';
import { UserRole, OrgSettings } from '../types';

interface SettingsProps {
  role: UserRole;
}

const OrgSettingsPage: React.FC<SettingsProps> = ({ role }) => {
  const [settings, setSettings] = useState<OrgSettings>(db.getSettings());
  const [success, setSuccess] = useState(false);

  if (role !== 'SUPER_ADMIN') {
    return <div className="p-8 text-center text-red-500 font-bold">Ruxsat etilmagan: Faqat Super Admin uchun.</div>;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    db.saveSettings(settings);
    setSuccess(true);
    setTimeout(() => setSuccess(false), 3000);
  };

  const handleFileUpload = (field: keyof OrgSettings, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSettings({ ...settings, [field]: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-20 animate-in fade-in duration-500">
      <header className="flex items-center justify-between sticky top-0 bg-slate-50/80 backdrop-blur-md py-4 z-20">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Tizim Sozlamalari</h1>
          <p className="text-slate-500 font-medium">Sertifikat dizayni va tashkilot ma'lumotlarini tahrirlash.</p>
        </div>
        {success && (
          <div className="bg-emerald-500 text-white px-6 py-2.5 rounded-2xl text-sm font-bold flex items-center shadow-lg shadow-emerald-500/20 animate-bounce">
            <ShieldCheck size={18} className="mr-2" />
            Muvaffaqiyatli Saqlandi
          </div>
        )}
      </header>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Qog'oz Yo'nalishi */}
        <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100">
          <h2 className="text-lg font-black text-slate-900 mb-6 flex items-center">
            <Palette className="mr-3 text-blue-600" size={24} />
            Qog'oz Formati va Yo'nalishi
          </h2>
          <div className="grid grid-cols-2 gap-6">
            <button
              type="button"
              onClick={() => setSettings({ ...settings, orientation: 'landscape' })}
              className={`flex flex-col items-center justify-center p-8 rounded-3xl border-2 transition-all ${settings.orientation === 'landscape' ? 'border-blue-600 bg-blue-50/50 text-blue-600 ring-4 ring-blue-500/10' : 'border-slate-100 hover:border-slate-200 text-slate-400'}`}
            >
              <Monitor size={48} className="mb-4" />
              <span className="font-bold uppercase tracking-widest text-xs">Albomniy (Landscape)</span>
              <p className="text-[10px] mt-2 opacity-60">297 x 210 mm</p>
            </button>
            <button
              type="button"
              onClick={() => setSettings({ ...settings, orientation: 'portrait' })}
              className={`flex flex-col items-center justify-center p-8 rounded-3xl border-2 transition-all ${settings.orientation === 'portrait' ? 'border-blue-600 bg-blue-50/50 text-blue-600 ring-4 ring-blue-500/10' : 'border-slate-100 hover:border-slate-200 text-slate-400'}`}
            >
              <Smartphone size={48} className="mb-4" />
              <span className="font-bold uppercase tracking-widest text-xs">Vertikal (Portrait)</span>
              <p className="text-[10px] mt-2 opacity-60">210 x 297 mm</p>
            </button>
          </div>
        </div>

        {/* TESHSHIRISH SAHIFASI SOZLAMALARI (Verify Portal Settings) */}
        <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-6">
          <h2 className="text-lg font-black text-slate-900 flex items-center">
            <ClipboardCheck className="mr-3 text-blue-600" size={24} />
            Tekshirish sahifasi ma'lumotlari
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Tashkilot STIR (INN)</label>
              <input
                type="text"
                value={settings.orgInn}
                onChange={e => setSettings({ ...settings, orgInn: e.target.value })}
                className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-blue-500/10 outline-none text-sm font-bold"
                placeholder="201122334"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Direktor F.I.SH (Verify uchun)</label>
              <input
                type="text"
                value={settings.directorName}
                onChange={e => setSettings({ ...settings, directorName: e.target.value })}
                className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-blue-500/10 outline-none text-sm font-bold"
              />
            </div>
            <div className="col-span-full space-y-1">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Rasmiy Tasdiqnoma matni</label>
              <textarea
                rows={4}
                value={settings.tasdiqnomaText}
                onChange={e => setSettings({ ...settings, tasdiqnomaText: e.target.value })}
                className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-blue-500/10 outline-none text-sm font-bold"
                placeholder="Litsenziya yoki Tasdiqnoma ma'lumotlarini kiriting..."
              />
              <p className="text-[10px] text-slate-400 mt-1 italic">Ushbu matn skaner qilinganda "Verify" sahifasida alohida blokda chiqadi.</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Tashkilot Identifikatsiyasi */}
          <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-6">
            <h2 className="text-lg font-black text-slate-900 flex items-center">
              <Building className="mr-3 text-blue-600" size={24} />
              Tashkilot Identifikatsiyasi
            </h2>
            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Markazning To'liq Nomi</label>
                <textarea
                  rows={3}
                  value={settings.orgName}
                  onChange={e => setSettings({ ...settings, orgName: e.target.value })}
                  className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-blue-500/10 outline-none text-sm font-bold"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Sarlavha (Uzbek)</label>
                <input
                  type="text"
                  value={settings.headerUz}
                  onChange={e => setSettings({ ...settings, headerUz: e.target.value })}
                  className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl outline-none text-sm font-bold"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Sarlavha (English)</label>
                <input
                  type="text"
                  value={settings.headerEn}
                  onChange={e => setSettings({ ...settings, headerEn: e.target.value })}
                  className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl outline-none text-sm font-bold"
                />
              </div>
            </div>
          </div>

          {/* Direktor va Imzo */}
          <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-6">
            <h2 className="text-lg font-black text-slate-900 flex items-center">
              <UserCheck className="mr-3 text-emerald-600" size={24} />
              Direktor va Imzo
            </h2>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Lavozim (Label)</label>
                  <input
                    type="text"
                    value={settings.directorLabel}
                    onChange={e => setSettings({ ...settings, directorLabel: e.target.value })}
                    className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl outline-none text-sm font-bold"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">F.I.SH</label>
                  <input
                    type="text"
                    value={settings.directorName}
                    onChange={e => setSettings({ ...settings, directorName: e.target.value })}
                    className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl outline-none text-sm font-bold"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Imzo Rasmi (PNG)</label>
                <div className="flex items-center space-x-4">
                  <div className="relative flex-1 group">
                    <input
                      type="text"
                      value={settings.signatureUrl}
                      onChange={e => setSettings({ ...settings, signatureUrl: e.target.value })}
                      className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl outline-none text-xs"
                    />
                  </div>
                  <div className="relative">
                    <button type="button" className="px-6 py-3.5 bg-slate-100 rounded-2xl text-xs font-black uppercase hover:bg-slate-200 transition-colors">Yuklash</button>
                    <input type="file" accept="image/*" onChange={e => handleFileUpload('signatureUrl', e)} className="absolute inset-0 opacity-0 cursor-pointer" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Sertifikat Matnlari (Qo'shimcha) */}
        <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-6">
            <h2 className="text-lg font-black text-slate-900 flex items-center">
              <TextQuote className="mr-3 text-purple-600" size={24} />
              Sertifikat Matnli Izohlari
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Diplom ma'lumotlari izohi</label>
                <input
                  type="text"
                  value={settings.layout.diploma.value || ''}
                  onChange={e => {
                    const newSettings = { ...settings };
                    newSettings.layout.diploma.value = e.target.value;
                    setSettings(newSettings);
                  }}
                  className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl outline-none text-sm font-bold"
                  placeholder=" - ushbu sertifikat egasining diplom raqami"
                />
              </div>
              
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Amal qilish muddati matni</label>
                <input
                  type="text"
                  value={settings.footerValidityText}
                  onChange={e => setSettings({ ...settings, footerValidityText: e.target.value })}
                  className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl outline-none text-sm font-bold"
                />
              </div>
            </div>
        </div>

        <div className="bg-slate-900 p-2 rounded-[3rem] shadow-2xl shadow-slate-900/40">
          <button
            type="submit"
            className="w-full flex items-center justify-center space-x-3 bg-white hover:bg-slate-50 text-slate-900 font-black py-5 rounded-[2.5rem] transition-all transform active:scale-[0.98] uppercase tracking-[0.2em] text-sm"
          >
            <Save size={24} />
            <span>Sozlamalarni Saqlash</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default OrgSettingsPage;
