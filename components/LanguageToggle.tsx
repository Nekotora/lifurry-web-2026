
import React from 'react';
import { Language } from '../types';

interface LanguageToggleProps {
  current: Language;
  onChange: (lang: Language) => void;
}

const LanguageToggle: React.FC<LanguageToggleProps> = ({ current, onChange }) => {
  const langs: { id: Language; label: string }[] = [
    { id: 'cn', label: '中' },
    { id: 'en', label: 'EN' },
    { id: 'jp', label: '日' }
  ];

  return (
    <div className="flex gap-2 bg-emerald-900/5 backdrop-blur-md p-1 rounded-full border border-emerald-900/10">
      {langs.map((l) => (
        <button
          key={l.id}
          onClick={() => onChange(l.id)}
          className={`px-3 py-1 text-xs font-bold rounded-full transition-all duration-300 ${
            current === l.id 
              ? 'bg-emerald-900 text-white shadow-md' 
              : 'text-emerald-900/50 hover:text-emerald-900 hover:bg-emerald-900/5'
          }`}
          data-hover="true"
        >
          {l.label}
        </button>
      ))}
    </div>
  );
};

export default LanguageToggle;
