import { Course, Participant, Certificate, OrgSettings, User } from './types';

const API_URL = 'https://aixan.uz/server/api.php';

// Memory cache for the current session to keep UI responsive
let memoryCache = {
  courses: [] as Course[],
  participants: [] as Participant[],
  certificates: [] as Certificate[],
  settings: null as OrgSettings | null
};

export const db = {
  sync: async () => {
    try {
      const res = await fetch(`${API_URL}?action=sync`);
      const data = await res.json();
      if (data && data.success) {
        memoryCache.courses = data.courses || [];
        memoryCache.participants = data.participants || [];
        memoryCache.certificates = data.certificates || [];
        memoryCache.settings = data.settings || null;
        
        // Use sessionStorage instead of localStorage so data clears when browser closes
        sessionStorage.setItem('certipro_cache', JSON.stringify(memoryCache));
      }
      return data;
    } catch (e) {
      console.error("Sync error", e);
      // Try to load from session if offline
      const saved = sessionStorage.getItem('certipro_cache');
      if (saved) memoryCache = JSON.parse(saved);
      return null;
    }
  },

  getCourses: (): Course[] => memoryCache.courses.length ? memoryCache.courses : JSON.parse(sessionStorage.getItem('certipro_cache') || '{"courses":[]}').courses,
  getCertificates: (): Certificate[] => memoryCache.certificates.length ? memoryCache.certificates : JSON.parse(sessionStorage.getItem('certipro_cache') || '{"certificates":[]}').certificates,
  getParticipants: (): Participant[] => memoryCache.participants.length ? memoryCache.participants : JSON.parse(sessionStorage.getItem('certipro_cache') || '{"participants":[]}').participants,
  
  getSettings: (): OrgSettings => {
    if (memoryCache.settings) return memoryCache.settings;
    const saved = sessionStorage.getItem('certipro_cache');
    return saved ? JSON.parse(saved).settings || DEFAULT_SETTINGS : DEFAULT_SETTINGS;
  },

  getUsers: (): User[] => [
    { id: '1', username: 'admin', role: 'ADMIN', name: 'Admin User' },
    { id: '2', username: 'superadmin', role: 'SUPER_ADMIN', name: 'Super Admin' }
  ],

  deleteCertificate: async (id: string) => {
    await fetch(`${API_URL}?action=delete_certificate`, { 
      method: 'POST', 
      body: JSON.stringify({ id }) 
    });
    await db.sync(); // Refetch from server
  },

  saveCertificate: async (cert: Certificate) => {
    await fetch(`${API_URL}?action=save_certificate`, { 
      method: 'POST', 
      body: JSON.stringify(cert) 
    });
    await db.sync();
  },

  saveParticipant: async (participant: Participant) => {
    await fetch(`${API_URL}?action=save_participant`, { 
      method: 'POST', 
      body: JSON.stringify(participant) 
    });
    await db.sync();
  },

  saveCourse: async (course: Course) => {
    await fetch(`${API_URL}?action=save_course`, { 
      method: 'POST', 
      body: JSON.stringify(course) 
    });
    await db.sync();
  },

  deleteCourse: async (id: string) => {
    await fetch(`${API_URL}?action=delete_course`, { 
      method: 'POST', 
      body: JSON.stringify({ id }) 
    });
    await db.sync();
  },

  saveSettings: async (settings: OrgSettings) => {
    await fetch(`${API_URL}?action=save_settings`, { 
      method: 'POST', 
      body: JSON.stringify(settings) 
    });
    await db.sync();
  },
  
  getNextSerialNumber: (): string => {
    const certs = db.getCertificates();
    const numbers = certs.map(c => parseInt(c.certNumber)).filter(n => !isNaN(n));
    return (numbers.length === 0 ? 1 : Math.max(...numbers) + 1).toString().padStart(5, '0');
  }
};

const DEFAULT_SETTINGS: OrgSettings = {
  orgName: 'TIBBIYOT XODIMLARINING KASBIY MALAKASINI RIVOJLANTIRISH MARKAZI',
  orgInn: '201122334',
  tasdiqnomaText: 'Кадрлар малакасини oshirish va qayta tayyorlash Tasdiqnomasi №1334887',
  headerUz: "O'ZBEKISTON RESPUBLIKASI SOG'LIQNI SAQLASH VAZIRLIGI",
  headerEn: "MINISTRY OF HEALTH OF THE REPUBLIC OF UZBEKISTAN",
  footerValidityText: 'Sertifikat amal qilish muddati 5 yil',
  directorLabel: 'Direktor:',
  directorName: 'X.A. ATAULLAYEVICH',
  regNumberPrefix: 'Qayd raqami: ',
  logoUrl: 'https://i.ibb.co/LzN28pX/uzb-emblem.png',
  emblemUrl: 'https://i.ibb.co/LzN28pX/uzb-emblem.png',
  signatureUrl: 'https://i.ibb.co/M9S0Nq7/signature-placeholder.png',
  backgroundUrl: 'https://i.ibb.co/m0B4mG1/cert-bg.png',
  fontFamily: 'times',
  primaryColor: '#004a99',
  orientation: 'landscape',
  layout: {
    title: { x: 148, y: 70, fontSize: 48, type: 'text' },
    participant: { x: 148, y: 115, fontSize: 18, type: 'system' },
    course: { x: 148, y: 140, fontSize: 14, type: 'system' },
    date: { x: 148, y: 125, fontSize: 12, type: 'system' },
    qrCode: { x: 40, y: 135, fontSize: 35, width: 35, height: 35, type: 'system' }, 
    signature: { x: 190, y: 165, fontSize: 30, width: 40, height: 20, type: 'system' },
    diploma: { x: 148, y: 95, fontSize: 10, type: 'system' },
    credits: { x: 148, y: 165, fontSize: 12, type: 'system' },
    extraField: { x: 148, y: 185, fontSize: 10, type: 'system' },
    headerUz: { x: 65, y: 15, fontSize: 9, type: 'system' },
    headerEn: { x: 231, y: 15, fontSize: 9, type: 'system' },
    orgName: { x: 148, y: 42, fontSize: 11, type: 'system' },
    footerValidity: { x: 148, y: 195, fontSize: 7, type: 'system' },
    footerRegNumber: { x: 270, y: 195, fontSize: 7, type: 'system' },
    directorBlock: { x: 210, y: 175, fontSize: 10, type: 'system' }
  },
  customElements: []
};