import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Button } from './ui/Button';
import { Home, Users, Calculator, Settings, LogOut, Sun, Moon } from 'lucide-react';
import logo from '../../logo.png';

interface LayoutProps {
  children: React.ReactNode;
  currentPage: string;
  onNavigate: (page: string) => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, currentPage, onNavigate }) => {
  const { user, logout } = useApp();
  const [dark, setDark] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('paymaster_dark') === 'true';
    }
    return false;
  });

  useEffect(() => {
    if (dark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('paymaster_dark', 'true');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('paymaster_dark', 'false');
    }
  }, [dark]);

  const navigation = [
    { id: 'dashboard', label: 'Tableau de bord', icon: Home },
    { id: 'employees', label: 'Employés', icon: Users },
    { id: 'payroll', label: 'Paie', icon: Calculator },
    { id: 'settings', label: 'Paramètres', icon: Settings },
  ];

  const handleLogout = () => {
    logout();
  };

  return (
    <div className={`min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-950 transition-colors duration-500`}>
      {/* Header */}
      <header className="backdrop-blur-md bg-white/70 dark:bg-gray-900/80 shadow-lg border-b border-gray-200 dark:border-gray-800 sticky top-0 z-30 transition-colors duration-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-20 relative">
          {/* Logo + texte à gauche */}
          <div className="flex items-center space-x-3">
            <img src={logo} alt="Logo" className="w-12 h-12 rounded-xl shadow-lg object-contain" />
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">Pay Master</h1>
              <p className="text-xs text-gray-500 dark:text-gray-300 font-medium">Gestion RH & Paie</p>
            </div>
          </div>
          {/* Espace centreur */}
          <div className="flex-1" />
          {/* Actions à droite */}
          <div className="flex items-center space-x-6">
            <button
              className="rounded-full p-2 bg-blue-50 dark:bg-gray-800 hover:bg-blue-100 dark:hover:bg-gray-700 transition-colors"
              onClick={() => setDark((d) => !d)}
              title={dark ? 'Mode clair' : 'Mode sombre'}
            >
              {dark ? <Sun className="w-5 h-5 text-yellow-400" /> : <Moon className="w-5 h-5 text-gray-700" />}
            </button>
            <div className="text-right">
              <p className="text-sm font-semibold text-gray-900 dark:text-white">
                {user?.prenom} {user?.nom}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-300">Administrateur</p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              className="flex items-center space-x-2"
            >
              <LogOut size={16} />
              <span>Déconnexion</span>
            </Button>
          </div>
        </div>
      </header>
      <div className="flex">
        {/* Sidebar */}
        <aside className="w-72 bg-white/80 dark:bg-gray-900 shadow-lg min-h-screen pt-8 relative transition-colors duration-500">
          {/* Logo + Pay Master en fond */}
          <div className="absolute top-8 left-0 w-full flex flex-col items-center opacity-10 pointer-events-none select-none z-0">
            <img src={logo} alt="Logo fond" className="w-32 h-32 mb-2 object-contain" />
            <span className="text-3xl font-extrabold text-blue-600 dark:text-white tracking-tight">Pay Master</span>
          </div>
          <nav className="mt-4 relative z-10">
            <div className="px-4 space-y-2">
              {navigation.map((item) => {
                const Icon = item.icon;
                const isActive = currentPage === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => onNavigate(item.id)}
                    className={`w-full flex items-center space-x-3 px-4 py-3 text-left rounded-lg transition-all duration-200 font-medium text-base ${
                      isActive
                        ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg scale-105'
                        : 'text-gray-700 dark:text-gray-200 hover:bg-blue-50 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white'
                    }`}
                  >
                    <Icon size={22} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </nav>
        </aside>
        {/* Main content */}
        <main className="flex-1 p-8 transition-colors duration-500">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};