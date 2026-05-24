import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import axiosInstance from '../api/axios';

/**
 * Handles static (i18next) and dynamic (DeepL via Laravel) translations.
 */
const useSmartTranslation = () => {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language?.slice(0, 2) || 'en';

  const translateDynamicText = useCallback(async (text, overrideLang = null) => {
    if (!text || typeof text !== 'string') return text;

    const targetLang = overrideLang || currentLang;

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
      return text;
    }
  }, [currentLang]);

  const translateMany = useCallback(async (texts, overrideLang = null) => {
    if (!Array.isArray(texts) || texts.length === 0) return [];

    const targetLang = overrideLang || currentLang;

    if (targetLang === 'en') {
      return texts;
    }

    const uniqueTexts = [];
    const seen = new Set();

    texts.forEach((text) => {
      if (typeof text !== 'string' || !text.trim() || seen.has(text)) return;
      seen.add(text);
      uniqueTexts.push(text);
    });

    if (uniqueTexts.length === 0) {
      return texts;
    }

    try {
      const response = await axiosInstance.post('/translate/batch', {
        texts: uniqueTexts,
        target_lang: targetLang,
      });

      const translations = response.data.translations || uniqueTexts;
      const translationMap = Object.fromEntries(
        uniqueTexts.map((text, index) => [text, translations[index] ?? text]),
      );

      return texts.map((text) => translationMap[text] ?? text);
    } catch (error) {
      console.error('Batch dynamic translation failed:', error);
      return texts;
    }
  }, [currentLang]);

  return {
    t,
    i18n,
    currentLang,
    translateDynamicText,
    translateMany,
  };
};

export default useSmartTranslation;
