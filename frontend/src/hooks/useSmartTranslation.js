import { useTranslation } from 'react-i18next';
import axiosInstance from '../api/axios';

/**
 * A custom hook to handle both static (i18next) and dynamic (DeepL via Laravel) translations.
 * 
 * @returns {Object} { t, i18n, currentLang, translateDynamicText }
 */
const useSmartTranslation = () => {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language?.slice(0, 2) || 'en';

  /**
   * Translates dynamic text (from database/API) using the backend DeepL service.
   * 
   * @param {string} text - The text to translate.
   * @param {string} overrideLang - Optional language override.
   * @returns {Promise<string>} - The translated text or original if it fails.
   */
  const translateDynamicText = async (text, overrideLang = null) => {
    if (!text || typeof text !== 'string') return text;
    
    const targetLang = overrideLang || currentLang;
    
    // Don't translate if already in English (the source language usually)
    // or if the text is empty/numeric.
    if (targetLang === 'en' || !isNaN(text)) {
      return text;
    }

    try {
      const response = await axiosInstance.post('/translate', {
        text,
        target_lang: targetLang,
      });

      return response.data.translation || text;
    } catch (error) {
      console.error('Dynamic translation failed:', error);
      return text; // Fallback to original text
    }
  };

  return {
    t,
    i18n,
    currentLang,
    translateDynamicText,
  };
};

export default useSmartTranslation;
