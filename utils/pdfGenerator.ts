
import { jsPDF } from 'jspdf';
import { Certificate, Course, Participant, OrgSettings, ElementLayout } from '../types';

export const generatePDF = async (
  cert: Certificate,
  course: Course,
  participant: Participant,
  settings: OrgSettings,
  qrCodeDataUrl: string
) => {
  const orientation = settings.orientation || 'landscape';
  
  const doc = new jsPDF({
    orientation: orientation,
    unit: 'mm',
    format: 'a4',
    putOnlyUsedFonts: true
  });

  const width = doc.internal.pageSize.getWidth();
  const height = doc.internal.pageSize.getHeight();
  const layout = settings.layout;

  // Background
  try {
    doc.addImage(settings.backgroundUrl, 'PNG', 0, 0, width, height, undefined, 'FAST');
  } catch (e) {
    doc.setFillColor(255, 255, 255);
    doc.rect(0, 0, width, height, 'F');
  }

  // Helper Text Renderer
  const renderText = (text: string, l: ElementLayout, isBold = false, isItalic = false) => {
    if (!l) return;
    doc.setTextColor(l.color || '#000000');
    doc.setFont(settings.fontFamily, (isBold && isItalic) ? 'bolditalic' : isBold ? 'bold' : isItalic ? 'italic' : 'normal');
    doc.setFontSize(l.fontSize);
    
    const centeredKeys = ['title', 'participant', 'course', 'date', 'diploma', 'credits', 'extraField', 'headerUz', 'headerEn', 'orgName', 'footerValidity'];
    const isCentered = centeredKeys.some(key => (layout as any)[key] === l) || l.type === 'text';
    
    doc.text(text, l.x, l.y, { 
      align: isCentered ? 'center' : 'left', 
      maxWidth: l.width || undefined 
    });
  };

  // Static Headers
  renderText(settings.headerUz, layout.headerUz, true);
  renderText(settings.headerEn, layout.headerEn, true);
  renderText(settings.orgName, layout.orgName, true);

  // Emblem
  try {
    doc.addImage(settings.emblemUrl, 'PNG', width / 2 - 12.5, 8, 25, 25);
  } catch(e) {}

  // Main Content
  renderText(layout.title.value || 'SERTIFIKAT', layout.title, true);
  
  doc.setTextColor('#000000');
  doc.setFontSize(12);
  doc.setFont(settings.fontFamily, 'bold');
  
  const fullCertNumber = `${cert.certSeries || ''} № ${cert.certNumber}`.trim();
  doc.text(fullCertNumber, width / 2, layout.title.y + 10, { align: 'center' });

  renderText(`${cert.diplomaSeries} ${cert.diplomaNumber}${layout.diploma.value || ''}`, layout.diploma);
  
  renderText(participant.name.toUpperCase(), layout.participant, true);
  
  // Use dates from certificate instead of course
  renderText(`${cert.startDate} dan ${cert.endDate} gacha`, layout.date, true);
  
  const courseInfo = `${course.name} (${course.cycleType})`;
  renderText(courseInfo, layout.course, true, true);
  
  renderText(`${course.credits} kredit / ${course.hours} soatli sinovdan o'tdi`, layout.credits);
  
  if (layout.extraField && layout.extraField.value) {
    renderText(layout.extraField.value, layout.extraField);
  }

  if (layout.directorBlock) {
    doc.setFontSize(layout.directorBlock.fontSize);
    doc.setFont(settings.fontFamily, 'bold');
    doc.text(settings.directorLabel, layout.directorBlock.x, layout.directorBlock.y);
    doc.text(settings.directorName, layout.directorBlock.x, layout.directorBlock.y + 5, { maxWidth: layout.directorBlock.width });
  }

  if (layout.signature && settings.signatureUrl) {
    try {
        doc.addImage(settings.signatureUrl, 'PNG', layout.signature.x, layout.signature.y, layout.signature.width || 30, layout.signature.height || 15);
    } catch(e) { console.error("Signature image error", e); }
  }

  const footerY = height - 12;
  doc.setTextColor('#000000');
  doc.setFontSize(7);
  doc.setFont(settings.fontFamily, 'normal');
  doc.text(`UTFT Portalida ro'yxatga olingan sana: ${cert.issueDate}`, 25, footerY);
  
  doc.setFont(settings.fontFamily, 'bold');
  doc.text(settings.footerValidityText, width / 2, footerY, { align: 'center' });
  
  doc.text(`${settings.regNumberPrefix} ${cert.certSeries}${cert.certNumber}`, width - 25, footerY, { align: 'right' });

  if (qrCodeDataUrl) {
    const qrSize = layout.qrCode.width || layout.qrCode.fontSize;
    doc.addImage(qrCodeDataUrl, 'PNG', layout.qrCode.x, layout.qrCode.y, qrSize, qrSize);
  }

  if (settings.customElements) {
    settings.customElements.forEach(el => {
        if (el.type === 'text') renderText(el.value || '', el, true);
        else if (el.type === 'image') {
            try { doc.addImage(el.value || '', 'PNG', el.x, el.y, el.width || 20, el.height || 20); } catch(e){}
        }
    });
  }

  return doc;
};
