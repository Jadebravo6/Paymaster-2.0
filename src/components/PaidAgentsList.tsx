import React from 'react';
import { useApp } from '../context/AppContext';
import { Modal } from './ui/Modal';
import { Card } from './ui/Card';
import { Button } from './ui/Button';
import { Users, DollarSign, Calendar, Building, Award, FileText, Clock } from 'lucide-react';
import { generatePaidAgentsPDF } from '../utils/pdfGenerator';
import { generatePresenceReportPDF } from '../utils/presenceReport';
import { testSimplePDF } from '../utils/testPdf';

interface PaidAgentsListProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PaidAgentsList: React.FC<PaidAgentsListProps> = ({ isOpen, onClose }) => {
  const { payrolls, employees } = useApp();

  // Fonction pour générer le PDF
  const handleGeneratePDF = () => {
    try {
      console.log('Début de la génération PDF...');
      console.log('Payrolls disponibles:', payrolls);
      console.log('Employés disponibles:', employees);
      
      if (!payrolls || payrolls.length === 0) {
        alert('Aucune donnée de paie disponible pour générer le PDF');
        return;
      }
      
      if (!employees || employees.length === 0) {
        alert('Aucun employé disponible pour générer le PDF');
        return;
      }
      
      generatePaidAgentsPDF(payrolls, employees);
      console.log('PDF généré avec succès');
    } catch (error) {
      console.error('Erreur lors de la génération du PDF:', error);
      alert(`Erreur lors de la génération du PDF: ${error.message}`);
    }
  };

  // Fonction pour tester la génération PDF simple (New function)
  const handleTestPDF = () => {
    try {
      console.log('Test de génération PDF simple...');
      const success = testSimplePDF();
      if (success) {
        alert('Test PDF réussi ! La génération PDF de base fonctionne.');
      } else {
        alert('Test PDF échoué. Vérifiez la console pour plus de détails.');
      }
    } catch (error: any) { // Added type assertion for error
      console.error('Erreur lors du test PDF:', error);
      alert(`Erreur lors du test PDF: ${error.message}`);
    }
  };

  // Fonction pour générer le rapport de présence
  const handleGeneratePresenceReport = () => {
    try {
      console.log('Génération du rapport de présence...');
      
      if (!employees || employees.length === 0) {
        alert('Aucun employé disponible pour générer le rapport de présence');
        return;
      }
      
      // Obtenir le mois et l'année actuels
      const currentDate = new Date();
      const currentMonth = (currentDate.getMonth() + 1).toString().padStart(2, '0');
      const currentYear = currentDate.getFullYear();
      
      generatePresenceReportPDF(employees, currentMonth, currentYear);
      console.log('Rapport de présence généré avec succès');
      alert('Rapport de présence généré avec succès !');
    } catch (error: any) {
      console.error('Erreur lors de la génération du rapport de présence:', error);
      alert(`Erreur lors de la génération du rapport de présence: ${error.message}`);
    }
  };

  // Fonction pour formater le montant en francs congolais
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'CDF',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  // Fonction pour obtenir le nom complet de l'employé
  const getEmployeeName = (employeeId: string) => {
    const employee = employees.find(emp => emp.id === employeeId);
    if (employee) {
      return `${employee.prenom} ${employee.nom} ${employee.postnom}`;
    }
    return 'Employé inconnu';
  };

  // Fonction pour obtenir les informations de l'employé
  const getEmployeeInfo = (employeeId: string) => {
    return employees.find(emp => emp.id === employeeId);
  };

