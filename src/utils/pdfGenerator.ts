import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Payroll, Employee } from '../types';

// Étendre jsPDF avec autoTable
interface jsPDFWithAutoTable extends jsPDF {
  autoTable: (options: any) => jsPDF;
}

export const generatePaidAgentsPDF = (payrolls: Payroll[], employees: Employee[]) => {
  try {
    console.log('Validation des données...');
    
    // Validation des données d'entrée
    if (!payrolls || !Array.isArray(payrolls) || payrolls.length === 0) {
      throw new Error('Aucune donnée de paie fournie');
    }
    
    if (!employees || !Array.isArray(employees) || employees.length === 0) {
      throw new Error('Aucun employé fourni');
    }
    
    console.log('Création du document PDF...');
    const doc = new jsPDF();
    
    // Vérification que autoTable est disponible
    if (typeof autoTable !== 'function') {
      throw new Error('La fonction autoTable n\'est pas disponible');
    }
    
    console.log('Génération du contenu PDF...');
    
    // Titre principal
    doc.setFontSize(24);
    doc.setTextColor(44, 62, 80);
    doc.text('PAY MASTER SARL', 105, 30, { align: 'center' });
    
    // Sous-titre
    doc.setFontSize(16);
    doc.setTextColor(52, 73, 94);
    doc.text('État des Agents Payés', 105, 45, { align: 'center' });
    
    // Informations de l'entreprise
    doc.setFontSize(10);
    doc.setTextColor(127, 140, 141);
    doc.text('123 Avenue de la Liberté, Kinshasa, RDC', 105, 55, { align: 'center' });
    doc.text('Tél: +243 81 234 5678', 105, 62, { align: 'center' });
    
    // Date de génération
    const currentDate = new Date().toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
    doc.text(`Généré le: ${currentDate}`, 105, 72, { align: 'center' });
    
    // Statistiques
    doc.setFontSize(12);
    doc.setTextColor(44, 62, 80);
    doc.text('Résumé', 20, 90);
    
    const totalPaid = payrolls.reduce((sum, p) => sum + p.salaireNet, 0);
    const totalAgents = payrolls.length;
    const period = `${getMonthName(payrolls[0]?.mois || '01')} ${payrolls[0]?.annee || 2025}`;
    
    // Tableau des statistiques
    autoTable(doc, {
      startY: 95,
      head: [['Métrique', 'Valeur']],
      body: [
        ['Nombre d\'agents payés', totalAgents.toString()],
        ['Total payé', formatCurrency(totalPaid)],
        ['Période de paie', period],
        ['Services représentés', new Set(payrolls.map(p => getEmployeeInfo(p.employeeId, employees)?.service).filter(Boolean)).size.toString()]
      ],
      headStyles: {
        fillColor: [52, 152, 219],
        textColor: 255,
        fontSize: 10,
        fontStyle: 'bold'
      },
      bodyStyles: {
        fontSize: 9
      },
      styles: {
        cellPadding: 4,
        lineWidth: 0.1
      },
      margin: { left: 20, right: 20 },
      tableWidth: 170
    });
    
    // Détails des agents payés
    doc.setFontSize(14);
    doc.setTextColor(44, 62, 80);
    doc.text('Détails des Paiements', 20, (doc as any).lastAutoTable.finalY + 20);
    
    // Préparer les données pour le tableau
    const tableData = payrolls.map(payroll => {
      const employee = getEmployeeInfo(payroll.employeeId, employees);
      if (!employee) return null;
      
      return [
        `${employee.prenom} ${employee.nom}`,
        employee.grade || 'N/A',
        employee.service || 'N/A',
        formatCurrency(payroll.salaireBase),
        formatCurrency(payroll.salaireBrut),
        formatCurrency(payroll.salaireNet),
        `${payroll.joursPrestes} jours`,
        employee.statut || 'N/A'
      ];
    }).filter(Boolean);
    
    // Tableau principal des agents payés
    autoTable(doc, {
      startY: (doc as any).lastAutoTable.finalY + 25,
      head: [
        ['Nom', 'Grade', 'Service', 'Salaire Base', 'Salaire Brut', 'Salaire Net', 'Jours', 'Statut']
      ],
      body: tableData,
      headStyles: {
        fillColor: [41, 128, 185],
        textColor: 255,
        fontSize: 9,
        fontStyle: 'bold'
      },
      bodyStyles: {
        fontSize: 8
      },
      styles: {
        cellPadding: 2,
        lineWidth: 0.1,
        overflow: 'linebreak'
      },
      columnStyles: {
        0: { cellWidth: 30, halign: 'left' }, // Nom
        1: { cellWidth: 20, halign: 'center' }, // Grade
        2: { cellWidth: 22, halign: 'center' }, // Service
        3: { cellWidth: 22, halign: 'right' }, // Salaire Base
        4: { cellWidth: 22, halign: 'right' }, // Salaire Brut
        5: { cellWidth: 22, halign: 'right' }, // Salaire Net
        6: { cellWidth: 12, halign: 'center' }, // Jours
        7: { cellWidth: 15, halign: 'center' }  // Statut
      },
      margin: { left: 20, right: 20 },
      tableWidth: 170,
      didDrawPage: function (data) {
        // Ajouter le numéro de page
        doc.setFontSize(8);
        doc.setTextColor(128);
        doc.text(
          `Page ${(doc as any).getCurrentPageInfo().pageNumber}`,
          data.settings.margin.left,
          doc.internal.pageSize.height - 10
        );
      }
    });
    
    // Détails des avantages et retenues
    doc.setFontSize(12);
    doc.setTextColor(44, 62, 80);
    doc.text('Détails des Avantages et Retenues', 20, (doc as any).lastAutoTable.finalY + 20);
    
    // Tableau des avantages et retenues
    const detailsData = payrolls.map(payroll => {
      const employee = getEmployeeInfo(payroll.employeeId, employees);
      if (!employee) return null;
      
      const totalAvantages = payroll.avantages.transport + payroll.avantages.logement + payroll.avantages.anciennete;
      const totalRetenues = payroll.retenues.cpr + payroll.retenues.cnss + payroll.retenues.syndicat;
      
      return [
        `${employee.prenom} ${employee.nom}`,
        formatCurrency(payroll.avantages.transport),
        formatCurrency(payroll.avantages.logement),
        formatCurrency(payroll.avantages.anciennete),
        formatCurrency(totalAvantages),
        formatCurrency(payroll.retenues.cpr),
        formatCurrency(payroll.retenues.cnss),
        formatCurrency(payroll.retenues.syndicat),
        formatCurrency(totalRetenues)
      ];
    }).filter(Boolean);
    
    autoTable(doc, {
      startY: (doc as any).lastAutoTable.finalY + 25,
      head: [
        ['Agent', 'Transport', 'Logement', 'Ancienneté', 'Total Avantages', 'CPR', 'CNSS', 'Syndicat', 'Total Retenues']
      ],
      body: detailsData,
      headStyles: {
        fillColor: [155, 89, 182],
        textColor: 255,
        fontSize: 8,
        fontStyle: 'bold'
      },
      bodyStyles: {
        fontSize: 7
      },
      styles: {
        cellPadding: 1,
        lineWidth: 0.1,
        overflow: 'linebreak'
      },
      columnStyles: {
        0: { cellWidth: 28, halign: 'left' }, // Agent
        1: { cellWidth: 18, halign: 'right' }, // Transport
        2: { cellWidth: 18, halign: 'right' }, // Logement
        3: { cellWidth: 18, halign: 'right' }, // Ancienneté
        4: { cellWidth: 20, halign: 'right' }, // Total Avantages
        5: { cellWidth: 18, halign: 'right' }, // CPR
        6: { cellWidth: 18, halign: 'right' }, // CNSS
        7: { cellWidth: 18, halign: 'right' }, // Syndicat
        8: { cellWidth: 20, halign: 'right' }  // Total Retenues
      },
      margin: { left: 20, right: 20 },
      tableWidth: 170
    });
    
    // Pied de page
    const finalY = (doc as any).lastAutoTable.finalY + 20;
    doc.setFontSize(10);
    doc.setTextColor(127, 140, 141);
    doc.text('Document généré automatiquement par Pay Master', 105, finalY, { align: 'center' });
    doc.text('Système de Gestion RH & Paie', 105, finalY + 7, { align: 'center' });
    
    // Télécharger le PDF
    const fileName = `etat-agents-payes-${period.toLowerCase().replace(' ', '-')}-${new Date().getFullYear()}.pdf`;
    doc.save(fileName);
    
    console.log('PDF généré avec succès:', fileName);
  } catch (error) {
    console.error('Erreur lors de la génération du PDF:', error);
    throw error; // Relancer l'erreur pour la gestion dans le composant
  }
};

