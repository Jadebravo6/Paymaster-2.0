import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Alert } from '../components/ui/Alert';
import { Save, Plus, Trash2 } from 'lucide-react';
import { Grade, Service } from '../types';

export const Settings: React.FC = () => {
  const { settings, updateSettings } = useApp();
  const [alert, setAlert] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  
  const [taux, setTaux] = useState(settings.taux);
  const [montantsFixes, setMontantsFixes] = useState(settings.montantsFixes);
  const [grades, setGrades] = useState(settings.grades);
  const [services, setServices] = useState(settings.services);
  const [entreprise, setEntreprise] = useState(settings.entreprise);

  const handleSave = () => {
    updateSettings({
      taux,
      montantsFixes,
      grades,
      services,
      entreprise,
    });
    setAlert({ type: 'success', message: 'Paramètres sauvegardés avec succès' });
    setTimeout(() => setAlert(null), 3000);
  };

  const handleAddGrade = () => {
    const newGrade: Grade = {
      id: Date.now().toString(),
      nom: '',
      salaireBase: 0,
    };
    setGrades([...grades, newGrade]);
  };

  const handleUpdateGrade = (id: string, field: keyof Grade, value: string | number) => {
    setGrades(grades.map(grade => 
      grade.id === id ? { ...grade, [field]: value } : grade
    ));
  };

  const handleDeleteGrade = (id: string) => {
    if (grades.length <= 1) {
      setAlert({ type: 'error', message: 'Vous devez avoir au moins un grade' });
      setTimeout(() => setAlert(null), 3000);
      return;
    }
    setGrades(grades.filter(grade => grade.id !== id));
  };

  const handleAddService = () => {
    const newService: Service = {
      id: Date.now().toString(),
      nom: '',
      description: '',
    };
    setServices([...services, newService]);
  };

  const handleUpdateService = (id: string, field: keyof Service, value: string) => {
    setServices(services.map(service => 
      service.id === id ? { ...service, [field]: value } : service
    ));
  };

  const handleDeleteService = (id: string) => {
    if (services.length <= 1) {
      setAlert({ type: 'error', message: 'Vous devez avoir au moins un service' });
      setTimeout(() => setAlert(null), 3000);
      return;
    }
    setServices(services.filter(service => service.id !== id));
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Paramètres</h1>
        <p className="text-gray-600">Configurez les paramètres de votre système RH et Paie</p>
      </div>

      {alert && (
        <Alert
          type={alert.type}
          message={alert.message}
          onClose={() => setAlert(null)}
        />
      )}

      {/* Informations entreprise */}
      <Card title="Informations Entreprise">
        <div className="space-y-4">
          <Input
            label="Nom de l'entreprise"
            value={entreprise.nom}
            onChange={(e) => setEntreprise({ ...entreprise, nom: e.target.value })}
          />
          <Input
            label="Adresse"
            value={entreprise.adresse}
            onChange={(e) => setEntreprise({ ...entreprise, adresse: e.target.value })}
          />
          <Input
            label="Téléphone"
            value={entreprise.telephone}
            onChange={(e) => setEntreprise({ ...entreprise, telephone: e.target.value })}
          />
        </div>
      </Card>

      {/* Taux de retenues */}
      <Card title="Taux de Retenues (%)">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Input
            label="CPR (%)"
            type="number"
            step="0.1"
            value={taux.cpr}
            onChange={(e) => setTaux({ ...taux, cpr: parseFloat(e.target.value) || 0 })}
          />
          <Input
            label="CNSS (%)"
            type="number"
            step="0.1"
            value={taux.cnss}
            onChange={(e) => setTaux({ ...taux, cnss: parseFloat(e.target.value) || 0 })}
          />
          <Input
            label="Syndicat (%)"
            type="number"
            step="0.1"
            value={taux.syndicat}
            onChange={(e) => setTaux({ ...taux, syndicat: parseFloat(e.target.value) || 0 })}
          />
        </div>
      </Card>

      {/* Montants fixes */}
      <Card title="Montants Fixes (FC)">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Input
            label="Logement (FC)"
            type="number"
            value={montantsFixes.logement}
            onChange={(e) => setMontantsFixes({ ...montantsFixes, logement: parseInt(e.target.value) || 0 })}
          />
          <Input
            label="Ancienneté par année (FC)"
            type="number"
            value={montantsFixes.anciennete}
            onChange={(e) => setMontantsFixes({ ...montantsFixes, anciennete: parseInt(e.target.value) || 0 })}
          />
          <Input
            label="Transport par trajet (FC)"
            type="number"
            value={montantsFixes.transport}
            onChange={(e) => setMontantsFixes({ ...montantsFixes, transport: parseInt(e.target.value) || 0 })}
          />
        </div>
      </Card>

      {/* Grades et salaires */}
      <Card title="Grades et Salaires de Base">
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <p className="text-sm text-gray-600">Configurez les différents grades et leurs salaires de base</p>
            <Button variant="outline" onClick={handleAddGrade}>
              <Plus size={16} className="mr-2" />
              Ajouter un grade
            </Button>
          </div>

          <div className="space-y-3">
            {grades.map((grade) => (
              <div key={grade.id} className="flex items-center gap-4 p-4 border border-gray-200 rounded-lg">
                <div className="flex-1">
                  <Input
                    placeholder="Nom du grade"
                    value={grade.nom}
                    onChange={(e) => handleUpdateGrade(grade.id, 'nom', e.target.value)}
                  />
                </div>
                <div className="flex-1">
                  <Input
                    placeholder="Salaire de base (FC)"
                    type="number"
                    value={grade.salaireBase}
                    onChange={(e) => handleUpdateGrade(grade.id, 'salaireBase', parseInt(e.target.value) || 0)}
                  />
                </div>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => handleDeleteGrade(grade.id)}
                  disabled={grades.length <= 1}
                >
                  <Trash2 size={16} />
                </Button>
              </div>
            ))}
          </div>
        </div>
      </Card>

      {/* Services */}
      <Card title="Services">
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <p className="text-sm text-gray-600">Configurez les différents services de l'entreprise</p>
            <Button variant="outline" onClick={handleAddService}>
              <Plus size={16} className="mr-2" />
              Ajouter un service
            </Button>
          </div>

          <div className="space-y-3">
            {services.map((service) => (
              <div key={service.id} className="flex items-center gap-4 p-4 border border-gray-200 rounded-lg">
                <div className="flex-1">
                  <Input
                    placeholder="Nom du service"
                    value={service.nom}
                    onChange={(e) => handleUpdateService(service.id, 'nom', e.target.value)}
                  />
                </div>
                <div className="flex-1">
                  <Input
                    placeholder="Description (optionnel)"
                    value={service.description || ''}
                    onChange={(e) => handleUpdateService(service.id, 'description', e.target.value)}
                  />
                </div>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => handleDeleteService(service.id)}
                  disabled={services.length <= 1}
                >
                  <Trash2 size={16} />
                </Button>
              </div>
            ))}
          </div>
        </div>
      </Card>

      {/* Bouton de sauvegarde */}
      <div className="flex justify-end">
        <Button onClick={handleSave}>
          <Save size={16} className="mr-2" />
          Sauvegarder les paramètres
        </Button>
      </div>
    </div>
  );
};