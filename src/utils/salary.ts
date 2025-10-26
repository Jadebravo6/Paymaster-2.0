import { Employee, Settings } from '../types';

export interface SalaryCalculation {
  salaireBase: number;
  tauxJournalier: number;
  salaireBrut: number;
  avantages: {
    transport: number;
    logement: number;
    anciennete: number;
    total: number;
  };
  retenues: {
    cpr: number;
    cnss: number;
    syndicat: number;
    total: number;
  };
  salaireNet: number;
}

export function calculateSalary(
  employee: Employee,
  joursPrestes: number,
  settings: Settings
): SalaryCalculation {
  // Trouver le grade de l'employé
  const grade = settings.grades.find(g => g.nom === employee.grade);
  const salaireBase = grade ? grade.salaireBase : 0;

  // Calcul du taux journalier : salaire de base × 100 / 26
  const tauxJournalier = (salaireBase * 100) / 26;

  // Calcul du salaire brut : taux journalier × jours prestés
  const salaireBrut = tauxJournalier * joursPrestes;

  // Calcul des avantages
  const transport = employee.statut === 'Actif' 
    ? settings.montantsFixes.transport * employee.nombreTrajets 
    : 0;
  
  const logement = settings.montantsFixes.logement;
  
  // Ancienneté basée sur la date d'engagement
  const dateEngagement = new Date(employee.dateEngagement);
  const now = new Date();
  const ancienneteAnnees = Math.floor((now.getTime() - dateEngagement.getTime()) / (365.25 * 24 * 60 * 60 * 1000));
  const anciennete = ancienneteAnnees * settings.montantsFixes.anciennete;

  const totalAvantages = transport + logement + anciennete;

  // Calcul des retenues (en pourcentage du salaire brut)
  const cpr = (salaireBrut * settings.taux.cpr) / 100;
  const cnss = (salaireBrut * settings.taux.cnss) / 100;
  const syndicat = (salaireBrut * settings.taux.syndicat) / 100;
  const totalRetenues = cpr + cnss + syndicat;

  // Calcul du salaire net
  const salaireNet = salaireBrut + totalAvantages - totalRetenues;

  return {
    salaireBase,
    tauxJournalier,
    salaireBrut,
    avantages: {
      transport,
      logement,
      anciennete,
      total: totalAvantages,
    },
    retenues: {
      cpr,
      cnss,
      syndicat,
      total: totalRetenues,
    },
    salaireNet,
  };
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('fr-CD', {
    style: 'currency',
    currency: 'CDF',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount).replace('CDF', 'FC');
}