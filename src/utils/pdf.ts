import jsPDF from 'jspdf';
import { Employee, Payroll, Settings } from '../types';
import { formatCurrency } from './salary';

function formatFC(val: number | string): string {
  if (typeof val === 'number') {
    return val.toLocaleString('fr-FR', { minimumFractionDigits: 2 }).replace(/\s/g, '.').replace(/,/g, ',') + ' FC';
  }
  if (typeof val === 'string' && val !== '') {
    // Si c'est déjà une string, on tente de remplacer les séparateurs
    return val.replace(/\s/g, '.').replace(/,/g, ',') + ' FC';
  }
  return '';
}

export function generatePayslipPDF(
  employee: Employee,
  payroll: Payroll,
  settings: Settings
): void {
  const doc = new jsPDF('landscape', 'mm', 'a4');

  // Marges réduites pour occuper toute la largeur
  const margin = 6;
  const pageWidth = doc.internal.pageSize.getWidth();
  const tableWidth = pageWidth - margin * 2;

  // Colonnes recalculées pour occuper tout l'espace
  const colWidths = [18, 70, 22, 38, 54, 54];
  const colTitles = ['Code', 'LIBELLE', 'Temps', 'Taux journalier', 'Montant à payer', 'Montant à retenir'];

  // En-tête à droite (nom clinique, grade, etc.)
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('BULLETIN DE PAIE', pageWidth - margin - 80, margin + 5, { align: 'left' });
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('Grade: ' + String(employee.grade || ''), pageWidth - margin - 80, margin + 12);
  doc.text('Date: ' + String(new Date(payroll.dateGeneration || new Date()).toLocaleDateString('fr-FR')), pageWidth - margin - 80, margin + 18);

  // En-tête à gauche (nom entreprise)
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text(String(settings.entreprise?.nom || 'ENTREPRISE'), margin, margin + 5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(String(settings.entreprise?.adresse || ''), margin, margin + 11);
  doc.text(String(settings.entreprise?.telephone || ''), margin, margin + 17);

  // Infos employé (sous l'en-tête)
  let y = margin + 25;
  doc.setFont('helvetica', 'bold');
  doc.text('Nom:', margin, y);
  doc.setFont('helvetica', 'normal');
  doc.text(String(employee.nom || '') + ' ' + String(employee.postnom || '') + ' ' + String(employee.prenom || ''), margin + 18, y);
  doc.setFont('helvetica', 'bold');
  doc.text('Matricule:', margin + 70, y);
  doc.setFont('helvetica', 'normal');
  doc.text(String(employee.id || ''), margin + 95, y);
  doc.setFont('helvetica', 'bold');
  doc.text('Sit.fam.:', margin + 120, y);
  doc.setFont('helvetica', 'normal');
  doc.text(String(employee.nombreEnfants || 0), margin + 145, y);
  doc.setFont('helvetica', 'bold');
  doc.text('Equipe:', margin + 160, y);
  doc.setFont('helvetica', 'normal');
  doc.text(String(employee.service || ''), margin + 180, y);

  // Tableau principal
  y += 10;
  let x = margin;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  for (let i = 0; i < colTitles.length; i++) {
    doc.rect(x, y, colWidths[i], 8);
    doc.text(String(colTitles[i]), x + 2, y + 6);
    x += colWidths[i];
  }
  y += 8;

  // Données du tableau (exemple inspiré du modèle)
  doc.setFont('helvetica', 'normal');
  const tableRows = [
    { code: '001', libelle: 'TRAITEMENT JRS PRESTES', temps: payroll.joursPrestes, taux: payroll.tauxJournalier, montantPayer: payroll.salaireBrut, montantRetenir: 0 },
    { code: '009', libelle: "PRIME D'ANCIENNETE", temps: payroll.joursPrestes, taux: settings.montantsFixes.anciennete / payroll.joursPrestes, montantPayer: settings.montantsFixes.anciennete, montantRetenir: 0 },
    { code: '010', libelle: 'PRIME DE MERITE', temps: payroll.joursPrestes, taux: 0, montantPayer: 0, montantRetenir: 0 },
    { code: '015', libelle: 'INDEMNITE DE LOGEMENT', temps: payroll.joursPrestes, taux: settings.montantsFixes.logement / payroll.joursPrestes, montantPayer: settings.montantsFixes.logement, montantRetenir: 0 },
    { code: '016', libelle: 'INDEMNITE DE TRANSPORT', temps: payroll.joursPrestes, taux: settings.montantsFixes.transport, montantPayer: payroll.avantages.transport, montantRetenir: 0 },
    ...Array(5).fill({ code: 'XXX', libelle: '', temps: '', taux: '', montantPayer: '', montantRetenir: '' }),
    { code: '114', libelle: 'AUTRES RETENUES', temps: '', taux: '', montantPayer: '', montantRetenir: 25000 },
    { code: '150', libelle: 'RETENUE COTIS. INSS', temps: '', taux: '', montantPayer: '', montantRetenir: payroll.retenues.cnss },
    { code: '151', libelle: 'RETENUE COTIS. SYNDIC', temps: '', taux: '', montantPayer: '', montantRetenir: payroll.retenues.syndicat },
    { code: '152', libelle: 'RETENUE C.P.R.', temps: '', taux: '', montantPayer: '', montantRetenir: payroll.retenues.cpr },
  ];
  for (const row of tableRows) {
    x = margin;
    doc.rect(x, y, colWidths[0], 7);
    doc.text(String(row.code || ''), x + 2, y + 5);
    x += colWidths[0];
    doc.rect(x, y, colWidths[1], 7);
    doc.text(String(row.libelle || ''), x + 2, y + 5);
    x += colWidths[1];
    doc.rect(x, y, colWidths[2], 7);
    doc.text(row.temps !== '' ? String(row.temps) : '', x + 2, y + 5);
    x += colWidths[2];
    doc.rect(x, y, colWidths[3], 7);
    doc.text(row.taux !== '' ? formatFC(row.taux) : '', x + 2, y + 5);
    x += colWidths[3];
    doc.rect(x, y, colWidths[4], 7);
    doc.text(row.montantPayer !== '' ? formatFC(row.montantPayer) : '', x + 2, y + 5);
    x += colWidths[4];
    doc.rect(x, y, colWidths[5], 7);
    doc.text(row.montantRetenir !== '' ? formatFC(row.montantRetenir) : '', x + 2, y + 5);
    y += 7;
  }

  // Total
  doc.setFont('helvetica', 'bold');
  doc.text('Total', margin + 2, y + 6);
  const totalPayer = payroll.salaireBrut + payroll.avantages.transport + payroll.avantages.logement + payroll.avantages.anciennete;
  const totalRetenir = payroll.retenues.cpr + payroll.retenues.cnss + payroll.retenues.syndicat + 25000;
  doc.text(formatFC(totalPayer), margin + colWidths[0] + colWidths[1] + colWidths[2] + colWidths[3] + 2, y + 6);
  doc.text(formatFC(totalRetenir), margin + colWidths[0] + colWidths[1] + colWidths[2] + colWidths[3] + colWidths[4] + 2, y + 6);

  // NET A PAYER ARRONDI aligné à droite
  y += 12;
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('NET A PAYER ARRONDI', margin + 2, y + 6);
  const netAPayer = totalPayer - totalRetenir;
  doc.text(formatFC(netAPayer), pageWidth - margin - 60, y + 6);

  // Signature et décor bas de page
  y += 20;
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('Signature:', margin, y);
  doc.text('Visa:', margin + 60, y);

  // Télécharger le PDF
  const fileName = `bulletin-paie-${employee.nom}-${employee.prenom}-${payroll.mois}-${payroll.annee}.pdf`;
  doc.save(fileName);
}