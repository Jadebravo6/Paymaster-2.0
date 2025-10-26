import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { DataTable } from '../components/ui/DataTable';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Alert } from '../components/ui/Alert';
import { Modal } from '../components/ui/Modal';
import { Calculator, FileText, Download, Eye, Users, DollarSign } from 'lucide-react';
import { Employee, Payroll as PayrollType } from '../types';
import { calculateSalary, formatCurrency } from '../utils/salary';
import { generatePayslipPDF } from '../utils/pdf';

export const Payroll: React.FC = () => {
  const { employees, payrolls, addPayroll, settings, getEmployeeById } = useApp();
  const [monthFilter, setMonthFilter] = useState(new Date().getMonth() + 1);
  const [yearFilter, setYearFilter] = useState(new Date().getFullYear());
  const [alert, setAlert] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [previewPayroll, setPreviewPayroll] = useState<PayrollType | null>(null);
  const [showPaidAgents, setShowPaidAgents] = useState(false);

  // Filtrer les paies
  const filteredPayrolls = payrolls.filter(payroll => 
    parseInt(payroll.mois) === monthFilter && payroll.annee === yearFilter
  );

  // Données fictives des agents payés
  const paidAgentsData = [
    {
      id: 'AG001',
      nom: 'Mukendi',
      postnom: 'Lumumba',
      prenom: 'Patrice',
      service: 'Direction Générale',
      grade: 'Directeur Général',
      salaireBrut: 2500000,
      salaireNet: 2150000,
      avantages: 450000,
      retenues: 300000,
      statut: 'Payé',
      datePaiement: '15/12/2024'
    },
    {
      id: 'AG002',
      nom: 'Kabila',
      postnom: 'Joseph',
      prenom: 'Marie',
      service: 'Ressources Humaines',
      grade: 'Chef de Service',
      salaireBrut: 1800000,
      salaireNet: 1550000,
      avantages: 320000,
      retenues: 250000,
      statut: 'Payé',
      datePaiement: '15/12/2024'
    },
    {
      id: 'AG003',
      nom: 'Tshisekedi',
      postnom: 'Félix',
      prenom: 'Antoine',
      service: 'Comptabilité',
      grade: 'Comptable Senior',
      salaireBrut: 1200000,
      salaireNet: 1020000,
      avantages: 180000,
      retenues: 180000,
      statut: 'Payé',
      datePaiement: '15/12/2024'
    },
    {
      id: 'AG004',
      nom: 'Mobutu',
      postnom: 'Sese',
      prenom: 'Seko',
      service: 'Informatique',
      grade: 'Développeur',
      salaireBrut: 1000000,
      salaireNet: 850000,
      avantages: 150000,
      retenues: 150000,
      statut: 'Payé',
      datePaiement: '15/12/2024'
    },
    {
      id: 'AG005',
      nom: 'Lumumba',
      postnom: 'Patrice',
      prenom: 'Émery',
      service: 'Marketing',
      grade: 'Chargé de Marketing',
      salaireBrut: 900000,
      salaireNet: 765000,
      avantages: 120000,
      retenues: 135000,
      statut: 'Payé',
      datePaiement: '15/12/2024'
    },
    {
      id: 'AG006',
      nom: 'Kasa-Vubu',
      postnom: 'Joseph',
      prenom: 'Claudine',
      service: 'Administration',
      grade: 'Secrétaire',
      salaireBrut: 750000,
      salaireNet: 637500,
      avantages: 90000,
      retenues: 112500,
      statut: 'Payé',
      datePaiement: '15/12/2024'
    }
  ];

  const paidAgentsColumns = [
    {
      key: 'employeeInfo',
      label: 'Informations employé',
      render: (agent: any) => (
        <div>
          <div className="font-medium">{agent.prenom} {agent.nom} {agent.postnom}</div>
          <div className="text-sm text-gray-500">{agent.service} - {agent.grade}</div>
          <div className="text-xs text-blue-600">ID: {agent.id}</div>
        </div>
      ),
    },
    {
      key: 'salaireBrut',
      label: 'Salaire brut',
      render: (agent: any) => (
        <span className="font-semibold text-gray-700">
          {formatCurrency(agent.salaireBrut)}
        </span>
      ),
    },
    {
      key: 'avantages',
      label: 'Avantages',
      render: (agent: any) => (
        <span className="text-green-600">
          {formatCurrency(agent.avantages)}
        </span>
      ),
    },
    {
      key: 'retenues',
      label: 'Retenues',
      render: (agent: any) => (
        <span className="text-red-600">
          {formatCurrency(agent.retenues)}
        </span>
      ),
    },
    {
      key: 'salaireNet',
      label: 'Salaire net',
      render: (agent: any) => (
        <span className="font-bold text-green-600 text-lg">
          {formatCurrency(agent.salaireNet)}
        </span>
      ),
    },
    {
      key: 'statut',
      label: 'Statut',
      render: (agent: any) => (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
          {agent.statut}
        </span>
      ),
    },
    {
      key: 'datePaiement',
      label: 'Date de paiement',
      render: (agent: any) => (
        <span className="text-sm text-gray-600">
          {agent.datePaiement}
        </span>
      ),
    }
  ];

  const columns = [
    {
      key: 'employeeName',
      label: 'Employé',
      render: (payroll: PayrollType) => {
        const employee = getEmployeeById(payroll.employeeId);
        return employee ? (
          <div>
            <div className="font-medium">{employee.prenom} {employee.nom}</div>
            <div className="text-sm text-gray-500">{employee.service} - {employee.grade}</div>
          </div>
        ) : 'Employé inconnu';
      },
    },
    {
      key: 'mois',
      label: 'Période',
      render: (payroll: PayrollType) => `${payroll.mois}/${payroll.annee}`,
    },
    {
      key: 'joursPrestes',
      label: 'Jours prestés',
      render: (payroll: PayrollType) => `${payroll.joursPrestes}/26`,
    },
    {
      key: 'salaireBrut',
      label: 'Salaire brut',
      render: (payroll: PayrollType) => formatCurrency(payroll.salaireBrut),
    },
    {
      key: 'salaireNet',
      label: 'Salaire net',
      render: (payroll: PayrollType) => (
        <span className="font-semibold text-green-600">
          {formatCurrency(payroll.salaireNet)}
        </span>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (payroll: PayrollType) => (
        <div className="flex space-x-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => setPreviewPayroll(payroll)}
            title="Voir le bulletin de paie"
          >
            <Eye size={16} />
          </Button>
        </div>
      ),
    },
  ];

  const handleGeneratePayrollForAll = () => {
    const month = monthFilter.toString().padStart(2, '0');
    const year = yearFilter;
    let count = 0;
    employees.forEach((employee) => {
      if (employee.statut === 'Actif') {
        const existingPayroll = payrolls.find(
          p => p.employeeId === employee.id && p.mois === month && p.annee === year
        );
        if (!existingPayroll) {
          const calculation = calculateSalary(employee, 26, settings);
          const grade = settings.grades.find(g => g.nom === employee.grade);
          const payrollData = {
            employeeId: employee.id,
            mois: month,
            annee: year,
            joursPrestes: 26,
            salaireBase: grade?.salaireBase || 0,
            tauxJournalier: calculation.tauxJournalier,
            salaireBrut: calculation.salaireBrut,
            avantages: calculation.avantages,
            retenues: calculation.retenues,
            salaireNet: calculation.salaireNet,
          };
          addPayroll(payrollData);
          count++;
        }
      }
    });
    if (count > 0) {
      setAlert({ type: 'success', message: `Paies générées pour ${count} employé(s) actif(s)` });
    } else {
      setAlert({ type: 'error', message: 'Aucune paie à générer pour cette période' });
    }
    setTimeout(() => setAlert(null), 3000);
  };

  const handleDownloadPayslip = (payroll: PayrollType) => {
    const employee = getEmployeeById(payroll.employeeId);
    if (employee) {
      generatePayslipPDF(employee, payroll, settings);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Gestion de la Paie</h1>
          <p className="text-gray-600 dark:text-gray-300">Calculez et gérez les salaires de vos employés</p>
        </div>
        <div className="flex space-x-3">
          <Button 
            variant="outline" 
            onClick={() => setShowPaidAgents(!showPaidAgents)}
          >
            <Users size={20} className="mr-2" />
            {showPaidAgents ? 'Masquer' : 'Liste des agents payés'}
          </Button>
          <Button onClick={handleGeneratePayrollForAll}>
            <Calculator size={20} className="mr-2" />
            Générer une paie
          </Button>
        </div>
      </div>

      {alert && (
        <Alert
          type={alert.type}
          message={alert.message}
          onClose={() => setAlert(null)}
        />
      )}

      {/* Filtres */}
      <Card>
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="w-full sm:w-48">
            <Select
              label="Mois"
              value={monthFilter}
              onChange={(e) => setMonthFilter(parseInt(e.target.value))}
              options={[
                { value: '1', label: 'Janvier' },
                { value: '2', label: 'Février' },
                { value: '3', label: 'Mars' },
                { value: '4', label: 'Avril' },
                { value: '5', label: 'Mai' },
                { value: '6', label: 'Juin' },
                { value: '7', label: 'Juillet' },
                { value: '8', label: 'Août' },
                { value: '9', label: 'Septembre' },
                { value: '10', label: 'Octobre' },
                { value: '11', label: 'Novembre' },
                { value: '12', label: 'Décembre' },
              ]}
            />
          </div>
          <div className="w-full sm:w-32">
            <Input
              label="Année"
              type="number"
              value={yearFilter}
              onChange={(e) => setYearFilter(parseInt(e.target.value))}
              min="2020"
              max="2030"
            />
          </div>
        </div>
      </Card>

      {/* Section des agents payés */}
      {showPaidAgents && (
        <>
          {/* Statistiques des agents payés */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Card>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{paidAgentsData.length}</div>
                <div className="text-sm text-gray-600">Agents payés</div>
              </div>
            </Card>
            <Card>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {formatCurrency(paidAgentsData.reduce((sum, agent) => sum + agent.salaireBrut, 0))}
                </div>
                <div className="text-sm text-gray-600">Total salaires bruts</div>
              </div>
            </Card>
            <Card>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">
                  {formatCurrency(paidAgentsData.reduce((sum, agent) => sum + agent.avantages, 0))}
                </div>
                <div className="text-sm text-gray-600">Total avantages</div>
              </div>
            </Card>
            <Card>
              <div className="text-center">
                <div className="text-2xl font-bold text-orange-600">
                  {formatCurrency(paidAgentsData.reduce((sum, agent) => sum + agent.salaireNet, 0))}
                </div>
                <div className="text-sm text-gray-600">Total à payer</div>
              </div>
            </Card>
          </div>

          {/* Liste des agents payés */}
          <Card>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold flex items-center">
                <DollarSign size={20} className="mr-2 text-green-600" />
                Liste des agents payés - Décembre 2024
              </h3>
              <div className="text-sm text-gray-500">
                Dernière mise à jour: {new Date().toLocaleDateString('fr-FR')}
              </div>
            </div>
            <DataTable
              data={paidAgentsData}
              columns={paidAgentsColumns}
            />
          </Card>
        </>
      )}

      {/* Statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{filteredPayrolls.length}</div>
            <div className="text-sm text-gray-600">Paies générées</div>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">
              {formatCurrency(filteredPayrolls.reduce((sum, p) => sum + p.salaireNet, 0))}
            </div>
            <div className="text-sm text-gray-600">Total à payer</div>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <div className="text-2xl font-bold text-red-600">
              {formatCurrency(filteredPayrolls.reduce((sum, p) => sum + p.retenues.cpr + p.retenues.cnss + p.retenues.syndicat, 0))}
            </div>
            <div className="text-sm text-gray-600">Total retenues</div>
          </div>
        </Card>
      </div>

      {/* Liste des paies */}
      <Card>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">Bulletins de paie générés</h3>
          <Button
            variant="outline"
            onClick={() => {
              filteredPayrolls.forEach(payroll => {
                handleDownloadPayslip(payroll);
              });
            }}
            disabled={filteredPayrolls.length === 0}
          >
            <Download size={16} className="mr-2" />
            Télécharger tous les bulletins
          </Button>
        </div>
        <DataTable
          data={filteredPayrolls}
          columns={columns}
        />
      </Card>

      {/* Modal d'aperçu du bulletin de paie */}
      <PayslipPreviewModal
        payroll={previewPayroll}
        onClose={() => setPreviewPayroll(null)}
        getEmployeeById={getEmployeeById}
        settings={settings}
        onDownload={handleDownloadPayslip}
      />
    </div>
  );
};

interface PayslipPreviewModalProps {
  payroll: PayrollType | null;
  onClose: () => void;
  getEmployeeById: (id: string) => Employee | undefined;
  settings: any;
  onDownload: (payroll: PayrollType) => void;
}

const PayslipPreviewModal: React.FC<PayslipPreviewModalProps> = ({ payroll, onClose, getEmployeeById, settings, onDownload }) => {
  if (!payroll) return null;
  const employee = getEmployeeById(payroll.employeeId);
  if (!employee) return null;
  return (
    <Modal isOpen={!!payroll} onClose={onClose} title="Aperçu du bulletin de paie" size="lg">
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <div className="font-semibold text-gray-700">Nom :</div>
            <div>{employee.prenom} {employee.nom}</div>
            <div className="font-semibold text-gray-700 mt-2">Grade :</div>
            <div>{employee.grade}</div>
            <div className="font-semibold text-gray-700 mt-2">Service :</div>
            <div>{employee.service}</div>
            <div className="font-semibold text-gray-700 mt-2">Période :</div>
            <div>{payroll.mois}/{payroll.annee}</div>
            <div className="font-semibold text-gray-700 mt-2">Jours prestés :</div>
            <div>{payroll.joursPrestes}/26</div>
          </div>
          <div>
            <div className="font-semibold text-gray-700">Salaire brut :</div>
            <div>{formatCurrency(payroll.salaireBrut)}</div>
            <div className="font-semibold text-gray-700 mt-2">Salaire net :</div>
            <div className="text-green-600 font-bold">{formatCurrency(payroll.salaireNet)}</div>
            <div className="font-semibold text-gray-700 mt-2">Avantages :</div>
            <ul className="list-disc ml-5 text-sm">
              <li>Transport : {formatCurrency(payroll.avantages.transport)}</li>
              <li>Logement : {formatCurrency(payroll.avantages.logement)}</li>
              <li>Ancienneté : {formatCurrency(payroll.avantages.anciennete)}</li>
            </ul>
            <div className="font-semibold text-gray-700 mt-2">Retenues :</div>
            <ul className="list-disc ml-5 text-sm">
              <li>CPR : {formatCurrency(payroll.retenues.cpr)}</li>
              <li>CNSS : {formatCurrency(payroll.retenues.cnss)}</li>
              <li>Syndicat : {formatCurrency(payroll.retenues.syndicat)}</li>
            </ul>
          </div>
        </div>
        <div className="flex justify-end mt-6">
          <Button onClick={() => onDownload(payroll)}>
            <FileText size={18} className="mr-2" />
            Télécharger le PDF
          </Button>
        </div>
      </div>
    </Modal>
  );
};