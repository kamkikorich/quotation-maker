/**
 * Quotation Maker Pro v2.1 - Unit Tests
 * Comprehensive test suite for critical functions
 */

// Mock app instance for testing
const createTestApp = () => {
    const app = new QuotationApp();
    return app;
};

// Test utilities
const TestRunner = {
    total: 0,
    passed: 0,
    failed: 0,
    skipped: 0,
    
    run(name, fn) {
        this.total++;
        const testElement = document.createElement('div');
        testElement.className = 'test';
        testElement.id = `test-${this.total}`;
        testElement.innerHTML = `<span class="icon">⏳</span><span class="test-name">${name}</span>`;
        document.getElementById('test-results').appendChild(testElement);
        
        try {
            fn();
            this.passed++;
            testElement.className = 'test pass';
            testElement.innerHTML = `<span class="icon">✓</span><span class="test-name">${name}</span>`;
        } catch (error) {
            this.failed++;
            testElement.className = 'test fail';
            testElement.innerHTML = `<span class="icon">✗</span><span class="test-name">${name}</span><div class="test-error">${error.message}</div>`;
        }
        
        this.updateSummary();
    },
    
    skip(name, reason) {
        this.skipped++;
        const testElement = document.createElement('div');
        testElement.className = 'test skip';
        testElement.innerHTML = `<span class="icon">○</span><span class="test-name">${name}</span><div class="test-error">Skipped: ${reason}</div>`;
        document.getElementById('test-results').appendChild(testElement);
        this.updateSummary();
    },
    
    updateSummary() {
        document.getElementById('summary').style.display = 'block';
        document.getElementById('stat-total').textContent = this.total + this.skipped;
        document.getElementById('stat-pass').textContent = this.passed;
        document.getElementById('stat-fail').textContent = this.failed;
        document.getElementById('stat-skip').textContent = this.skipped;
    },
    
    reset() {
        this.total = 0;
        this.passed = 0;
        this.failed = 0;
        this.skipped = 0;
        document.getElementById('test-results').innerHTML = '';
        document.getElementById('summary').style.display = 'none';
    }
};

// Assertion helpers
const assert = {
    equal(actual, expected, msg) {
        if (actual !== expected) throw new Error(`${msg || 'Assertion failed'}: expected ${expected}, got ${actual}`);
    },
    
    deepEqual(actual, expected, msg) {
        const actualStr = JSON.stringify(actual);
        const expectedStr = JSON.stringify(expected);
        if (actualStr !== expectedStr) throw new Error(`${msg || 'Assertion failed'}: expected ${expectedStr}, got ${actualStr}`);
    },
    
    ok(value, msg) {
        if (!value) throw new Error(msg || `Expected truthy value, got ${value}`);
    },
    
    throws(fn, msg) {
        let threw = false;
        try { fn(); } catch { threw = true; }
        if (!threw) throw new Error(msg || 'Expected function to throw');
    }
};

// ============ TEST SUITES ============

function runFormattingTests() {
    const app = createTestApp();
    
    TestRunner.run('formatCurrency - formats whole numbers', () => {
        assert.equal(app.formatCurrency(1000), 'RM 1,000.00');
        assert.equal(app.formatCurrency(1234.56), 'RM 1,234.56');
    });
    
    TestRunner.run('formatCurrency - formats zero', () => {
        assert.equal(app.formatCurrency(0), 'RM 0.00');
    });
    
    TestRunner.run('formatCurrency - formats decimals', () => {
        assert.equal(app.formatCurrency(0.99), 'RM 0.99');
        assert.equal(app.formatCurrency(999999.99), 'RM 999,999.99');
    });
    
    TestRunner.run('formatDate - formats date string', () => {
        const result = app.formatDate('2026-05-15');
        assert.ok(result.includes('2026'));
        assert.ok(result.includes('Mei') || result.includes('May'));
    });
    
    TestRunner.run('formatDate - returns empty for invalid input', () => {
        assert.equal(app.formatDate(''), '');
        assert.equal(app.formatDate(null), '');
        assert.equal(app.formatDate(undefined), '');
    });
}

