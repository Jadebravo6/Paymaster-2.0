import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { DataTable } from '../components/ui/DataTable';
import { Modal } from '../components/ui/Modal';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Alert } from '../components/ui/Alert';
import { Plus, Search } from 'lucide-react';
import { Employee } from '../types';

export const Employees: React.FC = () => {
  const { employees, addEmployee, updateEmployee, deleteEmployee, settings } = useApp();
  const [showModal, setShowModal] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [alert, setAlert] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Filtrer les employés
  const filteredEmployees = employees.filter(emp => {
    const matchesSearch = 
      emp.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.prenom.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.postnom.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || emp.statut === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const columns = [
    {
      key: 'nom',
      label: 'Nom',
      render: (emp: Employee) => `${emp.nom} ${emp.postnom} ${emp.prenom}`,
    },
    { key: 'sexe', label: 'Sexe' },
    { key: 'grade', label: 'Grade' },
    { key: 'service', label: 'Service' },
    {
      key: 'dateEngagement',
      label: 'Date engagement',
      render: (emp: Employee) => new Date(emp.dateEngagement).toLocaleDateString('fr-FR'),
    },
    {
      key: 'nombreEnfants',
      label: 'Enfants',
      render: (emp: Employee) => (
        <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
          {emp.nombreEnfants} enfant(s)
        </span>
      ),
    },
    {
      key: 'statut',
      label: 'Statut',
      render: (emp: Employee) => (
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
          emp.statut === 'Actif' ? 'bg-green-100 text-green-800' :
          emp.statut === 'En congé' ? 'bg-yellow-100 text-yellow-800' :
          'bg-red-100 text-red-800'
        }`}>
          {emp.statut}
        </span>
      ),
    },
  ];

  const handleOpenModal = (employee?: Employee) => {
    setEditingEmployee(employee || null);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingEmployee(null);
  };

  const handleDelete = (employee: Employee) => {
    if (window.confirm(`Êtes-vous sûr de vouloir supprimer ${employee.prenom} ${employee.nom} ?`)) {
      deleteEmployee(employee.id);
      setAlert({ type: 'success', message: 'Employé supprimé avec succès' });
      setTimeout(() => setAlert(null), 3000);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Gestion des Employés</h1>
          <p className="text-gray-600">Gérez les informations de vos employés</p>
        </div>
        <Button onClick={() => handleOpenModal()}>
          <Plus size={20} className="mr-2" />
          Nouvel Employé
        </Button>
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
          <div className="flex-1">
            <Input
              placeholder="Rechercher un employé..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              icon={<Search size={20} />}
            />
          </div>
          <div className="w-full sm:w-48">
            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              options={[
                { value: 'all', label: 'Tous les statuts' },
                { value: 'Actif', label: 'Actif' },
                { value: 'En congé', label: 'En congé' },
                { value: 'Décédé', label: 'Décédé' },
              ]}
            />
          </div>
        </div>
      </Card>

      {/* Liste des employés */}
      <Card>
        <DataTable
          data={filteredEmployees}
          columns={columns}
          onEdit={handleOpenModal}
          onDelete={handleDelete}
        />
      </Card>

      {/* Modal d'ajout/édition */}
      <EmployeeModal
        isOpen={showModal}
        onClose={handleCloseModal}
        employee={editingEmployee}
        onSave={(employeeData) => {
          if (editingEmployee) {
            updateEmployee(editingEmployee.id, employeeData);
            setAlert({ type: 'success', message: 'Employé modifié avec succès' });
          } else {
            addEmployee(employeeData);
            setAlert({ type: 'success', message: 'Employé ajouté avec succès' });
          }
          handleCloseModal();
          setTimeout(() => setAlert(null), 3000);
        }}
        grades={settings.grades}
        services={settings.services}
      />
    </div>
  );
};

interface EmployeeModalProps {
  isOpen: boolean;
  onClose: () => void;
  employee: Employee | null;
  onSave: (employee: Omit<Employee, 'id' | 'createdAt' | 'updatedAt'>) => void;
  grades: Array<{ id: string; nom: string; salaireBase: number }>;
  services: Array<{ id: string; nom: string; description?: string }>;
}

const EmployeeModal: React.FC<EmployeeModalProps> = ({
  isOpen,
  onClose,
  employee,
  onSave,
  grades,
  services,
}) => {
  const [formData, setFormData] = useState({
    nom: '',
    postnom: '',
    prenom: '',
    sexe: 'M' as 'M' | 'F',
    dateNaissance: '',
    dateEngagement: '',
    etatCivil: 'Célibataire' as Employee['etatCivil'],
    grade: '',
    service: '',
    nombreTrajets: 0,
    nombreEnfants: 0,
    conjoint: {
      nom: '',
      postnom: '',
      prenom: '',
    },
    enfants: [] as Array<{ nom: string; postnom: string; prenom: string; age: number }>,
    statut: 'Actif' as Employee['statut'],
  });

  React.useEffect(() => {
    if (employee) {
      setFormData({
        nom: employee.nom,
        postnom: employee.postnom,
        prenom: employee.prenom,
        sexe: employee.sexe,
        dateNaissance: employee.dateNaissance,
        dateEngagement: employee.dateEngagement,
        etatCivil: employee.etatCivil,
        grade: employee.grade,
        service: employee.service,
        nombreTrajets: employee.nombreTrajets,
        nombreEnfants: employee.nombreEnfants,
        conjoint: employee.conjoint || { nom: '', postnom: '', prenom: '' },
        enfants: employee.enfants,
        statut: employee.statut,
      });
    } else {
      setFormData({
        nom: '',
        postnom: '',
        prenom: '',
        sexe: 'M',
        dateNaissance: '',
        dateEngagement: '',
        etatCivil: 'Célibataire',
        grade: grades[0]?.nom || '',
        service: services[0]?.nom || '',
        nombreTrajets: 0,
        nombreEnfants: 0,
        conjoint: { nom: '', postnom: '', prenom: '' },
        enfants: [],
        statut: 'Actif',
      });
    }
  }, [employee, grades, services]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={employee ? 'Modifier l\'employé' : 'Nouvel employé'}
      size="xl"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Input
            label="Nom *"
            value={formData.nom}
            onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
            required
          />
          <Input
            label="Postnom *"
            value={formData.postnom}
            onChange={(e) => setFormData({ ...formData, postnom: e.target.value })}
            required
          />
          <Input
            label="Prénom *"
            value={formData.prenom}
            onChange={(e) => setFormData({ ...formData, prenom: e.target.value })}
            required
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Select
            label="Sexe *"
            value={formData.sexe}
            onChange={(e) => setFormData({ ...formData, sexe: e.target.value as 'M' | 'F' })}
            options={[
              { value: 'M', label: 'Masculin' },
              { value: 'F', label: 'Féminin' },
            ]}
          />
          <Select
            label="État civil *"
            value={formData.etatCivil}
            onChange={(e) => setFormData({ ...formData, etatCivil: e.target.value as Employee['etatCivil'] })}
            options={[
              { value: 'Célibataire', label: 'Célibataire' },
              { value: 'Marié(e)', label: 'Marié(e)' },
              { value: 'Divorcé(e)', label: 'Divorcé(e)' },
              { value: 'Veuf(ve)', label: 'Veuf(ve)' },
            ]}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Date de naissance *"
            type="date"
            value={formData.dateNaissance}
            onChange={(e) => setFormData({ ...formData, dateNaissance: e.target.value })}
            required
          />
          <Input
            label="Date d'engagement *"
            type="date"
            value={formData.dateEngagement}
            onChange={(e) => setFormData({ ...formData, dateEngagement: e.target.value })}
            required
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Select
            label="Grade *"
            value={formData.grade}
            onChange={(e) => setFormData({ ...formData, grade: e.target.value })}
            options={grades.map(grade => ({ value: grade.nom, label: grade.nom }))}
          />
          <Select
            label="Service *"
            value={formData.service}
            onChange={(e) => setFormData({ ...formData, service: e.target.value })}
            options={services.map(service => ({ value: service.nom, label: service.nom }))}
          />
          <Select
            label="Statut *"
            value={formData.statut}
            onChange={(e) => setFormData({ ...formData, statut: e.target.value as Employee['statut'] })}
            options={[
              { value: 'Actif', label: 'Actif' },
              { value: 'En congé', label: 'En congé' },
              { value: 'Décédé', label: 'Décédé' },
            ]}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Nombre de trajets/jour"
            type="number"
            min="0"
            value={formData.nombreTrajets}
            onChange={(e) => setFormData({ ...formData, nombreTrajets: parseInt(e.target.value) || 0 })}
          />
          <Input
            label="Nombre d'enfants à charge"
            type="number"
            min="0"
            value={formData.nombreEnfants}
            onChange={(e) => setFormData({ ...formData, nombreEnfants: parseInt(e.target.value) || 0 })}
          />
        </div>

        {/* Section Conjoint */}
        {formData.etatCivil === 'Marié(e)' && (
          <div className="border-t pt-4">
            <h3 className="text-lg font-semibold mb-4">Informations du conjoint</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Input
                label="Nom du conjoint"
                value={formData.conjoint.nom}
                onChange={(e) => setFormData({
                  ...formData,
                  conjoint: { ...formData.conjoint, nom: e.target.value }
                })}
              />
              <Input
                label="Postnom du conjoint"
                value={formData.conjoint.postnom}
                onChange={(e) => setFormData({
                  ...formData,
                  conjoint: { ...formData.conjoint, postnom: e.target.value }
                })}
              />
              <Input
                label="Prénom du conjoint"
                value={formData.conjoint.prenom}
                onChange={(e) => setFormData({
                  ...formData,
                  conjoint: { ...formData.conjoint, prenom: e.target.value }
                })}
              />
            </div>
          </div>
        )}

        {/* Section Enfants */}
        {formData.nombreEnfants > 0 && (
          <div className="border-t pt-4">
            <h3 className="text-lg font-semibold mb-4">Informations des enfants</h3>
            <div className="space-y-4">
              {Array.from({ length: formData.nombreEnfants }, (_, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-4">
                  <h4 className="font-medium mb-3">Enfant {index + 1}</h4>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <Input
                      label="Nom"
                      value={formData.enfants[index]?.nom || ''}
                      onChange={(e) => {
                        const newEnfants = [...formData.enfants];
                        if (!newEnfants[index]) newEnfants[index] = { nom: '', postnom: '', prenom: '', age: 0 };
                        newEnfants[index].nom = e.target.value;
                        setFormData({ ...formData, enfants: newEnfants });
                      }}
                    />
                    <Input
                      label="Postnom"
                      value={formData.enfants[index]?.postnom || ''}
                      onChange={(e) => {
                        const newEnfants = [...formData.enfants];
                        if (!newEnfants[index]) newEnfants[index] = { nom: '', postnom: '', prenom: '', age: 0 };
                        newEnfants[index].postnom = e.target.value;
                        setFormData({ ...formData, enfants: newEnfants });
                      }}
                    />
                    <Input
                      label="Prénom"
                      value={formData.enfants[index]?.prenom || ''}
                      onChange={(e) => {
                        const newEnfants = [...formData.enfants];
                        if (!newEnfants[index]) newEnfants[index] = { nom: '', postnom: '', prenom: '', age: 0 };
                        newEnfants[index].prenom = e.target.value;
                        setFormData({ ...formData, enfants: newEnfants });
                      }}
                    />
                    <Input
                      label="Âge"
                      type="number"
                      min="0"
                      max="18"
                      value={formData.enfants[index]?.age || ''}
                      onChange={(e) => {
                        const newEnfants = [...formData.enfants];
                        if (!newEnfants[index]) newEnfants[index] = { nom: '', postnom: '', prenom: '', age: 0 };
                        newEnfants[index].age = parseInt(e.target.value) || 0;
                        setFormData({ ...formData, enfants: newEnfants });
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex justify-end space-x-4">
          <Button type="button" variant="outline" onClick={onClose}>
            Annuler
          </Button>
          <Button type="submit">
            {employee ? 'Modifier' : 'Ajouter'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};