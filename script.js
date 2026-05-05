/**
 * Quotation Maker Pro v2.1
 * Core Engine - secure, accessible, production-ready
 */

class QuotationApp {
    constructor() {
        this.logoData = null;
        this.itemCounter = 0;
        this.autoSaveTimer = null;
        this.signatures = { company: null, customer: null };
        this.isProcessing = false;
        this._init();
    }

    /* ---------- Storage Utilities ---------- */
    _get(key, def = null) {
        try { 
            const item = localStorage.getItem(CONFIG.DB_PREFIX + key);
            return item ? JSON.parse(item) : def; 
        } catch (e) { 
            console.error('Storage get error:', e);
            return def; 
        }
    }
    _set(key, val) {
        try {
            localStorage.setItem(CONFIG.DB_PREFIX + key, JSON.stringify(val));
        } catch (e) {
            console.error('Storage set error:', e);
            if (e.name === 'QuotaExceededError') {
                this.showToast('Storage penuh. Sila padam sejarah lama.', 'error');
            }
        }
    }
    _remove(key) {
        try { localStorage.removeItem(CONFIG.DB_PREFIX + key); }
        catch (e) { console.error('Storage remove error:', e); }
    }

    /* ---------- DOM Cache ---------- */
    _init() {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this._onReady());
        } else {
            this._onReady();
        }
    }

    _onReady() {
        this.cacheDOM();
        this.bindEvents();
        this.setupAutoSave();
        this.setTodayDates();
        this.setupLogoUpload();
        this.setupSignature();
        this.loadDefaultTerms();
        this.loadDraft();
        this.populateCompanyTemplateSelect();
        this.renderHistory();
        this.setupKeyboardShortcuts();
        if (document.getElementById('itemsBody').children.length === 0) this.addItem();
        if (window.lucide) lucide.createIcons();
        console.log(`${CONFIG.APP_NAME} v${CONFIG.VERSION} initialized`);
    }

    cacheDOM() {
        this.dom = {
            logoInput: document.getElementById('companyLogo'),
            logoPreview: document.getElementById('logoPreview'),
            itemsBody: document.getElementById('itemsBody'),
            subtotal: document.getElementById('subtotal'),
            discountAmount: document.getElementById('discountAmount'),
            taxAmount: document.getElementById('taxAmount'),
            grandTotal: document.getElementById('grandTotal'),
            amountInWords: document.getElementById('amountInWords'),
            previewModal: document.getElementById('previewModal'),
            quotationPreview: document.getElementById('quotationPreview'),
            loading: document.getElementById('loadingOverlay'),
            sidebar: document.getElementById('historySidebar'),
            historyList: document.getElementById('historyList'),
            historyListInline: document.getElementById('historyListInline'),
            companyTemplate: document.getElementById('companyTemplate'),
            companySignature: document.getElementById('companySignature'),
            customerSignature: document.getElementById('customerSignature'),
        };
    }

    /* ---------- Event Bindings ---------- */
    bindEvents() {
        this.dom.itemsBody.addEventListener('input', (e) => {
            if (e.target.classList.contains('item-qty') || e.target.classList.contains('item-price')) {
                this.calculateItemTotal(e.target);
            }
        });

        // Validation on blur
        const validations = [
            { id: 'companyPhone', msg: 'val-phone', regex: CONFIG.VALIDATION.PHONE, msgText: CONFIG.VALIDATION.PHONE_MSG },
            { id: 'companyEmail', msg: 'val-email', regex: CONFIG.VALIDATION.EMAIL, msgText: CONFIG.VALIDATION.EMAIL_MSG },
            { id: 'companyRegNo', msg: 'val-regno', regex: CONFIG.VALIDATION.SSM, msgText: CONFIG.VALIDATION.SSM_MSG },
        ];
        validations.forEach(v => {
            const el = document.getElementById(v.id);
            if (!el) return;
            el.addEventListener('blur', () => {
                const ok = !el.value || v.regex.test(el.value.replace(/[\s-]/g, ''));
                const msg = document.getElementById(v.msg);
                if (!ok) { 
                    el.classList.add('error'); 
                    if (msg) msg.textContent = v.msgText; 
                } else { 
                    el.classList.remove('error'); 
                    if (msg) msg.textContent = ''; 
                }
            });
        });

        this.dom.previewModal.addEventListener('click', (e) => {
            if (e.target === this.dom.previewModal) this.closePreview();
        });
    }

    /* ---------- Auto Save ---------- */
    setupAutoSave() {
        document.querySelector('.form-container').addEventListener('input', () => {
            clearTimeout(this.autoSaveTimer);
            this.autoSaveTimer = setTimeout(() => this.saveDraft(), CONFIG.AUTO_SAVE_DELAY);
        });
    }

    saveDraft() {
        const data = this.getFormData();
        data._logoData = this.logoData;
        data._signatures = {
            company: this.getSignatureData('company'),
            customer: this.getSignatureData('customer')
        };
        this._set('draft', data);
    }

    loadDraft() {
        const data = this._get('draft');
        if (!data) { this.generateQuotationNumber(); return; }
        this.populateForm(data);
        if (data._logoData) {
            this.logoData = data._logoData;
            this.dom.logoPreview.innerHTML = `<img src="${this.logoData}" alt="Logo">`;
        }
        if (data._signatures) {
            if (data._signatures.company) this._drawSignatureImage('company', data._signatures.company);
            if (data._signatures.customer) this._drawSignatureImage('customer', data._signatures.customer);
        }
    }

    _drawSignatureImage(type, dataUrl) {
        const canvas = this.dom[type + 'Signature'];
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const img = new Image();
        img.onload = () => ctx.drawImage(img, 0, 0);
        img.src = dataUrl;
        this.signatures[type] = dataUrl;
    }

    /* ---------- Dates & Numbering ---------- */
    setTodayDates() {
        const today = new Date().toISOString().split('T')[0];
        const qd = document.getElementById('quotationDate');
        if (!qd.value) qd.value = today;
        const vu = document.getElementById('validUntil');
        if (!vu.value) {
            const d = new Date(); d.setDate(d.getDate() + CONFIG.QUOTATION.DEFAULT_VALID_DAYS);
            vu.value = d.toISOString().split('T')[0];
        }
    }

    generateQuotationNumber() {
        const now = new Date();
        const ym = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}`;
        let counter = this._get(CONFIG.QUOTATION.COUNTER_KEY, 0) + 1;
        this._set(CONFIG.QUOTATION.COUNTER_KEY, counter);
        document.getElementById('quotationNumber').value = `${CONFIG.QUOTATION.PREFIX}-${ym}-${String(counter).padStart(3, '0')}`;
    }

    regenerateNumber() {
        if (confirm('Jana nombor sebut harga baharu?')) this.generateQuotationNumber();
    }

    /* ---------- Logo ---------- */
    setupLogoUpload() {
        this.dom.logoInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;
            if (!file.type.startsWith('image/')) {
                this.showToast('Hanya fail imej dibenarkan (PNG/JPG)', 'error'); 
                this.dom.logoInput.value = '';
                return;
            }
            if (file.size > CONFIG.MAX_LOGO_SIZE_MB * 1024 * 1024) {
                this.showToast(`Saiz fail melebihi ${CONFIG.MAX_LOGO_SIZE_MB}MB`, 'error'); 
                this.dom.logoInput.value = '';
                return;
            }
            const reader = new FileReader();
            reader.onload = (ev) => {
                this.logoData = ev.target.result;
                this.dom.logoPreview.innerHTML = `<img src="${this.logoData}" alt="Logo">`;
                this.saveDraft();
            };
            reader.onerror = () => {
                console.error('File read error:', reader.error);
                this.showToast('Ralat membaca fail logo', 'error');
            };
            reader.readAsDataURL(file);
        });
    }

    /* ---------- Signature Canvas ---------- */
    setupSignature() {
        ['company', 'customer'].forEach(type => {
            const canvas = this.dom[type + 'Signature'];
            if (!canvas) return;
            const ctx = canvas.getContext('2d');
            let drawing = false;

            const getPos = (e) => {
                const rect = canvas.getBoundingClientRect();
                const scaleX = canvas.width / rect.width;
                const scaleY = canvas.height / rect.height;
                let cx, cy;
                if (e.touches && e.touches.length) {
                    cx = e.touches[0].clientX; cy = e.touches[0].clientY;
                } else {
                    cx = e.clientX; cy = e.clientY;
                }
                return { x: (cx - rect.left) * scaleX, y: (cy - rect.top) * scaleY };
            };

            const start = (x, y) => { drawing = true; ctx.beginPath(); ctx.moveTo(x, y); };
            const move = (x, y) => {
                if (!drawing) return;
                ctx.lineTo(x, y); 
                ctx.strokeStyle = CONFIG.SIGNATURE.COLOR; 
                ctx.lineWidth = CONFIG.SIGNATURE.LINE_WIDTH; 
                ctx.lineCap = CONFIG.SIGNATURE.LINE_CAP; 
                ctx.stroke();
            };
            const end = () => {
                drawing = false;
                this.signatures[type] = canvas.toDataURL('image/png');
                this.saveDraft();
            };

            canvas.addEventListener('mousedown', (e) => { const p = getPos(e); start(p.x, p.y); });
            canvas.addEventListener('mousemove', (e) => { const p = getPos(e); move(p.x, p.y); });
            window.addEventListener('mouseup', end);

            canvas.addEventListener('touchstart', (e) => { e.preventDefault(); const p = getPos(e); start(p.x, p.y); }, { passive: false });
            canvas.addEventListener('touchmove', (e) => { e.preventDefault(); const p = getPos(e); move(p.x, p.y); }, { passive: false });
            canvas.addEventListener('touchend', end);
            
            // Keyboard support for accessibility
            canvas.setAttribute('tabindex', '0');
            canvas.setAttribute('role', 'img');
            canvas.setAttribute('aria-label', `Kanvas tandatangan ${type}. Klik dan lukis untuk menandatangani.`);
        });
    }

    clearSignature(type) {
        const canvas = this.dom[type + 'Signature'];
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        this.signatures[type] = null;
        this.saveDraft();
        this.showToast(`Tandatangan ${type} dipadam`, 'success');
    }

    getSignatureData(type) {
        const canvas = this.dom[type + 'Signature'];
        if (!canvas) return null;
        const blank = document.createElement('canvas');
        blank.width = canvas.width; blank.height = canvas.height;
        if (canvas.toDataURL() === blank.toDataURL()) return null;
        return this.signatures[type] || canvas.toDataURL('image/png');
    }

    /* ---------- Items ---------- */
    addItem() {
        this.itemCounter++;
        const row = document.createElement('tr');
        row.id = `item-${this.itemCounter}`;
        row.innerHTML = `
            <td>${this.itemCounter}</td>
            <td><input type="text" class="item-desc" placeholder="Nama produk / perkhidmatan" aria-label="Keterangan item" required></td>
            <td><input type="number" class="item-qty" value="1" min="1" step="1" aria-label="Kuantiti" required></td>
            <td><input type="number" class="item-price" value="0" min="0" step="0.01" aria-label="Harga seunit" required></td>
            <td><span class="item-total">RM 0.00</span></td>
            <td><button type="button" class="btn btn-sm btn-danger" onclick="app.removeItem(this)" aria-label="Padam item"><i data-lucide="trash-2"></i> Padam</button></td>
        `;
        this.dom.itemsBody.appendChild(row);
        if (window.lucide) lucide.createIcons();
        this.calculateItemTotal(row.querySelector('.item-price'));
    }

    removeItem(button) {
        const row = button.closest('tr');
        if (this.dom.itemsBody.rows.length <= 1) {
            this.showToast('Mesti ada sekurang-kurangnya 1 item', 'error'); 
            return;
        }
        row.remove(); 
        this.renumberItems(); 
        this.calculateTotals(); 
        this.saveDraft();
    }

    renumberItems() {
        Array.from(this.dom.itemsBody.rows).forEach((row, i) => { 
            row.cells[0].textContent = i + 1; 
        });
    }

    calculateItemTotal(input) {
        const row = input.closest('tr');
        const qty = parseFloat(row.querySelector('.item-qty').value) || 0;
        const price = parseFloat(row.querySelector('.item-price').value) || 0;
        const total = qty * price;
        row.querySelector('.item-total').textContent = this.formatCurrency(total);
        row.dataset.total = total.toFixed(2);
        this.calculateTotals();
    }

    calculateTotals() {
        let subtotal = 0;
        Array.from(this.dom.itemsBody.rows).forEach(row => { 
            subtotal += parseFloat(row.dataset.total) || 0; 
        });
        const discP = parseFloat(document.getElementById('discountPercent').value) || 0;
        const taxP = parseFloat(document.getElementById('taxPercent').value) || CONFIG.DEFAULT_TAX_PERCENT;
        const discAmt = subtotal * (discP / 100);
        const afterDisc = subtotal - discAmt;
        const taxAmt = afterDisc * (taxP / 100);
        const grand = afterDisc + taxAmt;

        this.dom.subtotal.textContent = this.formatCurrency(subtotal);
        this.dom.discountAmount.textContent = this.formatCurrency(discAmt);
        this.dom.taxAmount.textContent = this.formatCurrency(taxAmt);
        this.dom.grandTotal.textContent = this.formatCurrency(grand);
        this.dom.amountInWords.textContent = grand > 0 ? `(${this.numberToWords(grand)} sahaja)` : '';
    }

    /* ---------- Formatting ---------- */
    formatCurrency(amount) {
        return `RM ${Number(amount).toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}`;
    }

    formatDate(dateString) {
        if (!dateString) return '';
        return new Date(dateString).toLocaleDateString('ms-MY', { 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric',
            weekday: 'long'
        });
    }

    numberToWords(num) {
        const ones = ['','satu','dua','tiga','empat','lima','enam','tujuh','lapan','sembilan','sepuluh','sebelas','dua belas','tiga belas','empat belas','lima belas','enam belas','tujuh belas','lapan belas','sembilan belas'];
        const tens = (n) => {
            if (n <= 19) return ones[n];
            const t = Math.floor(n / 10); const u = n % 10;
            return (['','','dua','tiga','empat','lima','enam','tujuh','lapan','sembilan'][t] || '') + ' puluh' + (u ? ' ' + ones[u] : '');
        };
        const hundreds = (n) => {
            const h = Math.floor(n / 100); const r = n % 100;
            if (h === 0) return r ? tens(r) : '';
            return (h === 1 ? 'seratus' : ones[h] + ' ratus') + (r ? ' ' + tens(r) : '');
        };
        const chunk = (n) => {
            if (n === 0) return 'kosong';
            if (n < 12) return ones[n];
            if (n < 100) return tens(n);
            return hundreds(n);
        };

        const whole = Math.floor(num);
        const sen = Math.round((num - whole) * 100);
        if (whole === 0 && sen === 0) return 'Kosong ringgit';

        let result = '';
        const m = Math.floor(whole / 1000000);
        const t = Math.floor((whole % 1000000) / 1000);
        const r = whole % 1000;

        if (m) result += (m === 1 ? 'satu' : chunk(m)) + ' juta ';
        if (t) result += (t === 1 ? 'satu' : chunk(t)) + ' ribu ';
        if (r) result += chunk(r) + ' ';
        result = result.trim() || 'kosong';

        let out = result.charAt(0).toUpperCase() + result.slice(1) + ' ringgit';
        if (sen) out += ' ' + chunk(sen) + ' sen';
        return out;
    }

    loadDefaultTerms() {
        const tc = document.getElementById('termsConditions');
        if (tc.value.trim()) return;
        tc.value = CONFIG.DEFAULT_TERMS;
    }

    /* ---------- Validation ---------- */
    validateForm() {
        let ok = true;
        CONFIG.REQUIRED_FIELDS.forEach(id => {
            const el = document.getElementById(id);
            if (!el.value.trim()) { 
                el.classList.add('error'); 
                ok = false; 
            } else {
                el.classList.remove('error');
            }
        });

        let hasItems = false;
        Array.from(this.dom.itemsBody.rows).forEach(row => {
            const desc = row.querySelector('.item-desc')?.value.trim();
            const qty = parseFloat(row.querySelector('.item-qty')?.value) || 0;
            const price = parseFloat(row.querySelector('.item-price')?.value) || 0;
            if (desc && qty > 0 && price >= 0) hasItems = true;
        });
        
        if (!hasItems) { 
            ok = false; 
            this.showToast('Sila masukkan sekurang-kurangnya 1 item yang sah', 'error'); 
        }
        if (!ok && hasItems) {
            this.showToast('Sila lengkapkan semua medan yang diperlukan', 'error');
        }
        return ok;
    }

    /* ---------- Data Serialization ---------- */
    getFormData() {
        const items = [];
        Array.from(this.dom.itemsBody.rows).forEach(row => {
            items.push({
                description: row.querySelector('.item-desc')?.value.trim() || '',
                quantity: parseFloat(row.querySelector('.item-qty')?.value) || 0,
                price: parseFloat(row.querySelector('.item-price')?.value) || 0,
                total: parseFloat(row.dataset.total) || 0
            });
        });
        const strip = (id) => { const el = document.getElementById(id); return el ? el.value.trim() : ''; };
        return {
            companyLogo: this.logoData,
            companyName: strip('companyName'),
            companyAddress: strip('companyAddress'),
            companyPhone: strip('companyPhone'),
            companyEmail: strip('companyEmail'),
            companyWebsite: strip('companyWebsite'),
            companyRegNo: strip('companyRegNo'),
            companyTaxNo: strip('companyTaxNo'),
            customerName: strip('customerName'),
            customerAddress: strip('customerAddress'),
            customerPhone: strip('customerPhone'),
            customerEmail: strip('customerEmail'),
            quotationNumber: strip('quotationNumber'),
            quotationDate: strip('quotationDate'),
            validUntil: strip('validUntil'),
            paymentTerms: strip('paymentTerms'),
            items,
            discountPercent: parseFloat(document.getElementById('discountPercent').value) || 0,
            taxPercent: parseFloat(document.getElementById('taxPercent').value) || CONFIG.DEFAULT_TAX_PERCENT,
            termsConditions: strip('termsConditions'),
            notes: strip('notes'),
            subtotal: parseFloat(this.dom.subtotal.textContent.replace(/[^0-9.]/g, '')) || 0,
            discountAmount: parseFloat(this.dom.discountAmount.textContent.replace(/[^0-9.]/g, '')) || 0,
            taxAmount: parseFloat(this.dom.taxAmount.textContent.replace(/[^0-9.]/g, '')) || 0,
            grandTotal: parseFloat(this.dom.grandTotal.textContent.replace(/[^0-9.]/g, '')) || 0,
            signatures: { 
                company: this.getSignatureData('company'), 
                customer: this.getSignatureData('customer') 
            }
        };
    }

    populateForm(data) {
        const set = (id, val) => { const el = document.getElementById(id); if (el) el.value = val ?? ''; };
        set('companyName', data.companyName); set('companyAddress', data.companyAddress); set('companyPhone', data.companyPhone);
        set('companyEmail', data.companyEmail); set('companyWebsite', data.companyWebsite); set('companyRegNo', data.companyRegNo);
        set('companyTaxNo', data.companyTaxNo); set('customerName', data.customerName); set('customerAddress', data.customerAddress);
        set('customerPhone', data.customerPhone); set('customerEmail', data.customerEmail); set('quotationNumber', data.quotationNumber);
        set('quotationDate', data.quotationDate); set('validUntil', data.validUntil); set('paymentTerms', data.paymentTerms);
        set('discountPercent', data.discountPercent); set('taxPercent', data.taxPercent ?? CONFIG.DEFAULT_TAX_PERCENT); 
        set('termsConditions', data.termsConditions); set('notes', data.notes);

        this.dom.itemsBody.innerHTML = ''; this.itemCounter = 0;
        if (data.items?.length) {
            data.items.forEach(it => {
                this.itemCounter++;
                const row = document.createElement('tr');
                row.id = `item-${this.itemCounter}`;
                // SECURITY FIX: Use DOM methods instead of innerHTML with user data
                const descInput = document.createElement('input');
                descInput.type = 'text';
                descInput.className = 'item-desc';
                descInput.value = it.description ?? '';
                descInput.setAttribute('required', '');
                descInput.setAttribute('aria-label', 'Keterangan item');
                
                const qtyInput = document.createElement('input');
                qtyInput.type = 'number';
                qtyInput.className = 'item-qty';
                qtyInput.value = it.quantity ?? 1;
                qtyInput.min = '1';
                qtyInput.step = '1';
                qtyInput.setAttribute('required', '');
                qtyInput.setAttribute('aria-label', 'Kuantiti item');
                
                const priceInput = document.createElement('input');
                priceInput.type = 'number';
                priceInput.className = 'item-price';
                priceInput.value = it.price ?? 0;
                priceInput.min = '0';
                priceInput.step = '0.01';
                priceInput.setAttribute('required', '');
                priceInput.setAttribute('aria-label', 'Harga seunit item');
                
                const totalSpan = document.createElement('span');
                totalSpan.className = 'item-total';
                totalSpan.textContent = this.formatCurrency(it.total ?? 0);
                
                const deleteBtn = document.createElement('button');
                deleteBtn.type = 'button';
                deleteBtn.className = 'btn btn-sm btn-danger';
                deleteBtn.setAttribute('onclick', 'app.removeItem(this)');
                deleteBtn.setAttribute('aria-label', 'Padam item');
                deleteBtn.innerHTML = '<i data-lucide="trash-2"></i> Padam';
                
                const numCell = document.createElement('td');
                numCell.textContent = this.itemCounter;
                
                const descCell = document.createElement('td');
                descCell.appendChild(descInput);
                
                const qtyCell = document.createElement('td');
                qtyCell.appendChild(qtyInput);
                
                const priceCell = document.createElement('td');
                priceCell.appendChild(priceInput);
                
                const totalCell = document.createElement('td');
                totalCell.appendChild(totalSpan);
                
                const actionCell = document.createElement('td');
                actionCell.appendChild(deleteBtn);
                
                row.appendChild(numCell);
                row.appendChild(descCell);
                row.appendChild(qtyCell);
                row.appendChild(priceCell);
                row.appendChild(totalCell);
                row.appendChild(actionCell);
                
                row.dataset.total = (it.total || 0).toFixed(2);
                this.dom.itemsBody.appendChild(row);
            });
        }
        this.renumberItems(); this.calculateTotals();
        if (window.lucide) lucide.createIcons();
    }

    /**
     * Escape HTML special characters to prevent XSS attacks.
     * @param {string|null|undefined} str - String to escape
     * @returns {string} Escaped HTML-safe string
     */
    _esc(str) {
        return String(str ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#x27;');
    }

    /**
     * Create a DOM element with attributes and children
     * @param {string} tag - HTML tag name
     * @param {Object} [attrs={}] - Attributes to set
     * @param {(Node|string)[]} [children=[]] - Child nodes or text
     * @returns {HTMLElement} Created element
     */
    _createEl(tag, attrs = {}, children = []) {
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

    resetForm() {
        if (!confirm('Padam semua data dan mulakan baharu?')) return;
        document.querySelectorAll('.form-container input:not(#historySearchInline):not(#historySearch), .form-container textarea, .form-container select').forEach(el => {
            if (el.type !== 'button' && el.id !== 'quotationNumber') el.value = '';
        });
        this.dom.itemsBody.innerHTML = ''; this.itemCounter = 0; this.logoData = null;
        this.dom.logoPreview.innerHTML = ''; this.dom.logoInput.value = '';
        this.clearSignature('company'); this.clearSignature('customer');
        this.loadDefaultTerms(); document.getElementById('taxPercent').value = CONFIG.DEFAULT_TAX_PERCENT;
        this.setTodayDates(); this.generateQuotationNumber(); this.addItem();
        this._remove('draft'); this.calculateTotals();
        this.showToast('Borang telah direset', 'success');
    }

    /* ---------- Preview & PDF ---------- */
    generatePreview() {
        if (!this.validateForm()) return;
        const data = this.getFormData();
        this.dom.quotationPreview.innerHTML = this.generateQuotationHTML(data);
        this.dom.previewModal.style.display = 'block'; 
        document.body.style.overflow = 'hidden';
        
        // Focus trap for accessibility
        const focusable = this.dom.previewModal.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
        if (focusable.length) focusable[0].focus();
    }

    closePreview() {
        this.dom.previewModal.style.display = 'none'; 
        document.body.style.overflow = '';
    }

    generateQuotationHTML(data) {
        const esc = this._esc.bind(this);

        // Items rows
        const itemsHTML = data.items.map((it, i) =>
            `<tr>
                <td style="text-align:center;width:8mm">${i + 1}</td>
                <td>${esc(it.description)}</td>
                <td style="text-align:center;width:15mm">${esc(String(it.quantity))}</td>
                <td style="text-align:right;width:25mm">${this.formatCurrency(it.price)}</td>
                <td style="text-align:right;width:25mm;font-weight:600">${this.formatCurrency(it.total)}</td>
            </tr>`
        ).join('');

        // Terms — numbered list
        const termsList = data.termsConditions
            .split('\n').filter(l => l.trim())
            .map((l, i) => `<li>${esc(l.replace(/^\d+\.\s*/, ''))}</li>`).join('');

        // Amount in words
        const amountWords = data.grandTotal > 0
            ? `<p class="quotation-amount-words">Jumlah dalam perkataan: <em>${this.numberToWords(data.grandTotal)} sahaja</em></p>` : '';

        // Signatures
        const makeSig = (imgData, label, sublabel) => `
            <div class="signature-preview-box">
                ${imgData ? `<img class="sig-img" src="${imgData}" alt="${esc(label)}">` : ''}
                <div class="signature-preview-line">
                    <p><strong>${esc(label)}</strong></p>
                    <p>${esc(sublabel)}</p>
                </div>
            </div>`;

        const sigHTML = `<div class="quotation-signature">
            ${makeSig(data.signatures?.company, data.companyName, 'Tandatangan & Cop Rasmi')}
            ${makeSig(data.signatures?.customer, data.customerName, 'Pengesahan Pelanggan')}
        </div>`;

        // Reference row items
        const refItems = [
            { label: 'No. Sebut Harga', value: data.quotationNumber },
            { label: 'Tarikh', value: this.formatDate(data.quotationDate) },
            data.validUntil ? { label: 'Sah Sehingga', value: this.formatDate(data.validUntil) } : null,
            data.paymentTerms ? { label: 'Terma Bayaran', value: data.paymentTerms } : null,
        ].filter(Boolean);

        const refRowHTML = refItems.map(r =>
            `<div class="ref-item"><span class="ref-label">${esc(r.label)}</span><span class="ref-value">${esc(r.value)}</span></div>`
        ).join('');

        return `<div class="quotation-paper" role="document" aria-label="Pratonton sebut harga">

            <!-- Header: Logo + Title -->
            <div class="quotation-header">
                <div class="quotation-logo">
                    ${data.companyLogo ? `<img src="${data.companyLogo}" alt="Logo syarikat">` : ''}
                </div>
                <div class="quotation-title">
                    <h1>SEBUT HARGA</h1>
                    <div class="quotation-meta">
                        ${data.companyName ? `<p style="font-size:8pt;color:#666">${esc(data.companyName)}</p>` : ''}
                    </div>
                </div>
            </div>

            <!-- Reference Info Row -->
            <div class="quotation-ref-row">${refRowHTML}</div>

            <!-- Parties: From / To -->
            <div class="quotation-parties">
                <div class="party-box">
                    <h3>Daripada (From)</h3>
                    <p class="party-name"><strong>${esc(data.companyName)}</strong></p>
                    <p>${esc(data.companyAddress).replace(/\n/g, '<br>')}</p>
                    ${data.companyPhone ? `<p>Tel: ${esc(data.companyPhone)}</p>` : ''}
                    ${data.companyEmail ? `<p>Emel: ${esc(data.companyEmail)}</p>` : ''}
                    ${data.companyWebsite ? `<p>Web: ${esc(data.companyWebsite)}</p>` : ''}
                    ${data.companyRegNo ? `<p>No. Daftar: ${esc(data.companyRegNo)}</p>` : ''}
                    ${data.companyTaxNo ? `<p>No. Cukai: ${esc(data.companyTaxNo)}</p>` : ''}
                </div>
                <div class="party-box">
                    <h3>Kepada (Bill To)</h3>
                    <p class="party-name"><strong>${esc(data.customerName)}</strong></p>
                    <p>${esc(data.customerAddress).replace(/\n/g, '<br>')}</p>
                    ${data.customerPhone ? `<p>Tel: ${esc(data.customerPhone)}</p>` : ''}
                    ${data.customerEmail ? `<p>Emel: ${esc(data.customerEmail)}</p>` : ''}
                </div>
            </div>

            <!-- Items Table -->
            <div class="quotation-items">
                <table>
                    <thead>
                        <tr>
                            <th style="width:8mm;text-align:center">Bil</th>
                            <th>Keterangan / Description</th>
                            <th style="width:15mm;text-align:center">Qty</th>
                            <th style="width:25mm;text-align:right">Harga Seunit</th>
                            <th style="width:25mm;text-align:right">Jumlah (RM)</th>
                        </tr>
                    </thead>
                    <tbody>${itemsHTML}</tbody>
                </table>
            </div>

            <!-- Totals -->
            <div class="quotation-totals">
                <div class="row"><span>Subtotal:</span><span>${this.formatCurrency(data.subtotal)}</span></div>
                ${data.discountPercent > 0 ? `<div class="row"><span>Diskaun (${esc(String(data.discountPercent))}%):</span><span>- ${this.formatCurrency(data.discountAmount)}</span></div>` : ''}
                ${data.taxPercent > 0 ? `<div class="row"><span>SST/Cukai (${esc(String(data.taxPercent))}%):</span><span>${this.formatCurrency(data.taxAmount)}</span></div>` : ''}
                <div class="row total"><span>JUMLAH KESELURUHAN:</span><span>${this.formatCurrency(data.grandTotal)}</span></div>
            </div>
            ${amountWords}

            <!-- Footer: Terms + Notes + Signatures -->
            <div class="quotation-footer">
                ${data.termsConditions ? `<div class="quotation-terms"><h3>Terma &amp; Syarat</h3><ol>${termsList}</ol></div>` : ''}
                ${data.notes ? `<div class="quotation-notes"><h3>Nota Penting:</h3><p>${esc(data.notes).replace(/\n/g, '<br>')}</p></div>` : ''}
                ${sigHTML}
                <div style="text-align:center;margin-top:8mm;font-size:7pt;color:#999;border-top:0.3mm solid #e0e0e0;padding-top:3mm">
                    Dokumen ini dijana secara digital &bull; Quotation Maker Pro v2.1 &bull; Sah tanpa tandatangan basah jika tiada pindaan
                </div>
            </div>
        </div>`;
    }

    async generatePDF() {
        if (this.isProcessing) {
            this.showToast('Sedang memproses, sila tunggu...', 'warning');
            return;
        }

        if (typeof html2pdf === 'undefined') {
            this.showToast('Pustaka PDF belum dimuatkan. Guna butang Cetak.', 'warning');
            return;
        }

        if (!this.validateForm()) return;

        this.isProcessing = true;
        this.showLoading('Sedang menjana PDF...');

        try {
            const data = this.getFormData();

            // Buat elemen tersembunyi dengan HTML & styles terkini
            const container = document.createElement('div');
            container.style.cssText = `
                position: fixed;
                left: -9999px;
                top: 0;
                width: 210mm;
                background: white;
                font-family: Arial, 'Helvetica Neue', sans-serif;
                font-size: 9pt;
                line-height: 1.4;
                color: #1a1a2e;
            `;
            container.innerHTML = this.generateQuotationHTML(data);
            document.body.appendChild(container);

            const el = container.querySelector('.quotation-paper');
            el.style.cssText = `
                background: white;
                padding: 20mm;
                width: 210mm;
                min-height: 297mm;
                margin: 0;
                color: #1a1a2e;
                font-size: 9pt;
                line-height: 1.4;
                font-family: Arial, 'Helvetica Neue', sans-serif;
                box-shadow: none;
            `;

            // Tunggu semua imej load
            await new Promise(resolve => {
                const imgs = el.querySelectorAll('img');
                if (!imgs.length) { resolve(); return; }
                let loaded = 0;
                imgs.forEach(img => {
                    if (img.complete && img.naturalWidth > 0) { loaded++; if (loaded === imgs.length) resolve(); }
                    else { img.onload = img.onerror = () => { loaded++; if (loaded === imgs.length) resolve(); }; }
                });
            });

            const originalImages = el.querySelectorAll('img');
            const opt = {
                margin: [5, 5, 5, 5],
                filename: `Quotation-${data.quotationNumber}.pdf`,
                image: { type: 'jpeg', quality: 0.98 },
                html2canvas: {
                    scale: 2,
                    useCORS: true,
                    allowTaint: true,
                    logging: false,
                    backgroundColor: '#ffffff',
                    onclone: (clonedDoc) => {
                        const clonedPaper = clonedDoc.querySelector('.quotation-paper');
                        if (clonedPaper) {
                            clonedPaper.style.padding = '15mm';
                            clonedPaper.style.boxShadow = 'none';
                        }
                        const clonedImages = clonedDoc.querySelectorAll('.quotation-paper img');
                        clonedImages.forEach((clonedImg, i) => {
                            const original = originalImages[i];
                            if (!original || !original.complete || original.naturalWidth === 0) return;
                            try {
                                const canvas = clonedDoc.createElement('canvas');
                                canvas.width = original.naturalWidth;
                                canvas.height = original.naturalHeight;
                                const ctx = canvas.getContext('2d');
                                ctx.drawImage(original, 0, 0);
                                canvas.style.width = (original.offsetWidth || original.width) + 'px';
                                canvas.style.height = (original.offsetHeight || original.height) + 'px';
                                canvas.className = original.className;
                                if (clonedImg.parentNode) clonedImg.parentNode.replaceChild(canvas, clonedImg);
                            } catch (e) { console.warn('onclone image draw failed:', e); }
                        });
                    }
                },
                jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
            };

            await html2pdf().set(opt).from(el).save();
            this.showToast('PDF berjaya dimuat turun!', 'success');
        } catch (e) {
            console.error('PDF generation error:', e);
            this.showToast('Gagal menjana PDF: ' + e.message, 'error');
        } finally {
            // Buang container sementara
            const container = document.querySelector('div[style*="-9999px"]');
            if (container) container.remove();
            this.hideLoading();
            this.isProcessing = false;
        }
    }

    _waitForImages() {
        const el = document.querySelector('.quotation-paper');
        if (!el) return Promise.resolve();
        const images = el.querySelectorAll('img');
        if (!images.length) return Promise.resolve();
        return Promise.all(Array.from(images).map(img => {
            if (img.complete && img.naturalWidth > 0) return Promise.resolve();
            return new Promise(resolve => {
                img.onload = resolve;
                img.onerror = resolve;
            });
        }));
    }

    printQuotation() {
        if (!this.validateForm()) return;
        const data = this.getFormData();
        const html = this.generateQuotationHTML(data);

        // Ambil semua styles dari halaman semasa
        const styles = Array.from(document.styleSheets)
            .map(sheet => {
                try {
                    return Array.from(sheet.cssRules || []).map(r => r.cssText).join('\n');
                } catch (e) {
                    // Cross-origin stylesheet — gunakan link tag
                    return sheet.href ? `@import url('${sheet.href}');` : '';
                }
            }).join('\n');

        const printWindow = window.open('', '_blank', 'width=900,height=700,scrollbars=yes');
        if (!printWindow) {
            this.showToast('Pop-up disekat. Sila benarkan pop-up untuk cetak.', 'error');
            return;
        }

        printWindow.document.write(`<!DOCTYPE html>
