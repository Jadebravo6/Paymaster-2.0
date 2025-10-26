export interface Employee {
  id: string;
  nom: string;
  postnom: string;
  prenom: string;
  sexe: 'M' | 'F';
  dateNaissance: string;
  dateEngagement: string;
  etatCivil: 'Célibataire' | 'Marié(e)' | 'Divorcé(e)' | 'Veuf(ve)';
  grade: string;
  service: string; // Nouveau champ service
  nombreTrajets: number;
  nombreEnfants: number;
  conjoint?: {
    nom: string;
    postnom: string;
    prenom: string;
  };
  enfants: Array<{
    nom: string;
    postnom: string;
    prenom: string;
    age: number;
  }>;
  statut: 'Actif' | 'En congé' | 'Décédé';
  createdAt: string;
  updatedAt: string;
}

export interface Grade {
  id: string;
  nom: string;
  salaireBase: number;
}

export interface Service {
  id: string;
  nom: string;
  description?: string;
}

export interface Settings {
  taux: {
    cpr: number;
    cnss: number;
    syndicat: number;
  };
  montantsFixes: {
    logement: number;
    anciennete: number;
    transport: number;
  };
  grades: Grade[];
  services: Service[]; // Nouveau champ services
  entreprise: {
    nom: string;
    adresse: string;
    telephone: string;
    logo?: string;
  };
}

export interface Payroll {
  id: string;
  employeeId: string;
  mois: string;
  annee: number;
  joursPrestes: number;
  salaireBase: number;
  tauxJournalier: number;
  salaireBrut: number;
  avantages: {
    transport: number;
    logement: number;
    anciennete: number;
  };
  retenues: {
    cpr: number;
    cnss: number;
    syndicat: number;
  };
  salaireNet: number;
  dateGeneration: string;
}

export interface User {
  username: string;
  password: string;
  nom: string;
  prenom: string;
}