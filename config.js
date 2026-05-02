/**
 * Quotation Maker Pro v2.1 - Configuration
 * Centralized configuration and constants
 */

const CONFIG = Object.freeze({
    // App Info
    VERSION: '2.1',
    APP_NAME: 'Quotation Maker Pro',
    DB_PREFIX: 'qm_v2_',
    
    // Timing (milliseconds)
    AUTO_SAVE_DELAY: 900,
    TOAST_DURATION: 2800,
    TOAST_REMOVE_DELAY: 3200,
    PDF_RENDER_DELAY: 350,
    PRINT_DELAY: 400,
    
    // Limits
    MAX_HISTORY: 50,
    MAX_LOGO_SIZE_MB: 5,
    MAX_SIGNATURE_WIDTH: 380,
    MAX_SIGNATURE_HEIGHT: 140,
    
    // Signature
    SIGNATURE: {
        COLOR: '#1e293b',
        LINE_WIDTH: 2,
        LINE_CAP: 'round'
    },
    
    // Quotation Number Format
    QUOTATION: {
        PREFIX: 'QT',
        COUNTER_KEY: 'counter',
        DEFAULT_VALID_DAYS: 30
    },
    
    // Tax & Payment
    DEFAULT_TAX_PERCENT: 6,
    PAYMENT_TERMS: ['', 'Tunai', '7 Hari', '14 Hari', '30 Hari', '60 Hari', '50% Deposit'],
    
    // Validation Patterns (Malaysia)
    VALIDATION: {
        PHONE: /^(\+?60|0)[\d\s-]{8,13}$/,
        EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        SSM: /^\d{12}$/,
        PHONE_MSG: 'Format telefon Malaysia tidak sah (e.g. +60 12-345 6789)',
        EMAIL_MSG: 'Alamat emel tidak sah',
        SSM_MSG: 'No. SSM mestilah 12 digit'
    },
    
    // Required Fields
    REQUIRED_FIELDS: ['companyName', 'companyAddress', 'customerName', 'customerAddress', 'quotationDate'],
    
    // PDF Settings
    PDF: {
        MARGIN: [8, 8],
        IMAGE_TYPE: 'jpeg',
        IMAGE_QUALITY: 0.98,
        SCALE: 2,
        UNIT: 'mm',
        FORMAT: 'a4',
        ORIENTATION: 'portrait'
    },
    
    // Default Terms & Conditions
    DEFAULT_TERMS: `1. Harga yang dinyatakan adalah sah sehingga tarikh luput sebut harga.
2. Pembayaran hendaklah dibuat dalam tempoh 14 hari dari tarikh invois.
3. Barang yang telah dibeli tidak boleh dipulangkan atau ditukar.
4. Masa penghantaran: 7-14 hari bekerja selepas pengesahan pesanan.
5. Harga tidak termasuk penghantaran melainkan dinyatakan sebaliknya.
6. Syarikat berhak membatalkan pesanan jika pembayaran tidak diterima.`
});

// Freeze default terms to prevent modification
Object.freeze(CONFIG.DEFAULT_TERMS);
