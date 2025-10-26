import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card } from '../components/ui/Card';
import { Alert } from '../components/ui/Alert';
import { User, Lock, Users, DollarSign } from 'lucide-react';
import logo from '../../logo.png';
import { PaidAgentsList } from '../components/PaidAgentsList';

export const Login: React.FC = () => {
  const { login } = useApp();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPaidAgents, setShowPaidAgents] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!username || !password) {
      setError('Veuillez remplir tous les champs');
      setLoading(false);
      return;
    }

    const success = login(username, password);
    if (!success) {
      setError('Nom d\'utilisateur ou mot de passe incorrect');
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 via-indigo-100 to-blue-200 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="flex flex-col items-center mb-8">
          <img src={logo} alt="Logo" className="w-16 h-16 rounded-2xl shadow-lg mb-2 object-contain" />
          <h1 className="text-3xl font-extrabold text-gray-900 mb-1 tracking-tight">Pay Master</h1>
          <p className="text-gray-500 font-medium">Gestion RH & Paie</p>
        </div>

        <div className="backdrop-blur-lg bg-white/70 rounded-2xl shadow-2xl p-8 border border-gray-100">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-900 mb-6 tracking-tight">Connexion</h2>
            </div>

            {error && (
              <Alert type="error" message={error} />
            )}

            <Input
              label="Nom d'utilisateur"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              icon={<User size={20} />}
              placeholder="Entrez votre nom d'utilisateur"
              disabled={loading}
              className="rounded-xl"
            />

            <Input
              label="Mot de passe"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              icon={<Lock size={20} />}
              placeholder="Entrez votre mot de passe"
              disabled={loading}
              className="rounded-xl"
            />

            <Button
              type="submit"
              className="w-full py-3 text-lg rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold shadow-md hover:from-blue-700 hover:to-indigo-700 transition-all duration-200"
              disabled={loading}
            >
              {loading ? 'Connexion...' : 'Se connecter'}
            </Button>

            <div className="text-center space-y-4">
              <div className="text-sm text-gray-600 bg-yellow-50 p-3 rounded-lg border border-yellow-200">
                <p className="font-medium mb-1">Compte de test :</p>
                <p>Utilisateur : <code className="bg-yellow-100 px-1 rounded">admin</code></p>
                <p>Mot de passe : <code className="bg-yellow-100 px-1 rounded">admin123</code></p>
              </div>
              
              {/* Bouton pour afficher la liste des agents payés */}
              <Button
                type="button"
                onClick={() => setShowPaidAgents(true)}
                className="w-full py-3 text-lg rounded-xl bg-gradient-to-r from-green-600 to-emerald-600 text-white font-bold shadow-md hover:from-green-700 hover:to-emerald-700 transition-all duration-200 flex items-center justify-center gap-3"
              >
                <Users size={20} />
                <DollarSign size={20} />
                Voir la Liste des Agents Payés
              </Button>
            </div>
          </form>
        </div>
      </div>
      
      {/* Modal pour afficher la liste des agents payés */}
      <PaidAgentsList 
        isOpen={showPaidAgents} 
        onClose={() => setShowPaidAgents(false)} 
      />
    </div>
  );
};