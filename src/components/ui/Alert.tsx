import React from 'react';
import { AlertTriangle, CheckCircle, XCircle } from 'lucide-react';

interface AlertProps {
  type: 'success' | 'error' | 'info';
  message: string;
  onClose?: () => void;
}

const icons = {
  success: <CheckCircle className="w-5 h-5 text-green-500" />,
  error: <XCircle className="w-5 h-5 text-red-500" />,
  info: <AlertTriangle className="w-5 h-5 text-blue-500" />,
};

const bgColors = {
  success: 'bg-green-50/80 border-green-200',
  error: 'bg-red-50/80 border-red-200',
  info: 'bg-blue-50/80 border-blue-200',
};

export const Alert: React.FC<AlertProps> = ({ type, message, onClose }) => {
  return (
    <div className={`flex items-center gap-3 p-4 rounded-xl border shadow-sm ${bgColors[type]}`}> 
      <div>{icons[type]}</div>
      <div className="flex-1 text-sm text-gray-800 font-medium">{message}</div>
      {onClose && (
        <button onClick={onClose} className="ml-2 text-gray-400 hover:text-gray-700 text-lg font-bold">×</button>
      )}
    </div>
  );
};