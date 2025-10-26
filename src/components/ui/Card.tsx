import React from 'react';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  title?: string;
  children: React.ReactNode;
  className?: string;
}

export const Card: React.FC<CardProps> = ({ title, children, className = '', ...props }) => {
  return (
    <div
      className={`backdrop-blur-md bg-white/70 border border-gray-100 rounded-2xl shadow-xl p-6 ${className}`}
      {...props}
    >
      {title && (
        <h3 className="text-lg font-bold text-gray-900 mb-4 tracking-tight flex items-center gap-2">
          {title}
        </h3>
      )}
      {children}
    </div>
  );
};