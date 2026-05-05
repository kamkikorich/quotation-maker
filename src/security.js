/**
 * Quotation Maker Pro v2.1 - Security Utilities
 * XSS prevention, input sanitization, and data validation
 */

/**
 * Escape HTML special characters to prevent XSS attacks
 * @param {string|null|undefined} str - String to escape
 * @returns {string} Escaped HTML-safe string
 */
function escapeHtml(str) {
    return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#x27;');
}

/**
 * Create a DOM element with attributes and children (XSS-safe)
 * @param {string} tag - HTML tag name
 * @param {Object} [attrs={}] - Attributes to set
 * @param {(Node|string)[]} [children=[]] - Child nodes or text
 * @returns {HTMLElement} Created element
 */
function createElement(tag, attrs = {}, children = []) {
    const el = document.createElement(tag);
    Object.entries(attrs).forEach(([key, val]) => {
        if (key === 'className') {
            el.className = val;
        } else if (key.startsWith('on') && typeof val === 'function') {
            el.addEventListener(key.slice(2).toLowerCase(), val);
        } else if (key === 'textContent') {
            el.textContent = val;
        } else if (key === 'innerHTML') {
            el.innerHTML = val;
        } else {
            el.setAttribute(key, val);
        }
    });
    children.forEach(child => {
        if (typeof child === 'string') {
            el.appendChild(document.createTextNode(child));
        } else if (child instanceof Node) {
            el.appendChild(child);
        }
    });
    return el;
}

/**
 * Sanitize user input to prevent injection attacks
 * @param {string} input - Raw user input
 * @param {Object} [opts={}] - Sanitization options
 * @returns {string} Sanitized string
 */
function sanitizeInput(input, opts = {}) {
    if (input === null || input === undefined) return '';
    const { maxLength = 5000, stripHtml = true, allowNewlines = true } = opts;
    let str = String(input).trim();
    
    // Strip script tags first (critical security)
    str = str.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
    
    // Strip HTML tags if enabled
    if (stripHtml) {
        str = str.replace(/<[^>]*>/g, '');
    }
    
    // Handle newlines
    if (allowNewlines) {
        str = str.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
    } else {
        str = str.replace(/[\r\n]/g, ' ');
    }
    
    // Limit length
    if (str.length > maxLength) {
        str = str.substring(0, maxLength);
        console.warn(`Input truncated to ${maxLength} characters`);
    }
    
    // Remove null bytes and control characters
    str = str.replace(/\x00/g, '').replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '');
    
    return str;
}

/**
 * Validate quotation data structure and values
 * @param {Object} data - Quotation data object
 * @param {Object} [config={}] - Validation configuration
 * @returns {Object} { valid: boolean, errors: string[] }
 */
function validateQuotationData(data, config = {}) {
    const errors = [];
    
    // Required fields
    const required = ['companyName', 'companyAddress', 'customerName', 'customerAddress', 'quotationNumber', 'quotationDate'];
    required.forEach(field => {
        if (!data[field] || String(data[field]).trim().length === 0) {
            errors.push(`Medan ${field} diperlukan`);
        }
    });
    
    // Quotation number format
    if (data.quotationNumber && !/^QT-\d{6}-\d{3}$/.test(data.quotationNumber)) {
        errors.push('Nombor sebut harga tidak sah (format: QT-YYYYMM-NNN)');
    }
    
    // Items validation
    if (!Array.isArray(data.items) || data.items.length === 0) {
        errors.push('Sekurang-kurangnya satu item diperlukan');
    } else {
        data.items.forEach((item, i) => {
            if (!item.description || String(item.description).trim().length === 0) {
                errors.push(`Item ${i + 1}: Keterangan diperlukan`);
            }
            const qty = parseFloat(item.quantity);
            if (isNaN(qty) || qty <= 0) {
                errors.push(`Item ${i + 1}: Kuantiti mestilah lebih daripada 0`);
            }
            const price = parseFloat(item.price);
            if (isNaN(price) || price < 0) {
                errors.push(`Item ${i + 1}: Harga tidak boleh negatif`);
            }
        });
    }
    
    // Percentage validation
    const discount = parseFloat(data.discountPercent);
    if (!isNaN(discount) && (discount < 0 || discount > 100)) {
        errors.push('Peratus diskaun mestilah antara 0 dan 100');
    }
    
    const tax = parseFloat(data.taxPercent);
    if (!isNaN(tax) && (tax < 0 || tax > 100)) {
        errors.push('Peratus cukai mestilah antara 0 dan 100');
    }
    
    // Date validation
    if (data.quotationDate) {
        const date = new Date(data.quotationDate);
        if (isNaN(date.getTime())) {
            errors.push('Tarikh sebut harga tidak sah');
        }
    }
    
    return { valid: errors.length === 0, errors };
}

// Export for module systems or global use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { escapeHtml, createElement, sanitizeInput, validateQuotationData };
}