  // Fonction pour formater la date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Fonction pour obtenir le nom du mois
  const getMonthName = (month: string) => {
    const months = [
      'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
      'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
    ];
    return months[parseInt(month) - 1] || month;
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Liste des Agents Payés"
      size="xl"
    >
      <div className="space-y-6">
        {/* En-tête avec statistiques */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="p-4 text-center bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
            <Users className="w-8 h-8 text-blue-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-blue-900">{payrolls.length}</div>
            <div className="text-sm text-blue-700">Agents Payés</div>
          </Card>
          
          <Card className="p-4 text-center bg-gradient-to-br from-green-50 to-green-100 border-green-200">
            <DollarSign className="w-8 h-8 text-green-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-green-900">
              {formatCurrency(payrolls.reduce((sum, p) => sum + p.salaireNet, 0))}
            </div>
            <div className="text-sm text-green-700">Total Payé</div>
          </Card>
          
          <Card className="p-4 text-center bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
            <Calendar className="w-8 h-8 text-purple-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-purple-900">
              {getMonthName(payrolls[0]?.mois || '01')} {payrolls[0]?.annee || 2025}
            </div>
            <div className="text-sm text-purple-700">Période de Paie</div>
          </Card>
          
          <Card className="p-4 text-center bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200">
            <Building className="w-8 h-8 text-orange-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-orange-900">
              {new Set(payrolls.map(p => getEmployeeInfo(p.employeeId)?.service).filter(Boolean)).size}
            </div>
            <div className="text-sm text-orange-700">Services Représentés</div>
          </Card>
        </div>

        {/* Liste des agents payés */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <Award className="w-5 h-5 text-blue-600" />
            Détails des Paiements
          </h3>
          
          {payrolls.map((payroll) => {
            const employee = getEmployeeInfo(payroll.employeeId);
            if (!employee) return null;

            return (
              <Card key={payroll.id} className="p-6 hover:shadow-lg transition-shadow">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Informations de l'employé */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white font-bold text-lg">
                        {employee.prenom.charAt(0)}{employee.nom.charAt(0)}
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-900 text-lg">
                          {employee.prenom} {employee.nom} {employee.postnom}
                        </h4>
                        <p className="text-gray-600">{employee.grade} • {employee.service}</p>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-500">Statut:</span>
                        <span className={`ml-2 px-2 py-1 rounded-full text-xs font-medium ${
                          employee.statut === 'Actif' 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {employee.statut}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-500">Jours prestés:</span>
                        <span className="ml-2 font-medium">{payroll.joursPrestes}/26</span>
                      </div>
                    </div>
                  </div>

                  {/* Détails du salaire */}
                  <div className="space-y-3">
                    <div className="bg-gray-50 rounded-lg p-4">
                      <h5 className="font-semibold text-gray-900 mb-3">Détails du Salaire</h5>
                      <div className="grid grid-cols-2 gap-3 text-sm">
                        <div>
                          <span className="text-gray-500">Salaire de base:</span>
                          <div className="font-medium">{formatCurrency(payroll.salaireBase)}</div>
                        </div>
                        <div>
                          <span className="text-gray-500">Salaire brut:</span>
                          <div className="font-medium">{formatCurrency(payroll.salaireBrut)}</div>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <span className="text-gray-500">Avantages:</span>
                        <div className="font-medium text-green-600">
                          +{formatCurrency(
                            payroll.avantages.transport + 
                            payroll.avantages.logement + 
                            payroll.avantages.anciennete
                          )}
                        </div>
                      </div>
                      <div>
                        <span className="text-gray-500">Retenues:</span>
                        <div className="font-medium text-red-600">
                          -{formatCurrency(
                            payroll.retenues.cpr + 
                            payroll.retenues.cnss + 
                            payroll.retenues.syndicat
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="border-t pt-3">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-500 font-medium">Salaire Net:</span>
                        <span className="text-xl font-bold text-green-600">
                          {formatCurrency(payroll.salaireNet)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Date de génération */}
                <div className="mt-4 pt-4 border-t border-gray-200 text-xs text-gray-500 text-center">
                  Généré le {formatDate(payroll.dateGeneration)}
                </div>
              </Card>
            );
          })}
        </div>

        {/* Boutons d'action */}
        <div className="flex justify-center gap-4 pt-4">
          <Button
            onClick={handleTestPDF}
            className="px-6 py-3 bg-gradient-to-r from-yellow-600 to-orange-600 text-white font-semibold rounded-xl hover:from-yellow-700 hover:to-orange-700 transition-all duration-200 flex items-center gap-2"
          >
            <FileText size={18} />
            Test PDF Simple
          </Button>
          
          <Button
            onClick={handleGeneratePDF}
            className="px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white font-semibold rounded-xl hover:from-green-700 hover:to-emerald-700 transition-all duration-200 flex items-center gap-2"
          >
            <FileText size={18} />
            Générer PDF Complet
          </Button>
          
          <Button
            onClick={handleGeneratePresenceReport}
            className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold rounded-xl hover:from-purple-700 hover:to-pink-700 transition-all duration-200 flex items-center gap-2"
          >
            <Clock size={18} />
            Rapport Présence
          </Button>
          
          <Button
            onClick={onClose}
            className="px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-200"
          >
            Fermer
          </Button>
        </div>
      </div>
    </Modal>
  );
};