// Nouvelle fonction pour générer le rapport de présence
export const generatePresenceReportPDF = (employees: Employee[], month: string, year: number) => {
  try {
    console.log('Génération du rapport de présence...');
    
    // Validation des données d'entrée
    if (!employees || !Array.isArray(employees) || employees.length === 0) {
      throw new Error('Aucun employé fourni');
    }
    
    console.log('Création du document PDF de présence...');
    const doc = new jsPDF();
    
    // Vérification que autoTable est disponible
    if (typeof autoTable !== 'function') {
      throw new Error('La fonction autoTable n\'est pas disponible');
    }
    
    console.log('Génération du contenu PDF de présence...');
    
    // Titre principal avec design moderne
    doc.setFillColor(52, 152, 219);
    doc.rect(0, 0, 210, 40, 'F');
    
    doc.setFontSize(28);
    doc.setTextColor(255, 255, 255);
    doc.text('📊 RAPPORT DE PRÉSENCE', 105, 25, { align: 'center' });
    
    // Sous-titre
    doc.setFontSize(16);
    doc.setTextColor(255, 255, 255);
    doc.text(`${getMonthName(month)} ${year}`, 105, 35, { align: 'center' });
    
    // Informations de l'entreprise
    doc.setFontSize(10);
    doc.setTextColor(127, 140, 141);
    doc.text('PAY MASTER SARL • 123 Avenue de la Liberté, Kinshasa, RDC', 105, 50, { align: 'center' });
    doc.text('Tél: +243 81 234 5678 • Email: contact@paymaster.cd', 105, 57, { align: 'center' });
    
    // Date de génération
    const currentDate = new Date().toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
    doc.text(`📅 Généré le: ${currentDate}`, 105, 67, { align: 'center' });
    
    // Statistiques générales
    doc.setFontSize(14);
    doc.setTextColor(44, 62, 80);
    doc.text('📈 Statistiques Générales', 20, 85);
    
    const totalEmployees = employees.length;
    const activeEmployees = employees.filter(emp => emp.statut === 'Actif').length;
    const inactiveEmployees = totalEmployees - activeEmployees;
    
    // Tableau des statistiques avec design coloré
    autoTable(doc, {
      startY: 90,
      head: [['Métrique', 'Valeur', 'Pourcentage']],
      body: [
        ['Total Employés', totalEmployees.toString(), '100%'],
        ['Employés Actifs', activeEmployees.toString(), `${Math.round((activeEmployees / totalEmployees) * 100)}%`],
        ['Employés Inactifs', inactiveEmployees.toString(), `${Math.round((inactiveEmployees / totalEmployees) * 100)}%`],
        ['Services représentés', new Set(employees.map(emp => emp.service).filter(Boolean)).size.toString(), '-']
      ],
      headStyles: {
        fillColor: [52, 152, 219],
        textColor: 255,
        fontSize: 10,
        fontStyle: 'bold'
      },
      bodyStyles: {
        fontSize: 9
      },
      styles: {
        cellPadding: 4,
        lineWidth: 0.1
      },
      margin: { left: 20, right: 20 },
      tableWidth: 170
    });
    
    // Répartition par service
    doc.setFontSize(14);
    doc.setTextColor(44, 62, 80);
    doc.text('🏢 Répartition par Service', 20, (doc as any).lastAutoTable.finalY + 20);
    
    const serviceStats = employees.reduce((acc, emp) => {
      const service = emp.service || 'Non défini';
      acc[service] = (acc[service] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    const serviceData = Object.entries(serviceStats).map(([service, count]) => [
      service,
      count.toString(),
      `${Math.round((count / totalEmployees) * 100)}%`
    ]);
    
    autoTable(doc, {
      startY: (doc as any).lastAutoTable.finalY + 25,
      head: [['Service', 'Effectif', 'Pourcentage']],
      body: serviceData,
      headStyles: {
        fillColor: [155, 89, 182],
        textColor: 255,
        fontSize: 10,
        fontStyle: 'bold'
      },
      bodyStyles: {
        fontSize: 9
      },
      styles: {
        cellPadding: 4,
        lineWidth: 0.1
      },
      columnStyles: {
        0: { cellWidth: 60, halign: 'left' },
        1: { cellWidth: 30, halign: 'center' },
        2: { cellWidth: 30, halign: 'center' }
      },
      margin: { left: 20, right: 20 },
      tableWidth: 170
    });
    
    // Détails des employés avec statut de présence
    doc.setFontSize(14);
    doc.setTextColor(44, 62, 80);
    doc.text('👥 Détails des Employés', 20, (doc as any).lastAutoTable.finalY + 20);
    
    // Générer des données de présence simulées (dans un vrai projet, ça viendrait de la base de données)
    const presenceData = employees.map(emp => {
      const workingDays = 26; // Jours ouvrables typiques par mois
      const randomPresence = Math.floor(Math.random() * 3) + 22; // Entre 22 et 24 jours
      const absence = workingDays - randomPresence;
      const presenceRate = Math.round((randomPresence / workingDays) * 100);
      
      // Déterminer le statut de présence
      let presenceStatus = '🟢 Excellent';
      let statusColor = [46, 204, 113];
      
      if (presenceRate < 85) {
        presenceStatus = '🔴 Critique';
        statusColor = [231, 76, 60];
      } else if (presenceRate < 95) {
        presenceStatus = '🟡 Moyen';
        statusColor = [241, 196, 15];
      }
      
      return [
        `${emp.prenom} ${emp.nom}`,
        emp.grade || 'N/A',
        emp.service || 'N/A',
        `${randomPresence}/${workingDays}`,
        `${absence} jours`,
        `${presenceRate}%`,
        presenceStatus
      ];
    });
    
    // Tableau principal des employés avec présence
    autoTable(doc, {
      startY: (doc as any).lastAutoTable.finalY + 25,
      head: [
        ['Employé', 'Grade', 'Service', 'Jours Présence', 'Absences', 'Taux', 'Statut']
      ],
      body: presenceData,
      headStyles: {
        fillColor: [41, 128, 185],
        textColor: 255,
        fontSize: 9,
        fontStyle: 'bold'
      },
      bodyStyles: {
        fontSize: 8
      },
      styles: {
        cellPadding: 2,
        lineWidth: 0.1,
        overflow: 'linebreak'
      },
      columnStyles: {
        0: { cellWidth: 35, halign: 'left' }, // Employé
        1: { cellWidth: 20, halign: 'center' }, // Grade
        2: { cellWidth: 25, halign: 'center' }, // Service
        3: { cellWidth: 20, halign: 'center' }, // Jours Présence
        4: { cellWidth: 18, halign: 'center' }, // Absences
        5: { cellWidth: 15, halign: 'center' }, // Taux
        6: { cellWidth: 25, halign: 'center' }  // Statut
      },
      margin: { left: 20, right: 20 },
      tableWidth: 170,
      didDrawPage: function (data) {
        // Ajouter le numéro de page
        doc.setFontSize(8);
        doc.setTextColor(128);
        doc.text(
          `Page ${(doc as any).getCurrentPageInfo().pageNumber}`,
          data.settings.margin.left,
          doc.internal.pageSize.height - 10
        );
      }
    });
    
    // Résumé des performances
    doc.setFontSize(14);
    doc.setTextColor(44, 62, 80);
    doc.text('📊 Analyse des Performances', 20, (doc as any).lastAutoTable.finalY + 20);
    
    const excellentCount = presenceData.filter(row => row[6].includes('Excellent')).length;
    const moyenCount = presenceData.filter(row => row[6].includes('Moyen')).length;
    const critiqueCount = presenceData.filter(row => row[6].includes('Critique')).length;
    
    const performanceData = [
      ['🟢 Excellent', excellentCount.toString(), `${Math.round((excellentCount / totalEmployees) * 100)}%`],
      ['🟡 Moyen', moyenCount.toString(), `${Math.round((moyenCount / totalEmployees) * 100)}%`],
      ['🔴 Critique', critiqueCount.toString(), `${Math.round((critiqueCount / totalEmployees) * 100)}%`]
    ];
    
    autoTable(doc, {
      startY: (doc as any).lastAutoTable.finalY + 25,
      head: [['Niveau', 'Effectif', 'Pourcentage']],
      body: performanceData,
      headStyles: {
        fillColor: [26, 188, 156],
        textColor: 255,
        fontSize: 10,
        fontStyle: 'bold'
      },
      bodyStyles: {
        fontSize: 9
      },
      styles: {
        cellPadding: 4,
        lineWidth: 0.1
      },
      columnStyles: {
        0: { cellWidth: 50, halign: 'left' },
        1: { cellWidth: 30, halign: 'center' },
        2: { cellWidth: 30, halign: 'center' }
      },
      margin: { left: 20, right: 20 },
      tableWidth: 170
    });
    
    // Recommandations
    doc.setFontSize(14);
    doc.setTextColor(44, 62, 80);
    doc.text('💡 Recommandations', 20, (doc as any).lastAutoTable.finalY + 20);
    
    const recommendations = [
      critiqueCount > 0 ? '🔴 Renforcer le suivi des employés avec un taux de présence critique' : '✅ Tous les employés ont un bon taux de présence',
      '📋 Mettre en place un système de suivi quotidien des présences',
      '🎯 Organiser des sessions de sensibilisation sur l\'importance de la ponctualité',
      '📊 Réviser mensuellement ce rapport pour identifier les tendances'
    ];
    
    recommendations.forEach((rec, index) => {
      doc.setFontSize(9);
      doc.setTextColor(52, 73, 94);
      doc.text(rec, 25, (doc as any).lastAutoTable.finalY + 35 + (index * 8));
    });
    
    // Pied de page avec design
    const finalY = (doc as any).lastAutoTable.finalY + 60;
    doc.setFillColor(52, 152, 219);
    doc.rect(0, finalY - 5, 210, 20, 'F');
    
    doc.setFontSize(10);
    doc.setTextColor(255, 255, 255);
    doc.text('📋 Document généré automatiquement par Pay Master', 105, finalY + 5, { align: 'center' });
    doc.text('🏢 Système de Gestion RH & Paie • Module Présence', 105, finalY + 12, { align: 'center' });
    
    // Télécharger le PDF
    const fileName = `rapport-presence-${getMonthName(month).toLowerCase()}-${year}.pdf`;
    doc.save(fileName);
    
    console.log('Rapport de présence généré avec succès:', fileName);
    return true;
  } catch (error) {
    console.error('Erreur lors de la génération du rapport de présence:', error);
    throw error;
  }
};

// Fonctions utilitaires
const formatCurrency = (amount: number): string => {
  if (amount === 0) return '0 FC';
  return new Intl.NumberFormat('fr-FR', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount) + ' FC';
};

const getEmployeeInfo = (employeeId: string, employees: Employee[]): Employee | undefined => {
  return employees.find(emp => emp.id === employeeId);
};

const getMonthName = (month: string): string => {
  const months = [
    'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
    'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
  ];
  return months[parseInt(month) - 1] || month;
};
