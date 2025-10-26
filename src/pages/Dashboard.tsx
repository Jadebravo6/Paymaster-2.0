import React from 'react';
import { useApp } from '../context/AppContext';
import { Card } from '../components/ui/Card';
import { 
  Users, 
  UserCheck, 
  UserX, 
  DollarSign, 
  TrendingUp, 
  Calendar,
  Building2,
  FileText,
  Clock,
  Award
} from 'lucide-react';
import { formatCurrency } from '../utils/salary';

export const Dashboard: React.FC = () => {
  const { employees, payrolls, settings } = useApp();

  // Calculs des statistiques
  const totalEmployees = employees.length;
  const activeEmployees = employees.filter(emp => emp.statut === 'Actif').length;
  const onLeaveEmployees = employees.filter(emp => emp.statut === 'En congé').length;
  const deceasedEmployees = employees.filter(emp => emp.statut === 'Décédé').length;

  // Calculs de paie du mois courant
  const currentMonth = new Date().getMonth() + 1;
  const currentYear = new Date().getFullYear();
  const currentMonthPayrolls = payrolls.filter(
    p => p.mois === currentMonth.toString().padStart(2, '0') && p.annee === currentYear
  );

  const totalPayroll = currentMonthPayrolls.reduce((sum, p) => sum + p.salaireNet, 0);
  const totalDeductions = currentMonthPayrolls.reduce(
    (sum, p) => sum + p.retenues.cpr + p.retenues.cnss + p.retenues.syndicat, 0
  );

  // Répartition par service
  const serviceDistribution = employees.reduce((acc, emp) => {
    acc[emp.service] = (acc[emp.service] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const stats = [
    {
      title: 'Total Employés',
      value: totalEmployees,
      icon: Users,
      color: 'from-blue-500 to-blue-600',
      textColor: 'text-blue-600',
      bgColor: 'bg-blue-50',
      description: 'Tous les employés'
    },
    {
      title: 'Employés Actifs',
      value: activeEmployees,
      icon: UserCheck,
      color: 'from-green-500 to-green-600',
      textColor: 'text-green-600',
      bgColor: 'bg-green-50',
      description: 'En service actuellement'
    },
    {
      title: 'En Congé',
      value: onLeaveEmployees,
      icon: Calendar,
      color: 'from-yellow-500 to-yellow-600',
      textColor: 'text-yellow-600',
      bgColor: 'bg-yellow-50',
      description: 'En congé ou absents'
    },
    {
      title: 'Décédés',
      value: deceasedEmployees,
      icon: UserX,
      color: 'from-red-500 to-red-600',
      textColor: 'text-red-600',
      bgColor: 'bg-red-50',
      description: 'Employés décédés'
    },
  ];

  const financialStats = [
    {
      title: 'Paie Totale (ce mois)',
      value: formatCurrency(totalPayroll),
      icon: DollarSign,
      color: 'from-indigo-500 to-indigo-600',
      textColor: 'text-indigo-600',
      bgColor: 'bg-indigo-50',
      description: 'Total des salaires nets'
    },
    {
      title: 'Total Retenues',
      value: formatCurrency(totalDeductions),
      icon: TrendingUp,
      color: 'from-purple-500 to-purple-600',
      textColor: 'text-purple-600',
      bgColor: 'bg-purple-50',
      description: 'Déductions sociales'
    },
  ];

  // Répartition par grade
  const gradeDistribution = settings.grades.map(grade => ({
    grade: grade.nom,
    count: employees.filter(emp => emp.grade === grade.nom).length,
    salary: grade.salaireBase,
  }));

  return (
    <div className="space-y-8">
      {/* En-tête avec bienvenue */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-xl p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">Bienvenue sur Pay Master</h1>
            <p className="text-blue-100">Gérez efficacement vos ressources humaines et votre paie</p>
          </div>
          <div className="hidden md:block">
            <Building2 className="w-16 h-16 text-blue-200" />
          </div>
        </div>
      </div>

      {/* Statistiques des employés */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title} className="relative overflow-hidden group hover:shadow-lg transition-all duration-300">
              <div className="absolute inset-0 bg-gradient-to-r opacity-0 group-hover:opacity-5 transition-opacity duration-300 ${stat.color}"></div>
              <div className="relative flex items-center">
                <div className={`p-4 rounded-xl ${stat.bgColor} group-hover:scale-110 transition-transform duration-300`}>
                  <Icon className={`h-8 w-8 ${stat.textColor}`} />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
                  <p className="text-xs text-gray-500 mt-1">{stat.description}</p>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Statistiques financières */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {financialStats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title} className="relative overflow-hidden group hover:shadow-lg transition-all duration-300">
              <div className="absolute inset-0 bg-gradient-to-r opacity-0 group-hover:opacity-5 transition-opacity duration-300 ${stat.color}"></div>
              <div className="relative flex items-center">
                <div className={`p-4 rounded-xl ${stat.bgColor} group-hover:scale-110 transition-transform duration-300`}>
                  <Icon className={`h-8 w-8 ${stat.textColor}`} />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                  <p className="text-xs text-gray-500 mt-1">{stat.description}</p>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Graphiques et répartitions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Répartition par grade */}
        <Card title="Répartition par Grade" className="lg:col-span-2">
          <div className="space-y-4">
            {gradeDistribution.map((item) => (
              <div key={item.grade} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <Award className="w-5 h-5 text-blue-600" />
                  <div>
                    <span className="text-sm font-medium text-gray-700">{item.grade}</span>
                    <p className="text-xs text-gray-500">{formatCurrency(item.salary)}/mois</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <span className="text-sm font-semibold text-gray-900">{item.count} employé(s)</span>
                  <div className="w-24 bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-gradient-to-r from-blue-500 to-indigo-600 h-2 rounded-full transition-all duration-300"
                      style={{
                        width: `${totalEmployees > 0 ? (item.count / totalEmployees) * 100 : 0}%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Répartition par service */}
        <Card title="Répartition par Service">
          <div className="space-y-3">
            {Object.entries(serviceDistribution).map(([service, count]) => (
              <div key={service} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-2">
                  <Building2 className="w-4 h-4 text-green-600" />
                  <span className="text-sm font-medium text-gray-700">{service}</span>
                </div>
                <span className="text-sm font-semibold text-gray-900">{count}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Activité récente */}
      <Card title="Activité Récente" className="bg-gradient-to-r from-gray-50 to-blue-50">
        <div className="space-y-4">
          {currentMonthPayrolls.slice(-5).map((payroll) => {
            const employee = employees.find(emp => emp.id === payroll.employeeId);
            return (
              <div key={payroll.id} className="flex items-center justify-between py-3 px-4 bg-white rounded-lg border border-gray-100 hover:shadow-sm transition-shadow duration-200">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full flex items-center justify-center">
                    <FileText className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {employee ? `${employee.prenom} ${employee.nom}` : 'Employé inconnu'}
                    </p>
                    <div className="flex items-center space-x-2 text-xs text-gray-500">
                      <Clock className="w-3 h-3" />
                      <span>Généré le {new Date(payroll.dateGeneration).toLocaleDateString('fr-FR')}</span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-sm font-bold text-green-600">
                    {formatCurrency(payroll.salaireNet)}
                  </span>
                  <p className="text-xs text-gray-500">{employee?.service}</p>
                </div>
              </div>
            );
          })}
          {currentMonthPayrolls.length === 0 && (
            <div className="text-center py-8">
              <FileText className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-sm text-gray-500">Aucune paie générée ce mois-ci</p>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};