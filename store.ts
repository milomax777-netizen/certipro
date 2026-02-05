
import { Course, Participant, Certificate, OrgSettings, User } from './types';

const STORAGE_KEYS = {
  COURSES: 'certipro_courses',
  PARTICIPANTS: 'certipro_participants',
  CERTIFICATES: 'certipro_certificates',
  SETTINGS: 'certipro_settings',
  USERS: 'certipro_users'
};

const DEFAULT_SETTINGS: OrgSettings = {
  orgName: 'TIBBIYOT XODIMLARINING KASBIY MALAKASINI RIVOJLANTIRISH MARKAZI',
  orgInn: '201122334',
  tasdiqnomaText: 'Кадрлар малакасини ошириш va ularni qayta tayyorlash faoliyatini boshlaganlik yoki tugatganlik haqida qabul qilinganligi haqida Tasdiqnoma №1334887 23.01.2026y',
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
    title: { x: 148, y: 70, fontSize: 48, width: 200, height: 20, color: '#2b6cb0', value: 'SERTIFIKAT', type: 'text' },
    participant: { x: 148, y: 115, fontSize: 18, width: 200, height: 10, color: '#000000', type: 'system' },
    course: { x: 148, y: 140, fontSize: 14, width: 250, height: 20, color: '#000000', type: 'system' },
    date: { x: 148, y: 125, fontSize: 12, width: 150, height: 10, color: '#000000', type: 'system' },
    qrCode: { x: 40, y: 135, fontSize: 35, width: 35, height: 35, type: 'system' }, 
    signature: { x: 190, y: 165, fontSize: 30, width: 40, height: 20, type: 'system' },
    diploma: { x: 148, y: 95, fontSize: 10, width: 150, height: 10, color: '#000000', value: ' - ushbu sertifikat egasining diplom raqami', type: 'system' },
    credits: { x: 148, y: 165, fontSize: 12, width: 150, height: 10, color: '#000000', type: 'system' },
    extraField: { x: 148, y: 185, fontSize: 10, width: 150, height: 10, color: '#64748b', type: 'system' },
    headerUz: { x: 65, y: 15, fontSize: 9, width: 65, height: 15, color: '#000000', type: 'system' },
    headerEn: { x: 231, y: 15, fontSize: 9, width: 65, height: 15, color: '#000000', type: 'system' },
    orgName: { x: 148, y: 42, fontSize: 11, width: 220, height: 15, color: '#000000', type: 'system' },
    footerValidity: { x: 148, y: 195, fontSize: 7, width: 100, height: 5, color: '#000000', type: 'system' },
    footerRegNumber: { x: 270, y: 195, fontSize: 7, width: 50, height: 5, color: '#000000', type: 'system' },
    directorBlock: { x: 210, y: 175, fontSize: 10, width: 100, height: 10, color: '#000000', type: 'system' }
  },
  customElements: []
};

const INITIAL_USERS: User[] = [
  { id: '1', username: 'admin', role: 'ADMIN', name: 'Standard Admin' },
  { id: '2', username: 'superadmin', role: 'SUPER_ADMIN', name: 'Super Admin' }
];

export const db = {
  getCourses: (): Course[] => {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEYS.COURSES) || '[]');
    return data.map((c: any) => ({
      ...c,
      code: c.code || '',
      cycleType: c.cycleType || '',
      studyType: c.studyType || 'Xo\'jalik hisobida'
    }));
  },
  saveCourse: (course: Course) => {
    const courses = db.getCourses();
    const index = courses.findIndex(c => c.id === course.id);
    if (index > -1) courses[index] = course;
    else courses.push(course);
    localStorage.setItem(STORAGE_KEYS.COURSES, JSON.stringify(courses));
  },
  deleteCourse: (id: string) => {
    const courses = db.getCourses().filter(c => c.id !== id);
    localStorage.setItem(STORAGE_KEYS.COURSES, JSON.stringify(courses));
  },

  getParticipants: (): Participant[] => JSON.parse(localStorage.getItem(STORAGE_KEYS.PARTICIPANTS) || '[]'),
  saveParticipant: (participant: Participant) => {
    const participants = db.getParticipants();
    const index = participants.findIndex(p => p.id === participant.id);
    if (index > -1) participants[index] = participant;
    else participants.push(participant);
    localStorage.setItem(STORAGE_KEYS.PARTICIPANTS, JSON.stringify(participants));
  },

  getCertificates: (): Certificate[] => {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEYS.CERTIFICATES) || '[]');
    return data.map((cert: any) => ({
      ...cert,
      certSeries: cert.certSeries || '',
      certNumber: cert.certNumber || cert.serialNumber || ''
    }));
  },
  getNextSerialNumber: (): string => {
    const certs = db.getCertificates();
    if (certs.length === 0) return '00001';
    const numbers = certs.map(c => parseInt(c.certNumber)).filter(n => !isNaN(n));
    if (numbers.length === 0) return '00001';
    const next = Math.max(...numbers) + 1;
    return next.toString().padStart(5, '0');
  },
  saveCertificate: (cert: Certificate) => {
    const certs = db.getCertificates();
    const index = certs.findIndex(c => c.id === cert.id);
    if (index > -1) {
      certs[index] = cert;
    } else {
      certs.push(cert);
    }
    localStorage.setItem(STORAGE_KEYS.CERTIFICATES, JSON.stringify(certs));
  },
  deleteCertificate: (id: string) => {
    const certs = db.getCertificates().filter(c => c.id !== id);
    localStorage.setItem(STORAGE_KEYS.CERTIFICATES, JSON.stringify(certs));
  },

  getSettings: (): OrgSettings => {
    const saved = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    const parsed = saved ? JSON.parse(saved) : DEFAULT_SETTINGS;
    
    if (!parsed.orgInn) parsed.orgInn = DEFAULT_SETTINGS.orgInn;
    if (!parsed.tasdiqnomaText) parsed.tasdiqnomaText = DEFAULT_SETTINGS.tasdiqnomaText;
    if (!parsed.footerValidityText) parsed.footerValidityText = DEFAULT_SETTINGS.footerValidityText;
    if (!parsed.directorLabel) parsed.directorLabel = DEFAULT_SETTINGS.directorLabel;
    if (!parsed.directorName) parsed.directorName = DEFAULT_SETTINGS.directorName;
    if (!parsed.regNumberPrefix) parsed.regNumberPrefix = DEFAULT_SETTINGS.regNumberPrefix;
    
    if (!parsed.customElements) parsed.customElements = [];
    
    return parsed;
  },
  saveSettings: (settings: OrgSettings) => {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  },

  getUsers: (): User[] => {
    const saved = localStorage.getItem(STORAGE_KEYS.USERS);
    return saved ? JSON.parse(saved) : INITIAL_USERS;
  },
  saveUser: (user: User) => {
    const users = db.getUsers();
    users.push(user);
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  }
};