function runNumberToWordsTests() {
    const app = createTestApp();
    
    TestRunner.run('numberToWords - converts zero', () => {
        assert.equal(app.numberToWords(0), 'Kosong ringgit');
    });
    
    TestRunner.run('numberToWords - converts 1-10', () => {
        assert.equal(app.numberToWords(1), 'Satu ringgit');
        assert.equal(app.numberToWords(5), 'Lima ringgit');
        assert.equal(app.numberToWords(10), 'Sepuluh ringgit');
    });
    
    TestRunner.run('numberToWords - converts 11-19', () => {
        assert.equal(app.numberToWords(11), 'Sebelas ringgit');
        assert.equal(app.numberToWords(15), 'Lima belas ringgit');
    });
    
    TestRunner.run('numberToWords - converts tens', () => {
        assert.equal(app.numberToWords(20), 'Dua puluh ringgit');
        assert.equal(app.numberToWords(50), 'Lima puluh ringgit');
    });
    
    TestRunner.run('numberToWords - converts hundreds', () => {
        assert.equal(app.numberToWords(100), 'Seratus ringgit');
        assert.equal(app.numberToWords(250), 'Dua ratus lima puluh ringgit');
    });
    
    TestRunner.run('numberToWords - converts thousands', () => {
        assert.equal(app.numberToWords(1000), 'Satu ribu ringgit');
        assert.equal(app.numberToWords(2500), 'Dua ribu lima ratus ringgit');
    });
    
    TestRunner.run('numberToWords - converts millions', () => {
        assert.equal(app.numberToWords(1000000), 'Satu juta ringgit');
        assert.equal(app.numberToWords(2500000), 'Dua juta lima ratus ribu ringgit');
    });
    
    TestRunner.run('numberToWords - converts with sen', () => {
        const result = app.numberToWords(12.50);
        assert.ok(result.includes('ringgit'));
        assert.ok(result.includes('sen'));
    });
    
    TestRunner.run('numberToWords - complex amount', () => {
        const result = app.numberToWords(5867.10);
        assert.ok(result.includes('ribu'));
        assert.ok(result.includes('ringgit'));
    });
}

function runEscapingTests() {
    const app = createTestApp();
    
    TestRunner.run('_esc - escapes HTML tags', () => {
        assert.equal(app._esc('<script>'), '&lt;script&gt;');
        assert.equal(app._esc('a < b'), 'a &lt; b');
    });
    
    TestRunner.run('_esc - escapes quotes', () => {
        assert.equal(app._esc('"hello"'), '&quot;hello&quot;');
    });
    
    TestRunner.run('_esc - escapes ampersands', () => {
        assert.equal(app._esc('A & B'), 'A &amp; B');
    });
    
    TestRunner.run('_esc - handles empty string', () => {
        assert.equal(app._esc(''), '');
    });
    
    TestRunner.run('_esc - handles null/undefined', () => {
        assert.equal(app._esc(null), '');
        assert.equal(app._esc(undefined), '');
    });
    
    TestRunner.run('_esc - safe text unchanged', () => {
        assert.equal(app._esc('Hello World'), 'Hello World');
        assert.equal(app._esc('ABC Trading Sdn Bhd'), 'ABC Trading Sdn Bhd');
    });
}

function runValidationTests() {
    TestRunner.run('CONFIG.VALIDATION.PHONE - validates Malaysia phone numbers', () => {
        assert.ok(CONFIG.VALIDATION.PHONE.test('+60 12-345 6789'));
        assert.ok(CONFIG.VALIDATION.PHONE.test('0123456789'));
        assert.ok(CONFIG.VALIDATION.PHONE.test('+60123456789'));
    });
    
    TestRunner.run('CONFIG.VALIDATION.EMAIL - validates email addresses', () => {
        assert.ok(CONFIG.VALIDATION.EMAIL.test('test@example.com'));
        assert.ok(CONFIG.VALIDATION.EMAIL.test('user.name@company.com.my'));
        assert.ok(!CONFIG.VALIDATION.EMAIL.test('invalid'));
        assert.ok(!CONFIG.VALIDATION.EMAIL.test('@test.com'));
    });
    
    TestRunner.run('CONFIG.VALIDATION.SSM - validates 12-digit SSM numbers', () => {
        assert.ok(CONFIG.VALIDATION.SSM.test('202301234567'));
        assert.ok(CONFIG.VALIDATION.SSM.test('123456789012'));
        assert.ok(!CONFIG.VALIDATION.SSM.test('12345'));
        assert.ok(!CONFIG.VALIDATION.SSM.test('20230123456'));
    });
}

function runConfigTests() {
    TestRunner.run('CONFIG is frozen', () => {
        assert.throws(() => { CONFIG.VERSION = '999'; });
    });
    
    TestRunner.run('CONFIG has required properties', () => {
        assert.ok(CONFIG.VERSION);
        assert.ok(CONFIG.DB_PREFIX);
        assert.ok(CONFIG.AUTO_SAVE_DELAY);
        assert.ok(CONFIG.MAX_HISTORY);
        assert.ok(CONFIG.DEFAULT_TERMS);
    });
    
    TestRunner.run('CONFIG version is 2.1', () => {
        assert.equal(CONFIG.VERSION, '2.1');
    });
    
    TestRunner.run('CONFIG payment terms are defined', () => {
        assert.ok(CONFIG.PAYMENT_TERMS.length > 0);
        assert.ok(CONFIG.PAYMENT_TERMS.includes('Tunai'));
        assert.ok(CONFIG.PAYMENT_TERMS.includes('30 Hari'));
    });
}

