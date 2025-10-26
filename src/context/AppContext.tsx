import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Employee, Settings, Payroll, User } from '../types';

interface AppContextType {
  user: User | null;
  employees: Employee[];
  settings: Settings;
  payrolls: Payroll[];
  login: (username: string, password: string) => boolean;
  logout: () => void;
  addEmployee: (employee: Omit<Employee, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateEmployee: (id: string, employee: Partial<Employee>) => void;
  deleteEmployee: (id: string) => void;
  updateSettings: (settings: Partial<Settings>) => void;
  addPayroll: (payroll: Omit<Payroll, 'id' | 'dateGeneration'>) => void;
  getEmployeeById: (id: string) => Employee | undefined;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const defaultSettings: Settings = {
  taux: {
    cpr: 3,
    cnss: 3.5,
    syndicat: 1,
  },
  montantsFixes: {
    logement: 50000,
    anciennete: 10000,
    transport: 1000,
  },
  grades: [
    { id: '1', nom: 'Agent', salaireBase: 200000 },
    { id: '2', nom: 'Superviseur', salaireBase: 350000 },
    { id: '3', nom: 'Chef de service', salaireBase: 500000 },
    { id: '4', nom: 'Directeur', salaireBase: 800000 },
  ],
  services: [
    { id: '1', nom: 'Administration', description: 'Service administratif' },
    { id: '2', nom: 'Comptabilité', description: 'Service comptable' },
    { id: '3', nom: 'Ressources Humaines', description: 'Service RH' },
    { id: '4', nom: 'Informatique', description: 'Service IT' },
    { id: '5', nom: 'Marketing', description: 'Service marketing' },
    { id: '6', nom: 'Ventes', description: 'Service commercial' },
    { id: '7', nom: 'Production', description: 'Service production' },
    { id: '8', nom: 'Maintenance', description: 'Service maintenance' },
  ],
  entreprise: {
    nom: 'Pay Master SARL',
    adresse: '123 Avenue de la Liberté, Kinshasa, RDC',
    telephone: '+243 81 234 5678',
  },
};

const testUser: User = {
  username: 'admin',
  password: 'admin123',
  nom: 'Administrateur',
  prenom: 'Système',
};

// Données fictives pour la démonstration
const sampleEmployees: Employee[] = [
  {
    id: '1',
    nom: 'Mukendi',
    postnom: 'Kabongo',
    prenom: 'Jean-Pierre',
    sexe: 'M',
    dateNaissance: '1985-03-15',
    dateEngagement: '2020-01-15',
    etatCivil: 'Marié(e)',
    grade: 'Directeur',
    service: 'Administration',
    nombreTrajets: 4,
    nombreEnfants: 2,
    conjoint: {
      nom: 'Mbuyi',
      postnom: 'Kalala',
      prenom: 'Marie-Claire'
    },
    enfants: [
      { nom: 'Mukendi', postnom: 'Kabongo', prenom: 'David', age: 12 },
      { nom: 'Mukendi', postnom: 'Kabongo', prenom: 'Sarah', age: 8 }
    ],
    statut: 'Actif',
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z'
  },
  {
    id: '2',
    nom: 'Tshimanga',
    postnom: 'Mwamba',
    prenom: 'Claudine',
    sexe: 'F',
    dateNaissance: '1990-07-22',
    dateEngagement: '2021-06-01',
    etatCivil: 'Célibataire',
    grade: 'Chef de service',
    service: 'Ressources Humaines',
    nombreTrajets: 2,
    nombreEnfants: 0,
    enfants: [],
    statut: 'Actif',
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z'
  },
  {
    id: '3',
    nom: 'Kasongo',
    postnom: 'Mujinga',
    prenom: 'Patrick',
    sexe: 'M',
    dateNaissance: '1988-11-10',
    dateEngagement: '2019-03-20',
    etatCivil: 'Marié(e)',
    grade: 'Superviseur',
    service: 'Comptabilité',
    nombreTrajets: 3,
    nombreEnfants: 3,
    conjoint: {
      nom: 'Ngoy',
      postnom: 'Kabila',
      prenom: 'Esperance'
    },
    enfants: [
      { nom: 'Kasongo', postnom: 'Mujinga', prenom: 'Grace', age: 15 },
      { nom: 'Kasongo', postnom: 'Mujinga', prenom: 'Emmanuel', age: 10 },
      { nom: 'Kasongo', postnom: 'Mujinga', prenom: 'Joie', age: 5 }
    ],
    statut: 'Actif',
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z'
  },
  {
    id: '4',
    nom: 'Ilunga',
    postnom: 'Katende',
    prenom: 'Francine',
    sexe: 'F',
    dateNaissance: '1992-05-18',
    dateEngagement: '2022-09-15',
    etatCivil: 'Divorcé(e)',
    grade: 'Agent',
    service: 'Informatique',
    nombreTrajets: 2,
    nombreEnfants: 1,
    enfants: [
      { nom: 'Ilunga', postnom: 'Katende', prenom: 'Blessing', age: 7 }
    ],
    statut: 'Actif',
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z'
  },
  {
    id: '5',
    nom: 'Mbuyi',
    postnom: 'Tshiaba',
    prenom: 'Joseph',
    sexe: 'M',
    dateNaissance: '1987-12-03',
    dateEngagement: '2018-11-10',
    etatCivil: 'Marié(e)',
    grade: 'Superviseur',
    service: 'Marketing',
    nombreTrajets: 4,
    nombreEnfants: 4,
    conjoint: {
      nom: 'Kabamba',
      postnom: 'Mwenze',
      prenom: 'Henriette'
    },
    enfants: [
      { nom: 'Mbuyi', postnom: 'Tshiaba', prenom: 'Jonathan', age: 16 },
      { nom: 'Mbuyi', postnom: 'Tshiaba', prenom: 'Ruth', age: 13 },
      { nom: 'Mbuyi', postnom: 'Tshiaba', prenom: 'Samuel', age: 9 },
      { nom: 'Mbuyi', postnom: 'Tshiaba', prenom: 'Esther', age: 4 }
    ],
    statut: 'En congé',
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z'
  },
  {
    id: '6',
    nom: 'Ngalula',
    postnom: 'Mwilambwe',
    prenom: 'Bernadette',
    sexe: 'F',
    dateNaissance: '1995-08-25',
    dateEngagement: '2023-02-01',
    etatCivil: 'Célibataire',
    grade: 'Agent',
    service: 'Ventes',
    nombreTrajets: 1,
    nombreEnfants: 0,
    enfants: [],
    statut: 'Actif',
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z'
  },
  {
    id: '7',
    nom: 'Kabila',
    postnom: 'Mwenze',
    prenom: 'André',
    sexe: 'M',
    dateNaissance: '1983-01-12',
    dateEngagement: '2017-05-20',
    etatCivil: 'Veuf(ve)',
    grade: 'Chef de service',
    service: 'Production',
    nombreTrajets: 3,
    nombreEnfants: 2,
    enfants: [
      { nom: 'Kabila', postnom: 'Mwenze', prenom: 'Gloire', age: 14 },
      { nom: 'Kabila', postnom: 'Mwenze', prenom: 'Victoire', age: 11 }
    ],
    statut: 'Actif',
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z'
  },
  {
    id: '8',
    nom: 'Kalombo',
    postnom: 'Tshisekedi',
    prenom: 'Micheline',
    sexe: 'F',
    dateNaissance: '1991-04-30',
    dateEngagement: '2021-08-12',
    etatCivil: 'Marié(e)',
    grade: 'Agent',
    service: 'Maintenance',
    nombreTrajets: 2,
    nombreEnfants: 1,
    conjoint: {
      nom: 'Mwamba',
      postnom: 'Katanga',
      prenom: 'Olivier'
    },
    enfants: [
      { nom: 'Kalombo', postnom: 'Tshisekedi', prenom: 'Miracle', age: 3 }
    ],
    statut: 'Actif',
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z'
  }
];

// Données de paie fictives
const samplePayrolls: Payroll[] = [
  {
    id: '1',
    employeeId: '1',
    mois: '01',
    annee: 2025,
    joursPrestes: 26,
    salaireBase: 800000,
    tauxJournalier: 3076923.08,
    salaireBrut: 800000,
    avantages: {
      transport: 4000,
      logement: 50000,
      anciennete: 50000
    },
    retenues: {
      cpr: 24000,
      cnss: 28000,
      syndicat: 8000
    },
    salaireNet: 844000,
    dateGeneration: '2025-01-15T10:30:00.000Z'
  },
  {
    id: '2',
    employeeId: '2',
    mois: '01',
    annee: 2025,
    joursPrestes: 24,
    salaireBase: 500000,
    tauxJournalier: 1923076.92,
    salaireBrut: 461538.46,
    avantages: {
      transport: 2000,
      logement: 50000,
      anciennete: 40000
    },
    retenues: {
      cpr: 13846.15,
      cnss: 16153.85,
      syndicat: 4615.38
    },
    salaireNet: 518923.08,
    dateGeneration: '2025-01-15T10:35:00.000Z'
  },
  {
    id: '3',
    employeeId: '3',
    mois: '01',
    annee: 2025,
    joursPrestes: 25,
    salaireBase: 350000,
    tauxJournalier: 1346153.85,
    salaireBrut: 336538.46,
    avantages: {
      transport: 3000,
      logement: 50000,
      anciennete: 60000
    },
    retenues: {
      cpr: 10096.15,
      cnss: 11778.85,
      syndicat: 3365.38
    },
    salaireNet: 424298.08,
    dateGeneration: '2025-01-15T10:40:00.000Z'
  },
  {
    id: '4',
    employeeId: '4',
    mois: '01',
    annee: 2025,
    joursPrestes: 22,
    salaireBase: 200000,
    tauxJournalier: 769230.77,
    salaireBrut: 169230.77,
    avantages: {
      transport: 2000,
      logement: 50000,
      anciennete: 30000
    },
    retenues: {
      cpr: 5076.92,
      cnss: 5923.08,
      syndicat: 1692.31
    },
    salaireNet: 239538.46,
    dateGeneration: '2025-01-15T10:45:00.000Z'
  }
];
export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [employees, setEmployees] = useState<Employee[]>(sampleEmployees);
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [payrolls, setPayrolls] = useState<Payroll[]>(samplePayrolls);

  useEffect(() => {
    // Load data from localStorage
    const savedUser = localStorage.getItem('paymaster_user');
    const savedEmployees = localStorage.getItem('paymaster_employees');
    const savedSettings = localStorage.getItem('paymaster_settings');
    const savedPayrolls = localStorage.getItem('paymaster_payrolls');

    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }

    if (savedEmployees) {
      setEmployees(JSON.parse(savedEmployees));
    } else {
      // Si pas de données sauvegardées, utiliser les données d'exemple
      localStorage.setItem('paymaster_employees', JSON.stringify(sampleEmployees));
    }

    if (savedSettings) {
      setSettings({ ...defaultSettings, ...JSON.parse(savedSettings) });
    }

    if (savedPayrolls) {
      setPayrolls(JSON.parse(savedPayrolls));
    } else {
      // Si pas de données sauvegardées, utiliser les données d'exemple
      localStorage.setItem('paymaster_payrolls', JSON.stringify(samplePayrolls));
    }
  }, []);

