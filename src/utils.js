/**
 * Quotation Maker Pro v2.1 - Utility Functions
 * Shared utilities for formatting, validation, and DOM manipulation
 */

/**
 * Format a number as Malaysian Ringgit currency
 * @param {number} num - Number to format
 * @returns {string} Formatted currency string (e.g. "RM 1,234.56")
 */
function formatCurrency(num) {
    const n = typeof num === 'number' ? num : parseFloat(num);
    if (isNaN(n)) return 'RM 0.00';
    return 'RM ' + n.toLocaleString('ms-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/**
 * Format a date string to localized Malaysian format
 * @param {string} dateStr - ISO date string (YYYY-MM-DD)
 * @returns {string} Localized date string
 */
function formatDate(dateStr) {
    if (!dateStr) return '';
    const d = new Date(dateStr + 'T00:00:00');
    if (isNaN(d.getTime())) return '';
    return d.toLocaleDateString('ms-MY', { day: 'numeric', month: 'long', year: 'numeric' });
}

/**
 * Convert a number to Malay words (for quotation totals)
 * @param {number} num - Number to convert
 * @returns {string} Number in Malay words
 */
function numberToWords(num) {
    const ones = ['', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'lapan', 'sembilan', 'sepuluh', 'sebelas'];
    const teens = (n) => ones[n - 10];
    const tens = (n) => {
        const t = Math.floor(n / 10);
        const r = n % 10;
        if (t === 1) return r === 0 ? 'sepuluh' : `se${ones[r]} belas`;
        return `${ones[t]} puluh${r > 0 ? ' ' + ones[r] : ''}`;
    };
    const hundreds = (n) => {
        const h = Math.floor(n / 100);
        const r = n % 100;
        if (h === 1) return r === 0 ? 'seratus' : `seratus ${tens(r)}`;
        return `${ones[h]} ratus${r > 0 ? ' ' + tens(r) : ''}`;
    };
    const thousands = (n) => {
        const t = Math.floor(n / 1000);
        const r = n % 1000;
        if (t === 1) return r === 0 ? 'seribu' : `seribu ${hundreds(r)}`;
        return `${convert(t)} ribu${r > 0 ? ' ' + hundreds(r) : ''}`;
    };
    const millions = (n) => {
        const m = Math.floor(n / 1000000);
        const r = n % 1000000;
        return `${convert(m)} juta${r > 0 ? ' ' + thousands(r) : ''}`;
    };
    
    function convert(n) {
        if (n === 0) return 'kosong';
        if (n < 12) return ones[n];
        if (n < 20) return teens(n);
        if (n < 100) return tens(n);
        if (n < 1000) return hundreds(n);
        if (n < 1000000) return thousands(n);
        return millions(n);
    }
    
    const parts = num.toFixed(2).split('.');
    const ringgit = parseInt(parts[0], 10);
    const sen = parseInt(parts[1], 10);
    
    let result = convert(ringgit) + ' ringgit';
    if (sen > 0) {
        result += ' dan ' + convert(sen) + ' sen';
    }
    return result;
}

/**
 * Deep clone an object
 * @param {any} obj - Object to clone
 * @returns {any} Deep cloned object
 */
function deepClone(obj) {
    if (obj === null || typeof obj !== 'object') return obj;
    if (obj instanceof Date) return new Date(obj.getTime());
    if (Array.isArray(obj)) return obj.map(deepClone);
    const cloned = {};
    Object.keys(obj).forEach(key => {
        cloned[key] = deepClone(obj[key]);
    });
    return cloned;
}

/**
 * Debounce function execution
 * @param {Function} fn - Function to debounce
 * @param {number} delay - Delay in milliseconds
 * @returns {Function} Debounced function
 */
function debounce(fn, delay) {
    let timer;
    return function(...args) {
        clearTimeout(timer);
        timer = setTimeout(() => fn.apply(this, args), delay);
    };
}

/**
 * Generate a unique ID
 * @returns {string} Unique ID string
 */
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

// Export for module systems or global use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { formatCurrency, formatDate, numberToWords, deepClone, debounce, generateId };
}
