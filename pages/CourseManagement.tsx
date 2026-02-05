
import React, { useState } from 'react';
import { Plus, Edit2, Trash2, BookOpen, X, User, Star, Info, Hash, ClipboardList, Layers, Wallet } from 'lucide-react';
import { db } from '../store';
import { Course, UserRole } from '../types';

interface CourseManagementProps {
  role: UserRole;
}

const CourseManagement: React.FC<CourseManagementProps> = ({ role }) => {
  const [courses, setCourses] = useState(db.getCourses());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);

  const [formData, setFormData] = useState({
    name: '', // Mutaxassislik
    code: '', // Kurs kodi
    cycleType: '', // Цикл тури
    studyType: '', // Ўқиш turi
    hours: 0,
    credits: 0,
    departmentHead: '',
    extraInfo: ''
  });

  if (role !== 'SUPER_ADMIN') {
    return <div className="p-8 text-center text-red-500 font-bold">Ruxsat etilmagan: Faqat Super Admin uchun.</div>;
  }

  const handleOpenModal = (course?: Course) => {
    if (course) {
      setEditingCourse(course);
      setFormData({
        name: course.name,
        code: course.code || '',
        cycleType: course.cycleType || '',
        studyType: course.studyType || '',
        hours: course.hours,
        credits: course.credits || 0,
        departmentHead: course.departmentHead || '',
        extraInfo: course.extraInfo || ''
      });
    } else {
      setEditingCourse(null);
      setFormData({ 
        name: '', 
        code: '',
        cycleType: '',
        studyType: '',
        hours: 0, 
        credits: 0, 
        departmentHead: '', 
        extraInfo: '' 
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.cycleType || !formData.studyType) {
      alert("Iltimos, barcha majburiy maydonlarni to'ldiring.");
      return;
    }
    const newCourse: Course = {
      id: editingCourse?.id || Math.random().toString(36).substr(2, 9),
      ...formData
    };
    db.saveCourse(newCourse);
    setCourses(db.getCourses());
    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
    if (confirm('Ishonchingiz komilmi? Kurs oʻchiriladi.')) {
      db.deleteCourse(id);
      setCourses(db.getCourses());
    }
  };

  return (
    <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Kurslar ro'yxati</h1>
          <p className="text-slate-500">Akademik dasturlar va sikl turlarini boshqarish.</p>
        </div>
        <button 
          onClick={() => handleOpenModal()}
          className="flex items-center space-x-2 bg-slate-900 text-white px-5 py-2.5 rounded-xl font-semibold shadow-lg shadow-slate-900/20 hover:bg-slate-800 transition-all"
        >
          <Plus size={20} />
          <span>Yangi kurs qo'shish</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {courses.map((course) => (
          <div key={course.id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col hover:shadow-md transition-all group">
            <div className="flex items-center justify-between mb-4">
              <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
                <BookOpen size={24} />
              </div>
              <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => handleOpenModal(course)} className="p-2 text-slate-400 hover:text-blue-600"><Edit2 size={16} /></button>
                <button onClick={() => handleDelete(course.id)} className="p-2 text-slate-400 hover:text-red-600"><Trash2 size={16} /></button>
              </div>
            </div>
            <div className="mb-4 space-y-2">
              <div className="flex flex-wrap gap-2">
                <span className="text-[10px] font-black bg-blue-100 text-blue-700 px-2 py-0.5 rounded uppercase tracking-widest">#{course.code}</span>
                <span className="text-[10px] font-black bg-purple-100 text-purple-700 px-2 py-0.5 rounded uppercase tracking-widest">{course.cycleType}</span>
                <span className={`text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-widest ${course.studyType === 'Byudjet hisobida' ? 'bg-emerald-100 text-emerald-700' : 'bg-orange-100 text-orange-700'}`}>
                  {course.studyType}
                </span>
              </div>
              <h3 className="text-lg font-bold text-slate-900 leading-tight">{course.name}</h3>
            </div>
            
            <div className="space-y-2 mt-auto pt-4 border-t border-slate-50">
              <div className="flex items-center text-sm text-slate-500">
                <User size={16} className="mr-2 text-slate-400" />
                <span className="truncate">{course.departmentHead}</span>
              </div>
              <div className="flex items-center text-sm text-slate-500">
                <Star size={16} className="mr-2 text-slate-400" />
                <span>{course.credits} Kredit / {course.hours} Soat</span>
              </div>
            </div>
          </div>
        ))}
        {courses.length === 0 && (
          <div className="col-span-full py-20 bg-white border-2 border-dashed border-slate-200 rounded-2xl text-center">
            <Info className="mx-auto text-slate-300 mb-2" size={40} />
            <p className="text-slate-400 font-medium">Hozircha kurslar mavjud emas.</p>
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <h2 className="text-xl font-black text-slate-900">{editingCourse ? 'Kursni tahrirlash' : 'Yangi kurs qo\'shish'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 transition-colors"><X size={24} /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
              <div className="grid grid-cols-3 gap-4">
                <div className="col-span-1 space-y-1">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center">
                    <Hash size={10} className="mr-1" /> Kurs kodi
                  </label>
                  <input required type="text" value={formData.code} onChange={(e) => setFormData({ ...formData, code: e.target.value })} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none" placeholder="101" />
                </div>
                <div className="col-span-2 space-y-1">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center">
                    <ClipboardList size={10} className="mr-1" /> Мутахассислик (Kurs nomi)
                  </label>
                  <input required type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none" placeholder="Masalan: Kardiologiya" />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center">
                    <Layers size={10} className="mr-1" /> Цикл тури
                  </label>
                  <input required type="text" value={formData.cycleType} onChange={(e) => setFormData({ ...formData, cycleType: e.target.value })} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none" placeholder="Ixtisoslashtirish / Malaka oshirish" />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center">
                    <Wallet size={10} className="mr-1" /> Ўқиш turi
                  </label>
                  <select 
                    required 
                    value={formData.studyType} 
                    onChange={(e) => setFormData({ ...formData, studyType: e.target.value })} 
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                  >
                    <option value="">Tanlang...</option>
                    <option value="Xo'jalik hisobida">Xo'jalik hisobida</option>
                    <option value="Byudjet hisobida">Byudjet hisobida</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Mas'ul (Kafedra mudiri)</label>
                <input required type="text" value={formData.departmentHead} onChange={(e) => setFormData({ ...formData, departmentHead: e.target.value })} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none" placeholder="F.I.SH kiriting" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">O'quv soati</label>
                  <input required type="number" value={formData.hours || ''} onChange={(e) => setFormData({ ...formData, hours: parseInt(e.target.value) || 0 })} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl" placeholder="0" />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Kreditlar</label>
                  <input required type="number" value={formData.credits || ''} onChange={(e) => setFormData({ ...formData, credits: parseInt(e.target.value) || 0 })} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl" placeholder="0" />
                </div>
              </div>

              <button type="submit" className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-4 rounded-2xl mt-4 shadow-xl transition-all active:scale-95">
                Saqlash
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CourseManagement;
