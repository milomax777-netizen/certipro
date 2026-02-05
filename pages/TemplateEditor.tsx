
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Save, Move, Type, Settings as SettingsIcon, ChevronLeft, MousePointer2, Layers, Maximize2, Trash2, Monitor, Smartphone, TextQuote, ZoomIn, ZoomOut, RefreshCw, Globe, ArrowRightLeft, ArrowUpDown, Building, CheckCircle2, PlusCircle, Image as ImageIcon, UserCheck, FileText, Maximize, Hand } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { db } from '../store';
import { OrgSettings, ElementLayout, CustomElement } from '../types';

const TemplateEditor: React.FC = () => {
  const navigate = useNavigate();
  const workspaceRef = useRef<HTMLDivElement>(null);
  
  const [settings, setSettings] = useState<OrgSettings>(db.getSettings());
  const [activeElementId, setActiveElementId] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [isSaved, setIsSaved] = useState(false);
  
  // Panning (Hand tool) state
  const [isPanMode, setIsPanMode] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const dragStartRef = useRef({ x: 0, y: 0 });

  const isLandscape = settings.orientation === 'landscape';
  const a4W = isLandscape ? 297 : 210;
  const a4H = isLandscape ? 210 : 297;
  
  const MM_TO_PX = 3.7795275591;
  const baseWidth = a4W * MM_TO_PX;
  const baseHeight = a4H * MM_TO_PX;

  const systemElements = useMemo(() => [
    { id: 'headerUz', label: 'Header (Uzbek)', icon: Globe },
    { id: 'headerEn', label: 'Header (English)', icon: Globe },
    { id: 'orgName', label: 'Markaz Nomi', icon: Building },
    { id: 'title', label: 'Asosiy Sarlavha', icon: Type },
    { id: 'diploma', label: 'Diplom Izohi', icon: Layers },
    { id: 'participant', label: 'Ishtirokchi Ismi', icon: MousePointer2 },
    { id: 'date', label: 'O\'qish Sanasi', icon: Type },
    { id: 'course', label: 'Kurs Nomi', icon: Layers },
    { id: 'credits', label: 'Kreditlar / Soat', icon: Type },
    { id: 'extraField', label: 'Qo\'shimcha Matn', icon: TextQuote },
    { id: 'qrCode', label: 'QR Kod', icon: Maximize2 },
    { id: 'signature', label: 'Imzo Rasmi', icon: ImageIcon },
    { id: 'directorBlock', label: 'Direktor Matni', icon: UserCheck },
    { id: 'footerValidity', label: 'Amal Qilish Muddati', icon: FileText },
    { id: 'footerRegNumber', label: 'Qayd Raqami Footer', icon: FileText },
  ] as const, []);

  const handleAutoFit = () => {
    if (workspaceRef.current) {
      const container = workspaceRef.current;
      const padding = 100;
      const availableW = container.clientWidth - padding;
      const availableH = container.clientHeight - padding;
      
      const scale = Math.min(availableW / baseWidth, availableH / baseHeight);
      setZoom(scale);
      setPanOffset({ x: 0, y: 0 }); // Reset position on autofit
    }
  };

  useEffect(() => {
    if (!workspaceRef.current) return;
    const resizeObserver = new ResizeObserver(() => handleAutoFit());
    resizeObserver.observe(workspaceRef.current);
    handleAutoFit();
    return () => resizeObserver.disconnect();
  }, [settings.orientation]);

  // Handle Panning Events
  const onMouseDown = (e: React.MouseEvent) => {
    if (!isPanMode) return;
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX - panOffset.x,
      y: e.clientY - panOffset.y
    };
  };

  const onMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !isPanMode) return;
    setPanOffset({
      x: e.clientX - dragStartRef.current.x,
      y: e.clientY - dragStartRef.current.y
    });
  };

  const onMouseUp = () => {
    setIsDragging(false);
  };

  const saveChanges = () => {
    db.saveSettings(settings);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  const getElement = (id: string): ElementLayout | undefined => {
    if (id in settings.layout) return (settings.layout as any)[id];
    return settings.customElements.find(el => el.id === id);
  };

  const updateElement = (id: string, field: keyof ElementLayout, val: any) => {
    if (id in settings.layout) {
      setSettings(prev => ({
        ...prev,
        layout: {
          ...prev.layout,
          [id]: { ...(prev.layout as any)[id], [field]: val }
        }
      }));
    } else {
      setSettings(prev => ({
        ...prev,
        customElements: prev.customElements.map(el => el.id === id ? { ...el, [field]: val } : el)
      }));
    }
  };

  const addCustomElement = (type: 'text' | 'image') => {
    const newEl: CustomElement = {
      id: `custom_${Date.now()}`,
      label: type === 'text' ? 'Yangi Matn' : 'Yangi Rasm',
      type,
      x: a4W / 2,
      y: a4H / 2,
      fontSize: type === 'text' ? 12 : 30,
      width: type === 'text' ? 100 : 30,
      height: type === 'text' ? 10 : 30,
      color: '#000000',
      value: type === 'text' ? 'Yangi matn kiritilsin' : 'https://i.ibb.co/LzN28pX/uzb-emblem.png'
    };
    setSettings(prev => ({
      ...prev,
      customElements: [...prev.customElements, newEl]
    }));
    setActiveElementId(newEl.id);
  };

  const deleteCustomElement = (id: string) => {
    if (id in settings.layout) return;
    setSettings(prev => ({
      ...prev,
      customElements: prev.customElements.filter(el => el.id !== id)
    }));
    setActiveElementId(null);
  };

  const centerElementX = (id: string) => {
    updateElement(id, 'x', a4W / 2);
  };

  const ElementOverlay = ({ id, label, children, layout }: { id: string, label: string, children: React.ReactNode, layout: ElementLayout }) => {
    const isActive = activeElementId === id;
    const editorFontSize = layout.fontSize * 1.3333;

    return (
      <div 
        onClick={(e) => { 
          if (isPanMode) return;
          e.stopPropagation(); 
          setActiveElementId(id); 
        }}
        style={{
          position: 'absolute',
          left: `${layout.x * MM_TO_PX}px`,
          top: `${layout.y * MM_TO_PX}px`,
          transform: id === 'qrCode' || id === 'signature' || id === 'directorBlock' ? 'none' : 'translateX(-50%)',
          fontSize: `${editorFontSize}px`,
          color: layout.color || settings.primaryColor,
          cursor: isPanMode ? 'grab' : 'move',
          zIndex: isActive ? 50 : 10,
          whiteSpace: (id === 'qrCode' || id === 'signature' || layout.type === 'image' || !layout.width) ? 'nowrap' : 'normal',
          width: layout.width ? `${layout.width * MM_TO_PX}px` : 'auto',
          height: layout.height ? `${layout.height * MM_TO_PX}px` : 'auto',
          textAlign: (id === 'qrCode' || id === 'signature' || id === 'directorBlock') ? 'left' : 'center',
          padding: '2px',
          lineHeight: 1.1,
          fontFamily: settings.fontFamily === 'times' ? 'Times New Roman, serif' : 'Arial, sans-serif',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: (id === 'qrCode' || id === 'signature' || id === 'directorBlock') ? 'flex-start' : 'center',
          transition: isDragging ? 'none' : 'all 0.15s ease-out',
        }}
        className={`group select-none ${isActive ? 'ring-2 ring-blue-500 ring-offset-2 ring-offset-white bg-blue-50/20 shadow-xl' : 'hover:bg-blue-50/10'}`}
      >
        {isActive && !isPanMode && (
          <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[10px] px-3 py-1.5 rounded-full shadow-2xl flex items-center space-x-2 font-black z-[100] whitespace-nowrap">
            <Move size={12} className="text-blue-400" />
            <span className="uppercase tracking-widest">{label}</span>
          </div>
        )}
        <div style={{ color: layout.color || 'inherit', width: '100%', height: '100%', display: 'flex', justifyContent: (id === 'qrCode' || id === 'signature' || id === 'directorBlock') ? 'flex-start' : 'center', alignItems: 'center' }}>
          {layout.type === 'image' ? (
             <img src={layout.value} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
          ) : children}
        </div>
      </div>
    );
  };

  const activeElement = activeElementId ? getElement(activeElementId) : null;

  return (
    <div className="h-screen bg-slate-50 flex flex-col font-sans overflow-hidden">
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between z-[60] shadow-sm shrink-0">
        <div className="flex items-center space-x-6">
          <button onClick={() => navigate('/settings')} className="p-2.5 hover:bg-slate-100 rounded-2xl transition-all text-slate-500">
            <ChevronLeft size={24} />
          </button>
          <div>
            <h1 className="text-xl font-black text-slate-900 leading-tight">Sertifikat Redaktori</h1>
            <div className="flex items-center space-x-2 mt-1">
               <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest bg-blue-50 px-2 py-0.5 rounded-md">
                 {isLandscape ? 'Albomniy' : 'Vertikal'}
               </span>
               <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">A4 Qog'oz Formati</span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          {isSaved && (
            <div className="flex items-center text-emerald-600 font-bold text-xs bg-emerald-50 px-4 py-2 rounded-2xl border border-emerald-100 animate-in fade-in slide-in-from-top-2">
              <CheckCircle2 size={16} className="mr-2" />
              Saqlandi
            </div>
          )}

          {/* Tools Toggle */}
          <div className="flex bg-slate-100 p-1 rounded-2xl border border-slate-200 shadow-inner">
             <button 
                onClick={() => setIsPanMode(false)} 
                className={`p-2 rounded-xl transition-all ${!isPanMode ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-900'}`}
                title="Tanlash vositasi"
              >
                <MousePointer2 size={20} />
             </button>
             <button 
                onClick={() => setIsPanMode(true)} 
                className={`p-2 rounded-xl transition-all ${isPanMode ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-900'}`}
                title="Qo'l bilan siljitish"
              >
                <Hand size={20} />
             </button>
          </div>
          
          <div className="flex bg-slate-50 border border-slate-200 p-1.5 rounded-2xl items-center">
            <button onClick={() => setZoom(prev => Math.max(0.1, prev - 0.1))} className="p-2 hover:bg-white rounded-xl text-slate-500 transition-all"><ZoomOut size={16} /></button>
            <span className="px-4 text-xs font-black text-slate-800 min-w-[70px] text-center">{Math.round(zoom * 100)}%</span>
            <button onClick={() => setZoom(prev => Math.min(3, prev + 0.1))} className="p-2 hover:bg-white rounded-xl text-slate-500 transition-all"><ZoomIn size={16} /></button>
            <div className="w-[1px] h-4 bg-slate-200 mx-2" />
            <button onClick={handleAutoFit} className="p-2 hover:bg-white rounded-xl text-blue-600 transition-all" title="Ekranga moslash"><Maximize size={16} /></button>
          </div>
          
          <button 
            onClick={saveChanges} 
            className="flex items-center space-x-3 px-8 py-3 rounded-2xl font-black shadow-xl transition-all active:scale-95 bg-slate-900 text-white hover:bg-slate-800 uppercase tracking-widest text-sm"
          >
            <Save size={18} />
            <span>Saqlash</span>
          </button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar Elements */}
        <aside className="w-80 bg-white border-r border-slate-200 flex flex-col shrink-0 overflow-hidden shadow-sm">
          <div className="p-6 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
            <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] flex items-center">
              <Layers size={14} className="mr-2" />
              Elementlar
            </h3>
            <button onClick={() => addCustomElement('text')} className="p-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-500/20">
               <PlusCircle size={16} />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-2">
            {systemElements.map((el) => (
              <button
                key={el.id}
                onClick={() => {
                   setIsPanMode(false);
                   setActiveElementId(el.id);
                }}
                className={`w-full flex items-center space-x-4 px-4 py-3 rounded-2xl transition-all border ${activeElementId === el.id ? 'bg-blue-600 text-white font-black shadow-xl border-blue-500 translate-x-1' : 'bg-white text-slate-600 border-slate-100 hover:bg-slate-50'}`}
              >
                <div className={`p-2 rounded-xl shrink-0 ${activeElementId === el.id ? 'bg-white/20' : 'bg-slate-100 text-slate-400'}`}>
                   <el.icon size={16} />
                </div>
                <span className="text-xs truncate text-left flex-1">{el.label}</span>
              </button>
            ))}
            <div className="h-4" />
            {settings.customElements.map((el) => (
              <button
                key={el.id}
                onClick={() => {
                   setIsPanMode(false);
                   setActiveElementId(el.id);
                }}
                className={`w-full flex items-center space-x-4 px-4 py-3 rounded-2xl transition-all border ${activeElementId === el.id ? 'bg-purple-600 text-white font-black shadow-xl border-purple-500 translate-x-1' : 'bg-white text-slate-600 border-slate-100 hover:bg-purple-50'}`}
              >
                <div className={`p-2 rounded-xl shrink-0 ${activeElementId === el.id ? 'bg-white/20' : 'bg-slate-100 text-slate-400'}`}>
                   <TextQuote size={16} />
                </div>
                <span className="text-xs truncate text-left flex-1">{el.label}</span>
              </button>
            ))}
          </div>
        </aside>

        {/* WORKSPACE */}
        <div 
          ref={workspaceRef} 
          className={`flex-1 overflow-hidden flex items-center justify-center bg-slate-200/50 relative p-4 lg:p-12 select-none ${isPanMode ? 'cursor-grab active:cursor-grabbing' : 'cursor-default'}`} 
          onClick={() => !isPanMode && setActiveElementId(null)}
          onMouseDown={onMouseDown}
          onMouseMove={onMouseMove}
          onMouseUp={onMouseUp}
        >
          {/* Centering Wrapper with Scale and Translation */}
          <div 
            style={{ 
              transform: `translate(${panOffset.x}px, ${panOffset.y}px) scale(${zoom})`,
              transformOrigin: 'center center',
              transition: isDragging ? 'none' : 'transform 0.1s ease-out',
            }}
            className="flex items-center justify-center pointer-events-none"
          >
            {/* The Actual Canvas */}
            <div 
              className="bg-white pointer-events-auto"
              style={{ 
                width: `${baseWidth}px`, 
                height: `${baseHeight}px`,
                backgroundImage: `url(${settings.backgroundUrl})`,
                backgroundSize: '100% 100%',
                backgroundRepeat: 'no-repeat',
                backgroundColor: '#fff',
                position: 'relative',
                boxShadow: '0 30px 60px rgba(0,0,0,0.12), 0 0 0 1px rgba(0,0,0,0.05)',
                border: '1px solid rgba(0,0,0,0.05)'
              }}
            >
              {/* PDF Boundary Guide */}
              <div className="absolute inset-0 border-[0.5mm] border-dashed border-slate-200 pointer-events-none opacity-20" />

              {/* Elements */}
              <ElementOverlay id="headerUz" label="Header (Uz)" layout={settings.layout.headerUz}>
                <span className="font-bold uppercase text-center leading-tight">{settings.headerUz}</span>
              </ElementOverlay>
              <ElementOverlay id="headerEn" label="Header (En)" layout={settings.layout.headerEn}>
                <span className="font-bold uppercase text-center leading-tight">{settings.headerEn}</span>
              </ElementOverlay>
              <ElementOverlay id="orgName" label="Markaz Nomi" layout={settings.layout.orgName}>
                <span className="font-bold uppercase text-center">{settings.orgName}</span>
              </ElementOverlay>
              <ElementOverlay id="title" label="Sarlavha" layout={settings.layout.title}>
                <span className="font-black tracking-tighter">{settings.layout.title.value || 'SERTIFIKAT'}</span>
              </ElementOverlay>
              <ElementOverlay id="participant" label="Ism" layout={settings.layout.participant}>
                <span className="font-black uppercase tracking-tight">FALONCHI PISTONCHIYEV</span>
              </ElementOverlay>
              <ElementOverlay id="course" label="Kurs" layout={settings.layout.course}>
                <span className="font-bold italic text-center">Bolalarda ko'krak qafasi va qorin bo'shlig'i a'zolarining xirurgiyasi...</span>
              </ElementOverlay>
              <ElementOverlay id="date" label="Sana" layout={settings.layout.date}>
                <span className="font-bold">01.01.2024 - 01.02.2024</span>
              </ElementOverlay>
              <ElementOverlay id="credits" label="Kreditlar" layout={settings.layout.credits}>
                <span className="font-bold opacity-80 uppercase tracking-widest text-[0.8em]">72 KREDIT / 72 SOAT</span>
              </ElementOverlay>
              <ElementOverlay id="diploma" label="Diplom" layout={settings.layout.diploma}>
                <span className="font-bold italic border-b-2 border-slate-200">MM № 300937 {settings.layout.diploma.value}</span>
              </ElementOverlay>
              <ElementOverlay id="qrCode" label="QR Kod" layout={settings.layout.qrCode}>
                <div className="w-full h-full bg-slate-50 border-2 border-dashed border-slate-300 flex items-center justify-center text-[10px] font-black text-slate-400 uppercase rounded">QR KOD</div>
              </ElementOverlay>
              <ElementOverlay id="signature" label="Imzo" layout={settings.layout.signature}>
                <img src={settings.signatureUrl} alt="Imzo" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
              </ElementOverlay>
              <ElementOverlay id="directorBlock" label="Direktor" layout={settings.layout.directorBlock}>
                <div className="flex flex-col items-start border-l-4 border-blue-500/20 pl-4 py-1">
                  <span className="font-bold opacity-60 text-[0.8em] uppercase tracking-wider">{settings.directorLabel}</span>
                  <span className="font-black uppercase tracking-tight">{settings.directorName}</span>
                </div>
              </ElementOverlay>
              <ElementOverlay id="footerValidity" label="Muddat" layout={settings.layout.footerValidity}>
                <span className="font-black opacity-60 uppercase">{settings.footerValidityText}</span>
              </ElementOverlay>
              <ElementOverlay id="footerRegNumber" label="Qayd №" layout={settings.layout.footerRegNumber}>
                <span className="font-black opacity-60 uppercase">{settings.regNumberPrefix} 00012</span>
              </ElementOverlay>

              {settings.customElements.map((el) => (
                <ElementOverlay key={el.id} id={el.id} label={el.label} layout={el}>
                  {el.type === 'text' ? <span>{el.value}</span> : null}
                </ElementOverlay>
              ))}

              <div className="absolute pointer-events-none" style={{ left: '50%', transform: 'translateX(-50%)', top: '10mm' }}>
                  <img src={settings.emblemUrl} alt="" style={{ width: '30mm', height: '30mm' }} />
              </div>
            </div>
          </div>
        </div>

        {/* Properties Sidebar */}
        <aside className="w-96 bg-white border-l border-slate-200 flex flex-col shadow-xl z-10 shrink-0 overflow-hidden">
          {activeElementId && activeElement && !isPanMode ? (
            <div className="flex-1 flex flex-col overflow-y-auto">
               <div className="p-8 border-b border-slate-100 bg-slate-50">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Xususiyatlar</h3>
                    <button onClick={() => deleteCustomElement(activeElementId)} className="p-2 text-red-500 hover:text-red-600 transition-all">
                       <Trash2 size={18} />
                    </button>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="p-3 bg-slate-900 text-white rounded-2xl shadow-xl">
                       <SettingsIcon size={20} className="text-blue-400" />
                    </div>
                    <span className="text-sm font-black text-slate-900 uppercase tracking-wider truncate">{activeElementId}</span>
                  </div>
               </div>

               <div className="p-8 space-y-8">
                  {(activeElementId === 'title' || activeElementId === 'diploma' || activeElement.type === 'text') && (
                    <div className="space-y-3">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Matn mazmuni (Izoh)</label>
                        <textarea 
                          rows={3}
                          value={activeElement.value || ''} 
                          onChange={(e) => updateElement(activeElementId, 'value', e.target.value)} 
                          className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-sm outline-none focus:ring-4 focus:ring-blue-500/10"
                        />
                        {activeElementId === 'diploma' && <p className="text-[10px] text-slate-400 italic">Diplom raqamidan keyin chiqadigan izoh matni.</p>}
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-3">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">X (mm)</label>
                      <input type="number" step="0.5" value={activeElement.x} onChange={(e) => updateElement(activeElementId, 'x', parseFloat(e.target.value))} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-sm outline-none" />
                    </div>
                    <div className="space-y-3">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Y (mm)</label>
                      <input type="number" step="0.5" value={activeElement.y} onChange={(e) => updateElement(activeElementId, 'y', parseFloat(e.target.value))} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-sm outline-none" />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-3">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Eni (mm)</label>
                      <input type="number" step="1" value={activeElement.width || 0} onChange={(e) => updateElement(activeElementId, 'width', parseFloat(e.target.value))} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-sm outline-none" />
                    </div>
                    <div className="space-y-3">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Bo'yi (mm)</label>
                      <input type="number" step="1" value={activeElement.height || 0} onChange={(e) => updateElement(activeElementId, 'height', parseFloat(e.target.value))} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-sm outline-none" />
                    </div>
                  </div>

                  {activeElement.type !== 'image' && (
                    <div className="space-y-3">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Shrift o'lchami (pt)</label>
                      <div className="flex items-center space-x-4">
                        <input type="range" min="4" max="150" value={activeElement.fontSize} onChange={(e) => updateElement(activeElementId, 'fontSize', parseInt(e.target.value))} className="flex-1 h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600" />
                        <span className="w-12 text-sm font-black text-slate-900 text-center">{activeElement.fontSize}</span>
                      </div>
                    </div>
                  )}

                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Rangi</label>
                    <div className="flex items-center space-x-4 p-2 bg-slate-50 border border-slate-200 rounded-2xl">
                       <input type="color" value={activeElement.color || '#000000'} onChange={(e) => updateElement(activeElementId, 'color', e.target.value)} className="w-12 h-12 rounded-xl cursor-pointer border-none bg-transparent" />
                       <span className="text-xs font-mono font-bold uppercase tracking-widest flex-1">{activeElement.color || '#000000'}</span>
                    </div>
                  </div>

                  <button 
                    onClick={() => centerElementX(activeElementId)} 
                    className="w-full py-4 text-[10px] font-black uppercase tracking-[0.2em] text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-2xl border-2 border-dashed border-blue-200 transition-all flex items-center justify-center space-x-2"
                  >
                    <ArrowRightLeft size={14} />
                    <span>O'rtaga surish</span>
                  </button>
               </div>
               
               <div className="mt-auto p-8 bg-slate-50 border-t border-slate-100">
                  <button onClick={() => setActiveElementId(null)} className="w-full py-4 text-xs font-black text-slate-400 hover:text-slate-900 uppercase tracking-[0.2em] transition-all bg-white border border-slate-200 rounded-2xl shadow-sm">Bekor qilish</button>
               </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center p-12 text-center text-slate-400 space-y-6">
              <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center shadow-inner">
                 {isPanMode ? <Hand size={40} className="opacity-10" /> : <MousePointer2 size={40} className="opacity-10" />}
              </div>
              <div className="space-y-2">
                 <h4 className="text-lg font-black text-slate-900 tracking-tight">
                    {isPanMode ? "Panoramalashtirish rejimi" : "Element Tanlanmagan"}
                 </h4>
                 <p className="text-xs font-medium leading-relaxed">
                    {isPanMode ? "Sertifikatni siljitish uchun ish maydonini bosing va torting." : "Tahrirlashni boshlash uchun sertifikat ustidagi biron bir elementni bosing."}
                 </p>
              </div>
              {isPanMode && (
                 <button onClick={() => setIsPanMode(false)} className="text-xs font-bold text-blue-600 hover:underline uppercase tracking-widest">Tahrirlash rejimiga qaytish</button>
              )}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};

export default TemplateEditor;
