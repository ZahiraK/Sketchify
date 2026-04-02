import { formatDistanceToNow, format } from 'date-fns';
import i18n from '../i18n';

// Import locales using default imports for date-fns v4.x
import enUS from 'date-fns/locale/en-US';
import fr from 'date-fns/locale/fr';
import es from 'date-fns/locale/es';
import ar from 'date-fns/locale/ar';

const locales = {
    en: enUS,
    fr,
    es,
    ar
};

/**
 * Format a date to relative time (e.g., "2 days ago", "il y a 2 jours")
 * @param {string|Date} date - ISO date string or Date object
 * @returns {string} Formatted relative time string
 */
export function formatRelativeTime(date) {
    if (!date) return '';
    
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    const currentLang = i18n.language || 'en';
    const locale = locales[currentLang] || enUS;
    
    try {
        return formatDistanceToNow(dateObj, { 
            addSuffix: true, 
            locale 
        });
    } catch (error) {
        console.error('Error formatting date:', error);
        return format(dateObj, 'MMM d, yyyy');
    }
}

/**
 * Format a date to a standard date string
 * @param {string|Date} date - ISO date string or Date object
 * @param {string} formatStr - date-fns format string (default: 'MMM d, yyyy')
 * @returns {string} Formatted date string
 */
export function formatDate(date, formatStr = 'MMM d, yyyy') {
    if (!date) return '';
    
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    const currentLang = i18n.language || 'en';
    const locale = locales[currentLang] || enUS;
    
    try {
        return format(dateObj, formatStr, { locale });
    } catch (error) {
        console.error('Error formatting date:', error);
        return dateObj.toLocaleDateString();
    }
}