  const login = (username: string, password: string): boolean => {
    if (username === testUser.username && password === testUser.password) {
      setUser(testUser);
      localStorage.setItem('paymaster_user', JSON.stringify(testUser));
      return true;
    }
    return false;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('paymaster_user');
  };

  const addEmployee = (employeeData: Omit<Employee, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newEmployee: Employee = {
      ...employeeData,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const updatedEmployees = [...employees, newEmployee];
    setEmployees(updatedEmployees);
    localStorage.setItem('paymaster_employees', JSON.stringify(updatedEmployees));
  };

  const updateEmployee = (id: string, employeeData: Partial<Employee>) => {
    const updatedEmployees = employees.map(emp =>
      emp.id === id
        ? { ...emp, ...employeeData, updatedAt: new Date().toISOString() }
        : emp
    );
    setEmployees(updatedEmployees);
    localStorage.setItem('paymaster_employees', JSON.stringify(updatedEmployees));
  };

  const deleteEmployee = (id: string) => {
    const updatedEmployees = employees.filter(emp => emp.id !== id);
    setEmployees(updatedEmployees);
    localStorage.setItem('paymaster_employees', JSON.stringify(updatedEmployees));
  };

  const updateSettings = (newSettings: Partial<Settings>) => {
    const updatedSettings = { ...settings, ...newSettings };
    setSettings(updatedSettings);
    localStorage.setItem('paymaster_settings', JSON.stringify(updatedSettings));
  };

  const addPayroll = (payrollData: Omit<Payroll, 'id' | 'dateGeneration'>) => {
    const newPayroll: Payroll = {
      ...payrollData,
      id: Date.now().toString(),
      dateGeneration: new Date().toISOString(),
    };

    const updatedPayrolls = [...payrolls, newPayroll];
    setPayrolls(updatedPayrolls);
    localStorage.setItem('paymaster_payrolls', JSON.stringify(updatedPayrolls));
  };

  const getEmployeeById = (id: string): Employee | undefined => {
    return employees.find(emp => emp.id === id);
  };

  return (
    <AppContext.Provider
      value={{
        user,
        employees,
        settings,
        payrolls,
        login,
        logout,
        addEmployee,
        updateEmployee,
        deleteEmployee,
        updateSettings,
        addPayroll,
        getEmployeeById,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};