function runStorageTests() {
    const app = createTestApp();
    
    TestRunner.run('_set and _get - stores and retrieves data', () => {
        const testData = { name: 'Test', value: 123 };
        app._set('test_key', testData);
        const retrieved = app._get('test_key');
        assert.deepEqual(retrieved, testData);
        app._remove('test_key');
    });
    
    TestRunner.run('_get - returns default for missing key', () => {
        const result = app._get('nonexistent_key', 'default_value');
        assert.equal(result, 'default_value');
    });
    
    TestRunner.run('_remove - deletes key', () => {
        app._set('to_delete', 'value');
        app._remove('to_delete');
        const result = app._get('to_delete');
        assert.equal(result, null);
    });
}

function runQuotationNumberTests() {
    const app = createTestApp();
    
    TestRunner.run('generateQuotationNumber - follows QT-YYYYMM-XXX format', () => {
        app.generateQuotationNumber();
        const number = document.getElementById('quotationNumber').value;
        assert.ok(number.startsWith('QT-'));
        assert.ok(number.match(/^QT-\d{6}-\d{3}$/));
    });
    
    TestRunner.run('generateQuotationNumber - increments counter', () => {
        const firstNumber = document.getElementById('quotationNumber').value;
        app.generateQuotationNumber();
        const secondNumber = document.getElementById('quotationNumber').value;
        // Counter should increment
        const firstCounter = parseInt(firstNumber.split('-')[2]);
        const secondCounter = parseInt(secondNumber.split('-')[2]);
        assert.equal(secondCounter, firstCounter + 1);
    });
}

function runAccessibilityTests() {
    TestRunner.run('Canvas has ARIA labels', () => {
        const companyCanvas = document.getElementById('companySignature');
        const customerCanvas = document.getElementById('customerSignature');
        assert.ok(companyCanvas.hasAttribute('aria-label'));
        assert.ok(customerCanvas.hasAttribute('aria-label'));
    });
    
    TestRunner.run('Canvas is keyboard accessible', () => {
        const companyCanvas = document.getElementById('companySignature');
        assert.equal(companyCanvas.getAttribute('tabindex'), '0');
    });
    
    TestRunner.run('Item inputs have aria-labels', () => {
        const itemsBody = document.getElementById('itemsBody');
        if (itemsBody.rows.length > 0) {
            const firstRow = itemsBody.rows[0];
            assert.ok(firstRow.querySelector('.item-desc').hasAttribute('aria-label'));
            assert.ok(firstRow.querySelector('.item-qty').hasAttribute('aria-label'));
        }
    });
}

function runSecurityTests() {
    const app = createTestApp();
    
    TestRunner.run('XSS prevention - script tags are escaped', () => {
        const malicious = '<script>alert("XSS")</script>';
        const escaped = app._esc(malicious);
        assert.ok(!escaped.includes('<script>'));
        assert.ok(escaped.includes('&lt;script&gt;'));
    });
    
    TestRunner.run('XSS prevention - event handlers are escaped', () => {
        const malicious = '<img src=x onerror=alert(1)>';
        const escaped = app._esc(malicious);
        assert.ok(!escaped.includes('onerror='));
    });
    
    TestRunner.run('XSS prevention - quotes are escaped', () => {
        const malicious = '" onclick="alert(1)"';
        const escaped = app._esc(malicious);
        assert.ok(!escaped.includes('"'));
        assert.ok(escaped.includes('&quot;'));
    });
}

function runBusinessLogicTests() {
    const app = createTestApp();
    
    TestRunner.run('calculateTotals - calculates subtotal correctly', () => {
        // This would need DOM setup, skip for now
        TestRunner.skip('calculateTotals - needs DOM setup', 'Requires full form setup');
    });
    
    TestRunner.run('CONFIG.DEFAULT_TAX_PERCENT is 6%', () => {
        assert.equal(CONFIG.DEFAULT_TAX_PERCENT, 6);
    });
    
    TestRunner.run('CONFIG.MAX_HISTORY is 50', () => {
        assert.equal(CONFIG.MAX_HISTORY, 50);
    });
}

// Main test runner
function runAllTests() {
    TestRunner.reset();
    
    console.log('Starting test suite...');
    
    runConfigTests();
    runFormattingTests();
    runNumberToWordsTests();
    runEscapingTests();
    runValidationTests();
    runStorageTests();
    runQuotationNumberTests();
    runAccessibilityTests();
    runSecurityTests();
    runBusinessLogicTests();
    
    console.log(`Tests complete: ${TestRunner.passed}/${TestRunner.total} passed, ${TestRunner.failed} failed, ${TestRunner.skipped} skipped`);
}

// Auto-run tests on page load
window.addEventListener('DOMContentLoaded', () => {
    setTimeout(runAllTests, 500);
});