<html lang="ms">
<head>
    <meta charset="UTF-8">
    <title>Sebut Harga - ${data.quotationNumber}</title>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
    <style>
        /* Reset & base */
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { background: white; font-family: 'Arial', 'Helvetica Neue', sans-serif; }

        /* Force colors to print */
        * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }

        /* A4 paper styles */
        .quotation-paper {
            background: white;
            padding: 20mm;
            width: 210mm;
            max-width: 210mm;
            min-height: 297mm;
            margin: 0 auto;
            color: #1a1a2e;
            font-size: 9pt;
            line-height: 1.4;
        }
        @media print {
            @page { size: A4 portrait; margin: 0; }
            body { margin: 0; }
            .quotation-paper { padding: 15mm; box-shadow: none; }
        }

        /* Header */
        .quotation-header { display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:5mm; border-bottom:0.5mm solid #1a1a2e; padding-bottom:4mm; gap:10mm; }
        .quotation-logo { max-width:45mm; max-height:18mm; flex-shrink:0; }
        .quotation-logo img { max-width:100%; max-height:18mm; object-fit:contain; }
        .quotation-title { text-align:right; }
        .quotation-title h1 { color:#1a1a2e; font-size:18pt; font-weight:700; margin-bottom:2mm; letter-spacing:0.08em; text-transform:uppercase; }
        .quotation-meta { color:#444; font-size:8.5pt; line-height:1.5; }
        .quotation-meta p { margin:0.5mm 0; }

        /* Reference row */
        .quotation-ref-row { display:flex; gap:5mm; margin-bottom:5mm; background:#f0f4f8; padding:2.5mm 4mm; border-radius:1mm; border:0.3mm solid #d1d9e0; }
        .ref-item { flex:1; }
        .ref-label { font-size:6.5pt; font-weight:700; text-transform:uppercase; color:#666; letter-spacing:0.06em; display:block; margin-bottom:0.5mm; }
        .ref-value { font-size:8.5pt; font-weight:600; color:#1a1a2e; }

        /* Parties */
        .quotation-parties { display:grid; grid-template-columns:1fr 1fr; gap:5mm; margin-bottom:5mm; }
        .party-box { background:#f7f9fc; padding:3mm 4mm; border-radius:1mm; border:1px solid #dde3ea; border-top:0.8mm solid #1a1a2e; }
        .party-box h3 { color:#1a1a2e; margin-bottom:2mm; font-size:7pt; font-weight:700; text-transform:uppercase; letter-spacing:0.08em; border-bottom:0.3mm solid #ccd3dd; padding-bottom:1mm; }
        .party-name { font-size:9pt; font-weight:600; color:#1a1a2e; margin-bottom:1mm; }
        .party-box p { margin:0.4mm 0; color:#444; line-height:1.4; font-size:8pt; }

        /* Items table */
        .quotation-items { margin-bottom:4mm; }
        .quotation-items table { width:100%; border-collapse:collapse; font-size:8.5pt; }
        .quotation-items th { background:#1a1a2e !important; color:white !important; padding:2mm 3mm; text-align:left; font-weight:600; font-size:7.5pt; text-transform:uppercase; letter-spacing:0.04em; white-space:nowrap; }
        .quotation-items td { padding:2mm 3mm; border-bottom:0.3mm solid #e8ecf0; vertical-align:top; color:#333; }
        .quotation-items tbody tr:nth-child(even) { background:#f8fafc; }
        .quotation-items tbody tr:last-child td { border-bottom:0.5mm solid #1a1a2e; }

        /* Totals */
        .quotation-totals { margin-left:auto; width:65mm; margin-bottom:5mm; border:0.3mm solid #d1d9e0; border-radius:1mm; overflow:hidden; }
        .quotation-totals .row { display:flex; justify-content:space-between; align-items:center; padding:1.5mm 3mm; border-bottom:0.3mm solid #e8ecf0; font-size:8pt; color:#333; }
        .quotation-totals .row:last-child { border-bottom:none; }
        .quotation-totals .row.total { background:#1a1a2e !important; color:white !important; font-size:9.5pt; font-weight:700; padding:2.5mm 3mm; }
        .quotation-totals .row span:last-child { font-weight:600; text-align:right; }

        /* Amount in words */
        .quotation-amount-words { font-size:7.5pt; font-style:italic; color:#555; text-align:right; margin-bottom:4mm; padding:1.5mm 3mm; background:#f7f9fc; border-radius:1mm; border-left:0.8mm solid #1a1a2e; }

        /* Footer */
        .quotation-footer { margin-top:5mm; padding-top:3mm; border-top:0.3mm solid #d1d9e0; }
        .quotation-terms { margin-bottom:4mm; }
        .quotation-terms h3 { color:#1a1a2e; margin-bottom:2mm; font-size:7.5pt; font-weight:700; text-transform:uppercase; letter-spacing:0.05em; }
        .quotation-terms ol { margin-left:5mm; color:#444; font-size:7.5pt; line-height:1.5; }
        .quotation-terms li { margin-bottom:0.5mm; }
        .quotation-notes { background:#fffbeb; padding:2.5mm 3mm; border-radius:1mm; border-left:0.8mm solid #d97706; margin-bottom:4mm; }
        .quotation-notes h3 { color:#92400e; margin-bottom:1.5mm; font-size:7.5pt; font-weight:700; }
        .quotation-notes p { color:#78350f; margin:0; font-size:7.5pt; line-height:1.4; }

        /* Signature */
        .quotation-signature { margin-top:8mm; display:grid; grid-template-columns:1fr 1fr; gap:10mm; }
        .signature-preview-box { text-align:center; }
        .signature-preview-line { border-top:0.3mm solid #333; margin-top:15mm; padding-top:2mm; font-size:7.5pt; color:#333; text-align:left; }
        .signature-preview-line p { margin:0.3mm 0; }
        .sig-img { max-height:15mm; max-width:40mm; display:block; margin:0 auto 2mm; }

        /* party-name for p tags */
        p.party-name { font-size:9pt; font-weight:600; }
    </style>
</head>
<body>
    ${html}
    <script>
        window.onload = function() {
            // Tunggu imej load
            var images = document.querySelectorAll('img');
            var loaded = 0;
            if (images.length === 0) {
                window.print();
                return;
            }
            images.forEach(function(img) {
                if (img.complete) {
                    loaded++;
                    if (loaded === images.length) window.print();
                } else {
                    img.onload = img.onerror = function() {
                        loaded++;
                        if (loaded === images.length) window.print();
                    };
                }
            });
        };
    <\/script>
</body>
</html>`);
        printWindow.document.close();
    }

    /* ---------- Save / Load ---------- */
    saveQuotation() {
        if (this.isProcessing) return;
        if (!this.validateForm()) return;
        const data = this.getFormData();
        this.saveToHistory(data); 
        this.downloadJSON(data);
        this.showToast('Sebut harga disimpan ke sejarah & dimuat turun!', 'success');
    }

    downloadJSON(data) {
        try {
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a'); 
            a.href = url; 
            a.download = `quotation-${data.quotationNumber}.json`; 
            a.click();
            URL.revokeObjectURL(url);
        } catch (e) {
            console.error('Download error:', e);
            this.showToast('Gagal memuat turun fail', 'error');
        }
    }

    loadQuotationFile() {
        const input = document.createElement('input'); 
        input.type = 'file'; 
        input.accept = '.json,application/json';
        input.onchange = (e) => {
            const file = e.target.files[0]; 
            if (!file) return;
            
            if (file.size > 1024 * 1024) {
                this.showToast('Saiz fail terlalu besar (max 1MB)', 'error');
                return;
            }
            
            const rd = new FileReader();
            rd.onload = (ev) => {
                try {
                    const data = JSON.parse(ev.target.result);
                    if (!data.quotationNumber || !data.items) {
                        throw new Error('Invalid quotation format');
                    }
                    this.populateForm(data);
                    if (data.companyLogo) { 
                        this.logoData = data.companyLogo; 
                        this.dom.logoPreview.innerHTML = `<img src="${data.companyLogo}" alt="Logo">`; 
                    }
                    if (data.signatures?.company) this._drawSignatureImage('company', data.signatures.company);
                    if (data.signatures?.customer) this._drawSignatureImage('customer', data.signatures.customer);
                    this.saveDraft(); 
                    this.showToast('Sebut harga berjaya dimuatkan!', 'success');
                } catch (err) { 
                    console.error('Load error:', err); 
                    this.showToast('Ralat: Fail tidak sah atau rosak', 'error'); 
                }
            };
            rd.onerror = () => {
                console.error('File read error:', rd.error);
                this.showToast('Ralat membaca fail', 'error');
            };
            rd.readAsText(file);
        };
        input.click();
    }

    /* ---------- Company Templates ---------- */
    saveCompanyTemplate() {
        const name = document.getElementById('companyName').value.trim();
        if (!name) { 
            this.showToast('Sila isi nama syarikat dahulu', 'error'); 
            return; 
        }
        const templates = this._get('company_templates', []);
        const idx = templates.findIndex(t => t.name === name);
        const payload = { 
            name, 
            companyName: name, 
            companyAddress: document.getElementById('companyAddress').value, 
            companyPhone: document.getElementById('companyPhone').value, 
            companyEmail: document.getElementById('companyEmail').value, 
            companyWebsite: document.getElementById('companyWebsite').value, 
            companyRegNo: document.getElementById('companyRegNo').value, 
            companyTaxNo: document.getElementById('companyTaxNo').value, 
            companyLogo: this.logoData 
        };
        if (idx >= 0) { 
            templates[idx] = payload; 
            this.showToast('Template dikemaskini!', 'success'); 
        } else { 
            templates.push(payload); 
            this.showToast('Template disimpan!', 'success'); 
        }
        this._set('company_templates', templates); 
        this.populateCompanyTemplateSelect();
    }

    loadCompanyTemplate(value) {
        if (!value) return;
        const templates = this._get('company_templates', []);
        const t = templates.find(x => x.name === value); 
        if (!t) return;
        const set = (id, val) => { const el = document.getElementById(id); if (el) el.value = val ?? ''; };
        set('companyName', t.companyName); set('companyAddress', t.companyAddress); set('companyPhone', t.companyPhone);
        set('companyEmail', t.companyEmail); set('companyWebsite', t.companyWebsite); set('companyRegNo', t.companyRegNo); 
        set('companyTaxNo', t.companyTaxNo);
        if (t.companyLogo) { 
            this.logoData = t.companyLogo; 
            this.dom.logoPreview.innerHTML = `<img src="${t.companyLogo}" alt="Logo">`; 
        }
        this.saveDraft(); 
        this.showToast('Template syarikat dimuatkan', 'success');
    }

    deleteCompanyTemplate() {
        const sel = this.dom.companyTemplate; 
        const name = sel.value;
        if (!name) { 
            this.showToast('Pilih template untuk dipadam', 'warning'); 
            return; 
        }
        if (!confirm(`Padam template "${name}"?`)) return;
        let templates = this._get('company_templates', []);
        templates = templates.filter(t => t.name !== name);
        this._set('company_templates', templates); 
        this.populateCompanyTemplateSelect(); 
        sel.value = '';
        this.showToast('Template dipadam', 'success');
    }

    populateCompanyTemplateSelect() {
        const templates = this._get('company_templates', []);
        this.dom.companyTemplate.innerHTML = '<option value="">Template syarikat...</option>' + 
            templates.map(t => `<option value="${this._esc(t.name)}">${this._esc(t.name)}</option>`).join('');
    }

    /* ---------- History ---------- */
    saveToHistory(data) {
        const history = this._get('history', []);
        const existing = history.find(h => h.quotationNumber === data.quotationNumber);
        const entry = { 
            id: existing ? existing.id : Date.now(), 
            quotationNumber: data.quotationNumber, 
            customerName: data.customerName, 
            companyName: data.companyName, 
            grandTotal: data.grandTotal, 
            createdAt: existing ? existing.createdAt : new Date().toISOString(), 
            updatedAt: new Date().toISOString(), 
            data 
        };
        if (existing) { 
            const idx = history.indexOf(existing); 
            history[idx] = entry; 
        } else { 
            history.unshift(entry); 
        }
        if (history.length > CONFIG.MAX_HISTORY) history.length = CONFIG.MAX_HISTORY;
        this._set('history', history); 
        this.renderHistory();
    }

    renderHistory(filter = '') {
        let history = this._get('history', []);
        const q = filter.toLowerCase();
        if (q) { 
            history = history.filter(h => 
                (h.quotationNumber || '').toLowerCase().includes(q) || 
                (h.customerName || '').toLowerCase().includes(q) || 
                (h.companyName || '').toLowerCase().includes(q)
            ); 
        }

        const build = (list) => {
            if (!list.length) return `<div class="history-empty" role="status">Tiada sebut harga tersimpan.<br>Simpan sebut harga untuk melihat senarai di sini.</div>`;
            return list.map(h => `<div class="history-card" data-id="${h.id}" role="button" tabindex="0" aria-label="Muat sebut harga ${h.quotationNumber}">
                <div class="history-card-title">${this._esc(h.quotationNumber)} – ${this._esc(h.customerName || 'Tanpa Nama')}</div>
                <div class="history-card-meta">${this._esc(h.companyName || '')} • ${new Date(h.updatedAt).toLocaleDateString('ms-MY')}</div>
                <div class="history-card-total">${this.formatCurrency(h.grandTotal || 0)}</div>
                <div class="history-card-actions">
                    <button onclick="event.stopPropagation();app.loadHistory(${h.id})" title="Muat" aria-label="Muat sebut harga"><i data-lucide="download"></i> Muat</button>
                    <button onclick="event.stopPropagation();app.duplicateHistory(${h.id})" title="Salin" aria-label="Salin sebut harga"><i data-lucide="copy"></i> Salin</button>
                    <button onclick="event.stopPropagation();app.deleteHistory(${h.id})" title="Padam" aria-label="Padam sebut harga"><i data-lucide="trash-2"></i> Padam</button>
                </div>
            </div>`).join('');
        };

        const html = build(history);
        this.dom.historyList.innerHTML = html;
        if (this.dom.historyListInline) this.dom.historyListInline.innerHTML = html;
        if (window.lucide) lucide.createIcons();
        
        // Add keyboard support for history cards
        document.querySelectorAll('.history-card').forEach(card => {
            card.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    this.loadHistory(parseInt(card.dataset.id));
                }
            });
        });
    }

    filterHistory(query) { this.renderHistory(query); }

    loadHistory(id) {
        const history = this._get('history', []);
        const entry = history.find(h => h.id === id); 
        if (!entry) return;
        this.populateForm(entry.data);
        if (entry.data.companyLogo) { 
            this.logoData = entry.data.companyLogo; 
            this.dom.logoPreview.innerHTML = `<img src="${entry.data.companyLogo}" alt="Logo">`; 
        }
        if (entry.data.signatures?.company) this._drawSignatureImage('company', entry.data.signatures.company);
        if (entry.data.signatures?.customer) this._drawSignatureImage('customer', entry.data.signatures.customer);
        this.saveDraft(); 
        this.showToast('Sebut harga dimuatkan dari sejarah', 'success'); 
        this.toggleSidebar();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    duplicateHistory(id) {
        const history = this._get('history', []);
        const entry = history.find(h => h.id === id); 
        if (!entry) return;
        const data = JSON.parse(JSON.stringify(entry.data));
        this.populateForm(data); 
        this.logoData = data.companyLogo || null;
        if (this.logoData) this.dom.logoPreview.innerHTML = `<img src="${this.logoData}" alt="Logo">`;
        this.generateQuotationNumber(); 
        this.saveDraft();
        this.showToast('Sebut harga disalin. Nombor baharu dijana.', 'success'); 
        this.toggleSidebar();
    }

    deleteHistory(id) {
        if (!confirm('Padam sebut harga ini dari sejarah?')) return;
        let history = this._get('history', []);
        history = history.filter(h => h.id !== id);
        this._set('history', history); 
        this.renderHistory();
        this.showToast('Sebut harga dipadam dari sejarah', 'success');
    }

    /* ---------- Sidebar ---------- */
    toggleSidebar() {
        const sb = this.dom.sidebar; 
        sb.classList.toggle('open');
        let overlay = document.getElementById('sidebarOverlay');
        if (sb.classList.contains('open')) {
            if (!overlay) { 
                overlay = document.createElement('div'); 
                overlay.id = 'sidebarOverlay'; 
                overlay.className = 'sidebar-overlay'; 
                overlay.onclick = () => this.toggleSidebar(); 
                overlay.setAttribute('aria-hidden', 'true');
                document.body.appendChild(overlay); 
            }
            overlay.classList.add('show');
        } else if (overlay) { 
            overlay.classList.remove('show'); 
        }
    }

    /* ---------- UX Utilities ---------- */
    showToast(message, type = 'info') {
        let container = document.querySelector('.toast-container');
        if (!container) { 
            container = document.createElement('div'); 
            container.className = 'toast-container'; 
            container.setAttribute('role', 'alert');
            container.setAttribute('aria-live', 'polite');
            document.body.appendChild(container); 
        }
        const toast = document.createElement('div'); 
        toast.className = `toast ${type}`; 
        toast.textContent = message;
        toast.setAttribute('role', 'status');
        container.appendChild(toast);
        setTimeout(() => { 
            toast.style.opacity = '0'; 
            toast.style.transform = 'translateX(100%)'; 
        }, CONFIG.TOAST_DURATION);
        setTimeout(() => toast.remove(), CONFIG.TOAST_REMOVE_DELAY);
    }

    showLoading(text = 'Sedang memproses...') { 
        this.dom.loading.querySelector('p').textContent = text; 
        this.dom.loading.classList.add('show'); 
    }
    
    hideLoading() { 
        this.dom.loading.classList.remove('show'); 
    }

    /* ---------- Keyboard Shortcuts ---------- */
    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Don't trigger shortcuts when typing in inputs
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') {
                return;
            }
            
            if (e.ctrlKey && e.key.toLowerCase() === 's') { 
                e.preventDefault(); 
                this.saveQuotation(); 
            }
            if (e.ctrlKey && e.key.toLowerCase() === 'p') { 
                e.preventDefault(); 
                this.printQuotation(); 
            }
            if (e.key === 'Escape') { 
                this.closePreview(); 
                if (this.dom.sidebar.classList.contains('open')) this.toggleSidebar(); 
            }
        });
    }
}

// Initialize app when DOM is ready
var app = new QuotationApp();
