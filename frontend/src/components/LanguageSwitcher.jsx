import React, { useEffect, useState } from 'react';
import { Globe } from 'lucide-react';

const LanguageSwitcher = () => {
  const [lang, setLang] = useState('en');

  useEffect(() => {
    // Inject the Google Translate API if not present
    if (!document.getElementById('google-translate-script')) {
      window.googleTranslateElementInit = () => {
        new window.google.translate.TranslateElement(
          { 
            pageLanguage: 'en',
            includedLanguages: 'en,fr,es,de,ar',
            autoDisplay: false 
          },
          'google_translate_element'
        );
      };

      const addScript = document.createElement('script');
      addScript.id = 'google-translate-script';
      addScript.src = '//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
      document.body.appendChild(addScript);
    }

    // Determine current language from the 'googtrans' cookie
    const match = document.cookie.match(/googtrans=\/en\/([a-zA-Z-]{2,5})/);
    if (match) {
      setLang(match[1]);
    }
  }, []);

  const handleLanguageChange = (e) => {
    const newLang = e.target.value;
    setLang(newLang);
    
    // Google translate uses a cookie named 'googtrans'. 
    // Format is /srcLang/targetLang, e.g., /en/fr
    const cookieString = `googtrans=/en/${newLang}`;
    document.cookie = `${cookieString}; path=/`;
    document.cookie = `${cookieString}; domain=${window.location.hostname}; path=/`;

    // Reload the page to let Google Translate script pick up the new cookie and translate
    window.location.reload();
  };

  return (
    <div className="flex items-center text-sm ml-4 border rounded-md border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 overflow-hidden">
      <div className="pl-2 border-r border-gray-300 dark:border-gray-600">
        <Globe size={16} className="text-gray-500 dark:text-gray-400" />
      </div>
      <select
        value={lang}
        onChange={handleLanguageChange}
        className="bg-transparent pl-2 pr-6 py-1 border-none focus:outline-none focus:ring-0 appearance-none cursor-pointer"
        aria-label="Select language"
      >
        <option value="en">EN</option>
        <option value="fr">FR</option>
        <option value="es">ES</option>
        <option value="de">DE</option>
        <option value="ar">AR</option>
      </select>

      {/* Hidden google translate element container container */}
      <div id="google_translate_element" style={{ display: 'none' }}></div>
      <style>{`
        /* Hide the ugly Google top banner */
        .goog-te-banner-frame.skiptranslate, iframe.goog-te-banner-frame { display: none !important; }
        body { top: 0px !important; position: static !important; }
        /* Hide Google translation tooltip popups */
        .goog-tooltip, #goog-gt-tt { display: none !important; }
        .goog-text-highlight { background-color: transparent !important; border: none !important; box-shadow: none !important; }
      `}</style>
    </div>
  );
};

export default LanguageSwitcher;
