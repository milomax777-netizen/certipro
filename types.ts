
export type UserRole = 'ADMIN' | 'SUPER_ADMIN';

export interface User {
  id: string;
  username: string;
  role: UserRole;
  name: string;
}

export interface Course {
  id: string;
  code: string; 
  name: string; // Kurs (Sikl) nomi / Mutaxassislik
  cycleType: string; // Цикл тури
  studyType: string; // Ўқиш turi (Byudjet/Xo'jalik)
  hours: number;
  credits: number;
  departmentHead: string;
  extraInfo?: string;
}

export interface Participant {
  id: string;
  name: string;
  phone: string;
}

export interface Certificate {
  id: string;
  participantId: string;
  courseId: string;
  issueDate: string;
  startDate: string; // Moved here
  endDate: string;   // Moved here
  uniqueHash: string;
  certSeries: string; 
  certNumber: string; 
  serialNumber: string; 
  diplomaSeries: string;
  diplomaNumber: string;
  status: string;
}

export interface ElementLayout {
  x: number;
  y: number;
  fontSize: number;
  width?: number;
  height?: number;
  color?: string;
  value?: string;
  type: 'text' | 'image' | 'system';
}

export interface CustomElement extends ElementLayout {
  id: string;
  label: string;
}

export interface OrgSettings {
  orgName: string;
  orgInn: string;
  tasdiqnomaText: string;
  logoUrl: string;
  emblemUrl: string;
  signatureUrl: string;
  backgroundUrl: string;
  fontFamily: string;
  primaryColor: string;
  headerUz: string;
  headerEn: string;
  footerValidityText: string;
  directorLabel: string;
  directorName: string;
  regNumberPrefix: string;
  orientation: 'landscape' | 'portrait';
  layout: {
    title: ElementLayout;
    participant: ElementLayout;
    course: ElementLayout;
    date: ElementLayout;
    qrCode: ElementLayout;
    signature: ElementLayout;
    diploma: ElementLayout;
    credits: ElementLayout;
    extraField: ElementLayout;
    headerUz: ElementLayout;
    headerEn: ElementLayout;
    orgName: ElementLayout;
    footerValidity: ElementLayout;
    footerRegNumber: ElementLayout;
    directorBlock: ElementLayout;
  };
  customElements: CustomElement[];
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
}
