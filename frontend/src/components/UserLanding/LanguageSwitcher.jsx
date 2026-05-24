import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Globe, ChevronDown, Check } from 'lucide-react';

const languages = [
  { code: 'en', label: 'EN' },
  { code: 'fr', label: 'FR' },
  { code: 'es', label: 'ES' },
  { code: 'de', label: 'DE' },
  { code: 'ar', label: 'AR' },
];

const LanguageSwitcher = () => {
  const { i18n } = useTranslation();
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const currentLang = i18n.language?.slice(0, 2) || 'en';
  const current = languages.find((lang) => lang.code === currentLang) || languages[0];

  useEffect(() => {
    if (!open) return undefined;

    const handlePointerDown = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, [open]);

  const handleLanguageChange = (code) => {
    i18n.changeLanguage(code);
    localStorage.setItem('i18nextLng', code);
    document.documentElement.dir = code === 'ar' ? 'rtl' : 'ltr';
    setOpen(false);
  };

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label="Select language"
        className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 transition-all ${
          open
            ? 'border-[#6f63ff]/40 bg-[#6f63ff]/5 text-[#6f63ff]'
            : 'border-gray-200 bg-white text-gray-600 hover:border-[#6f63ff]/30 hover:bg-[#6f63ff]/5 hover:text-[#6f63ff]'
        }`}
      >
        <Globe size={15} strokeWidth={2} className="flex-shrink-0" />
        <span className="text-xs font-semibold tracking-wide">{current.label}</span>
        <ChevronDown
          size={14}
          className={`flex-shrink-0 text-gray-400 transition-transform ${open ? 'rotate-180 text-[#6f63ff]' : ''}`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute right-0 z-50 mt-2 w-36 overflow-hidden rounded-xl border border-gray-100 bg-white py-1 shadow-lg"
        >
          {languages.map((lang) => (
            <button
              key={lang.code}
              type="button"
              role="option"
              aria-selected={lang.code === currentLang}
              onClick={() => handleLanguageChange(lang.code)}
              className={`flex w-full items-center justify-between px-3 py-2 text-sm transition-colors ${
                lang.code === currentLang
                  ? 'bg-indigo-50/70 font-medium text-[#6f63ff]'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <span>{lang.label}</span>
              {lang.code === currentLang && <Check size={14} strokeWidth={2.5} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default LanguageSwitcher;
