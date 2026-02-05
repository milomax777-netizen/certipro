import { Course, Participant, Certificate, OrgSettings, User } from './types';

const API_URL = 'https://aixan.uz/server/api.php';

// Faqatgina dastur ishlab turgan vaqtda (RAMda) ma'lumotlarni saqlaymiz.
// Brauzer yangilanganda ma'lumotlar serverdan qayta yuklanadi.
let memoryCache = {
  courses: [] as Course[],
  participants: [] as Participant[],
  certificates: [] as Certificate[],
  settings: null as OrgSettings | null
};

export const db = {
  // Barcha ma'lumotlarni serverdan yuklab olish
  sync: async () => {
    try {
      const res = await fetch(`${API_URL}?action=sync`);
      const result = await res.json();
      if (result && result.success) {
        memoryCache.courses = result.data.courses || [];
        memoryCache.participants = result.data.participants || [];
        memoryCache.certificates = result.data.certificates || [];
        memoryCache.settings = result.data.settings || null;
      }
      return result;
    } catch (e) {
      console.error("Sync xatosi:", e);
      return { success: false, error: e };
    }
  },

  getCourses: (): Course[] => memoryCache.courses,
  getCertificates: (): Certificate[] => memoryCache.certificates,
  getParticipants: (): Participant[] => memoryCache.participants,
  
  getSettings: (): OrgSettings => {
    return memoryCache.settings || DEFAULT_SETTINGS;
  },

  getUsers: (): User[] => [
    { id: '1', username: 'admin', role: 'ADMIN', name: 'Admin User' },
    { id: '2', username: 'superadmin', role: 'SUPER_ADMIN', name: 'Super Admin' }
  ],

  deleteCertificate: async (id: string) => {
    await fetch(`${API_URL}?action=delete_certificate`, { 
      method: 'POST', 
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }) 
    });
    await db.sync(); // O'chirilgandan keyin bazani qayta o'qiymiz
  },

  saveCertificate: async (cert: Certificate) => {
    const res = await fetch(`${API_URL}?action=save_certificate`, { 
      method: 'POST', 
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(cert) 
    });
    const result = await res.json();
    if (result.success) await db.sync();
    return result;
  },

  saveParticipant: async (participant: Participant) => {
    const res = await fetch(`${API_URL}?action=save_participant`, { 
      method: 'POST', 
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(participant) 
    });
    const result = await res.json();
    if (result.success) await db.sync();
    return result;
  },

  saveCourse: async (course: Course) => {
    const res = await fetch(`${API_URL}?action=save_course`, { 
      method: 'POST', 
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(course) 
    });
    const result = await res.json();
    if (result.success) await db.sync();
    return result;
  },

  deleteCourse: async (id: string) => {
    await fetch(`${API_URL}?action=delete_course`, { 
      method: 'POST', 
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }) 
    });
    await db.sync();
  },

  saveSettings: async (settings: OrgSettings) => {
    const res = await fetch(`${API_URL}?action=save_settings`, { 
      method: 'POST', 
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settings) 
    });
    const result = await res.json();
    if (result.success) await db.sync();
    return result;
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