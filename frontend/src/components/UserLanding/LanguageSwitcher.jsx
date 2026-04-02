import React from 'react';
import { useTranslation } from 'react-i18next';
import { Globe } from 'lucide-react';

const languages = [
  { code: 'en', label: 'EN' },
  { code: 'fr', label: 'FR' },
  { code: 'es', label: 'ES' },
  { code: 'de', label: 'DE' },
  { code: 'ar', label: 'AR' },
];

const LanguageSwitcher = () => {
  const { i18n } = useTranslation();
  const currentLang = i18n.language?.slice(0, 2) || 'en';

  const handleLanguageChange = (e) => {
    const newLang = e.target.value;

    // 1. i18next: translates all UI text marked with t()
    i18n.changeLanguage(newLang);
    localStorage.setItem('i18nextLng', newLang);

    // 2. RTL support for Arabic
    document.documentElement.dir = newLang === 'ar' ? 'rtl' : 'ltr';
  };

  return (
    <div className="flex items-center text-sm ml-4 border rounded-md border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 overflow-hidden shadow-sm hover:border-[#6f63ff] transition-all">
      <div className="pl-2 border-r border-gray-300 dark:border-gray-600 flex items-center h-full pr-2 py-1">
        <Globe size={16} className="text-gray-400" />
      </div>
      <select
        value={currentLang}
        onChange={handleLanguageChange}
        className="bg-transparent pl-2 pr-6 py-1 border-none focus:outline-none focus:ring-0 appearance-none cursor-pointer text-sm font-medium"
        aria-label="Select language"
        id="language-switcher"
      >
        {languages.map((lang) => (
          <option key={lang.code} value={lang.code}>
            {lang.label}
          </option>
        ))}
      </select>
    </div>
  );
};

export default LanguageSwitcher;