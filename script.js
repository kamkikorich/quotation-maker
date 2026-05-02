// Global Variables
let companyLogoData = null;
let itemCounter = 0;

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    // Set default date to today
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('quotationDate').value = today;
    
    // Set default validity (30 days from today)
    const validDate = new Date();
    validDate.setDate(validDate.getDate() + 30);
    document.getElementById('validUntil').value = validDate.toISOString().split('T')[0];
    
    // Generate quotation number
    document.getElementById('quotationNumber').value = generateQuotationNumber();
    
    // Load default terms
    loadDefaultTerms();
    
    // Add first item row
    addItem();
    
    // Setup logo preview
    setupLogoUpload();
});

// Generate Quotation Number
function generateQuotationNumber() {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `QT-${year}${month}-${random}`;
}

// Setup Logo Upload
function setupLogoUpload() {
    const logoInput = document.getElementById('companyLogo');
    logoInput.addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(event) {
                companyLogoData = event.target.result;
                const preview = document.getElementById('logoPreview');
                preview.innerHTML = `<img src="${companyLogoData}" alt="Logo Syarikat">`;
            };
            reader.readAsDataURL(file);
        }
    });
}

// Add Item Row
function addItem() {
    itemCounter++;
    const tbody = document.getElementById('itemsBody');
    const row = document.createElement('tr');
    row.id = `item-${itemCounter}`;
    row.innerHTML = `
        <td>${itemCounter}</td>
        <td>
            <input type="text" class="item-description" placeholder="Nama produk / perkhidmatan" required>
        </td>
        <td>
            <input type="number" class="item-quantity" value="1" min="1" step="1" onchange="calculateItemTotal(this)" required>
        </td>
        <td>
            <input type="number" class="item-price" value="0" min="0" step="0.01" onchange="calculateItemTotal(this)" required>
        </td>
        <td>
            <span class="item-total">RM 0.00</span>
        </td>
        <td>
            <button type="button" class="btn btn-danger" onclick="removeItem(this)"><i data-lucide="trash-2"></i> Padam</button>
        </td>
    `;
    tbody.appendChild(row);
    if (window.lucide) {
        lucide.createIcons();
    }
}

// Remove Item Row
function removeItem(button) {
    const row = button.closest('tr');
    const tbody = document.getElementById('itemsBody');
    
    // Don't remove if it's the last item
    if (tbody.rows.length > 1) {
        row.remove();
        renumberItems();
        calculateTotals();
    } else {
        showToast('Mesti ada sekurang-kurangnya 1 item', 'error');
    }
}

// Renumber Items
function renumberItems() {
    const tbody = document.getElementById('itemsBody');
    Array.from(tbody.rows).forEach((row, index) => {
        row.cells[0].textContent = index + 1;
    });
}

// Calculate Item Total
function calculateItemTotal(input) {
    const row = input.closest('tr');
    const quantity = parseFloat(row.querySelector('.item-quantity').value) || 0;
    const price = parseFloat(row.querySelector('.item-price').value) || 0;
    const total = quantity * price;
    
    row.querySelector('.item-total').textContent = formatCurrency(total);
    row.dataset.total = total;
    
    calculateTotals();
}

// Calculate Totals
function calculateTotals() {
    let subtotal = 0;
    
    // Sum all item totals
    const tbody = document.getElementById('itemsBody');
    Array.from(tbody.rows).forEach(row => {
        subtotal += parseFloat(row.dataset.total) || 0;
    });
    
    // Get discount and tax percentages
    const discountPercent = parseFloat(document.getElementById('discountPercent').value) || 0;
    const taxPercent = parseFloat(document.getElementById('taxPercent').value) || 0;
    
    // Calculate discount
    const discountAmount = subtotal * (discountPercent / 100);
    const afterDiscount = subtotal - discountAmount;
    
    // Calculate tax
    const taxAmount = afterDiscount * (taxPercent / 100);
    
    // Calculate grand total
    const grandTotal = afterDiscount + taxAmount;
    
    // Update display
    document.getElementById('subtotal').textContent = formatCurrency(subtotal);
    document.getElementById('discountAmount').textContent = formatCurrency(discountAmount);
    document.getElementById('taxAmount').textContent = formatCurrency(taxAmount);
    document.getElementById('grandTotal').textContent = formatCurrency(grandTotal);
}

// Format Currency
function formatCurrency(amount) {
    return `RM ${amount.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}`;
}

// Load Default Terms
function loadDefaultTerms() {
    const defaultTerms = `1. Harga yang dinyatakan adalah sah sehingga tarikh luput sebut harga.
2. Pembayaran hendaklah dibuat dalam tempoh 14 hari dari tarikh invois.
3. Barang yang telah dibeli tidak boleh dipulangkan atau ditukar.
4. Masa penghantaran: 7-14 hari bekerja selepas pengesahan pesanan.
5. Harga tidak termasuk penghantaran melainkan dinyatakan sebaliknya.
6. Syarikat berhak membatalkan pesanan jika pembayaran tidak diterima.`;
    
    document.getElementById('termsConditions').value = defaultTerms;
}

// Generate Preview
function generatePreview() {
    // Validate form
    if (!validateForm()) {
        return;
    }
    
    // Get all values
    const data = getFormData();
    
    // Generate preview HTML
    const previewHTML = generateQuotationHTML(data);
    
    // Display in modal
    document.getElementById('quotationPreview').innerHTML = previewHTML;
    document.getElementById('previewModal').style.display = 'block';
}

// Close Preview
function closePreview() {
    document.getElementById('previewModal').style.display = 'none';
}

// Validate Form
function validateForm() {
    const requiredFields = [
        'companyName',
        'companyAddress',
        'customerName',
        'customerAddress',
        'quotationNumber',
        'quotationDate'
    ];
    
    let isValid = true;
    
    requiredFields.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (!field.value.trim()) {
            field.style.borderColor = '#dc3545';
            isValid = false;
        } else {
            field.style.borderColor = '#e0e0e0';
        }
    });
    
    if (!isValid) {
        showToast('Sila lengkapkan semua medan yang diperlukan', 'error');
    }
    
    // Check items
    const tbody = document.getElementById('itemsBody');
    let hasValidItems = false;
    Array.from(tbody.rows).forEach(row => {
        const desc = row.querySelector('.item-description').value.trim();
        const qty = parseFloat(row.querySelector('.item-quantity').value);
        const price = parseFloat(row.querySelector('.item-price').value);
        
        if (desc && qty > 0 && price >= 0) {
            hasValidItems = true;
        }
    });
    
    if (!hasValidItems) {
        showToast('Sila masukkan sekurang-kurangnya 1 item yang sah', 'error');
        isValid = false;
    }
    
    return isValid;
}

// Get Form Data
function getFormData() {
    const items = [];
    const tbody = document.getElementById('itemsBody');
    Array.from(tbody.rows).forEach(row => {
        items.push({
            description: row.querySelector('.item-description').value.trim(),
            quantity: parseFloat(row.querySelector('.item-quantity').value),
            price: parseFloat(row.querySelector('.item-price').value),
            total: parseFloat(row.dataset.total) || 0
        });
    });
    
    return {
        companyLogo: companyLogoData,
        companyName: document.getElementById('companyName').value.trim(),
        companyAddress: document.getElementById('companyAddress').value.trim(),
        companyPhone: document.getElementById('companyPhone').value.trim(),
        companyEmail: document.getElementById('companyEmail').value.trim(),
        companyWebsite: document.getElementById('companyWebsite').value.trim(),
        companyRegNo: document.getElementById('companyRegNo').value.trim(),
        companyTaxNo: document.getElementById('companyTaxNo').value.trim(),
        customerName: document.getElementById('customerName').value.trim(),
        customerAddress: document.getElementById('customerAddress').value.trim(),
        customerPhone: document.getElementById('customerPhone').value.trim(),
        customerEmail: document.getElementById('customerEmail').value.trim(),
        quotationNumber: document.getElementById('quotationNumber').value.trim(),
        quotationDate: document.getElementById('quotationDate').value,
        validUntil: document.getElementById('validUntil').value,
        paymentTerms: document.getElementById('paymentTerms').value,
        items: items,
        subtotal: parseFloat(document.getElementById('subtotal').textContent.replace(/[^0-9.]/g, '')),
        discountPercent: parseFloat(document.getElementById('discountPercent').value) || 0,
        discountAmount: parseFloat(document.getElementById('discountAmount').textContent.replace(/[^0-9.]/g, '')),
        taxPercent: parseFloat(document.getElementById('taxPercent').value) || 0,
        taxAmount: parseFloat(document.getElementById('taxAmount').textContent.replace(/[^0-9.]/g, '')),
        grandTotal: parseFloat(document.getElementById('grandTotal').textContent.replace(/[^0-9.]/g, '')),
        termsConditions: document.getElementById('termsConditions').value.trim(),
        notes: document.getElementById('notes').value.trim()
    };
}

// Generate Quotation HTML
function generateQuotationHTML(data) {
    const itemsHTML = data.items.map((item, index) => `
        <tr>
            <td>${index + 1}</td>
            <td>${item.description}</td>
            <td style="text-align: center;">${item.quantity}</td>
            <td style="text-align: right;">${formatCurrency(item.price)}</td>
            <td style="text-align: right;">${formatCurrency(item.total)}</td>
        </tr>
    `).join('');
    
    const termsHTML = data.termsConditions.split('\n').map(term => `<li>${term}</li>`).join('');
    
    return `
        <div class="quotation-paper">
            <div class="quotation-header">
                ${data.companyLogo ? `
                    <div class="quotation-logo">
                        <img src="${data.companyLogo}" alt="Logo Syarikat">
                    </div>
                ` : '<div></div>'}
                <div class="quotation-title">
                    <h1>SEBUT HARGA</h1>
                    <div class="quotation-meta">
                        <p><strong>No. Sebut Harga:</strong> ${data.quotationNumber}</p>
                        <p><strong>Tarikh:</strong> ${formatDate(data.quotationDate)}</p>
                        ${data.validUntil ? `<p><strong>Sah Sehingga:</strong> ${formatDate(data.validUntil)}</p>` : ''}
                    </div>
                </div>
            </div>
            
            <div class="quotation-parties">
                <div class="party-box">
                    <h3>DARIPADA:</h3>
                    <p><strong>${data.companyName}</strong></p>
                    <p>${data.companyAddress.replace(/\n/g, '<br>')}</p>
                    ${data.companyPhone ? `<p>Tel: ${data.companyPhone}</p>` : ''}
                    ${data.companyEmail ? `<p>Emel: ${data.companyEmail}</p>` : ''}
                    ${data.companyWebsite ? `<p>Web: ${data.companyWebsite}</p>` : ''}
                    ${data.companyRegNo ? `<p>No. Pendaftaran: ${data.companyRegNo}</p>` : ''}
                    ${data.companyTaxNo ? `<p>No. Cukai: ${data.companyTaxNo}</p>` : ''}
                </div>
                <div class="party-box">
                    <h3>KEPADA:</h3>
                    <p><strong>${data.customerName}</strong></p>
                    <p>${data.customerAddress.replace(/\n/g, '<br>')}</p>
                    ${data.customerPhone ? `<p>Tel: ${data.customerPhone}</p>` : ''}
                    ${data.customerEmail ? `<p>Emel: ${data.customerEmail}</p>` : ''}
                </div>
            </div>
            
            ${data.paymentTerms ? `<p style="margin-bottom: 20px;"><strong>Terma Pembayaran:</strong> ${data.paymentTerms}</p>` : ''}
            
            <div class="quotation-items">
                <table>
                    <thead>
                        <tr>
                            <th width="5%">Bil</th>
                            <th width="40%">Keterangan</th>
                            <th width="10%" style="text-align: center;">Kuantiti</th>
                            <th width="20%" style="text-align: right;">Harga Seunit (RM)</th>
                            <th width="25%" style="text-align: right;">Jumlah (RM)</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${itemsHTML}
                    </tbody>
                </table>
            </div>
            
            <div class="quotation-totals">
                <div class="row">
                    <span>Subtotal:</span>
                    <span>${formatCurrency(data.subtotal)}</span>
                </div>
                ${data.discountPercent > 0 ? `
                    <div class="row">
                        <span>Diskaun (${data.discountPercent}%):</span>
                        <span>${formatCurrency(data.discountAmount)}</span>
                    </div>
                ` : ''}
                ${data.taxPercent > 0 ? `
                    <div class="row">
                        <span>Cukai (${data.taxPercent}%):</span>
                        <span>${formatCurrency(data.taxAmount)}</span>
                    </div>
                ` : ''}
                <div class="row total">
                    <span>Jumlah Keseluruhan:</span>
                    <span>${formatCurrency(data.grandTotal)}</span>
                </div>
            </div>
            
            <div class="quotation-footer">
                ${data.termsConditions ? `
                    <div class="quotation-terms">
                        <h3>Terma & Syarat:</h3>
                        <ul>
                            ${termsHTML}
                        </ul>
                    </div>
                ` : ''}
                
                ${data.notes ? `
                    <div class="quotation-notes">
                        <h3>Nota:</h3>
                        <p>${data.notes}</p>
                    </div>
                ` : ''}
                
                <div class="quotation-signature">
                    <div class="signature-box">
                        <div class="signature-line">
                            <p><strong>${data.companyName}</strong></p>
                            <p>Tandatangan & Cop Rasmi</p>
                        </div>
                    </div>
                    <div class="signature-box">
                        <div class="signature-line">
                            <p><strong>${data.customerName}</strong></p>
                            <p>Pengesahan Pelanggan</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
}

// Format Date
function formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return date.toLocaleDateString('ms-MY', options);
}

// Generate PDF
function generatePDF() {
    const data = getFormData();
    const previewContent = document.getElementById('quotationPreview').innerHTML;
    
    if (!previewContent) {
        generatePreview();
    }
    
    // Create a new window for PDF
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>Sebut Harga ${data.quotationNumber}</title>
            <style>
                ${document.querySelector('style').innerHTML}
                body { background: white; padding: 0; }
                .quotation-paper { box-shadow: none; border: none; padding: 30px; }
            </style>
        </head>
        <body>
            ${previewContent || generateQuotationHTML(data)}
        </body>
        </html>
    `);
    printWindow.document.close();
    
    // Wait for content to load then print
    setTimeout(() => {
        printWindow.print();
    }, 500);
}

// Print Quotation
function printQuotation() {
    generatePreview();
    setTimeout(() => {
        generatePDF();
    }, 300);
}

// Save Quotation
function saveQuotation() {
    if (!validateForm()) {
        return;
    }
    
    const data = getFormData();
    const filename = `quotation-${data.quotationNumber}.json`;
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    
    URL.revokeObjectURL(url);
    showToast('Sebut harga berjaya disimpan!', 'success');
}

// Load Quotation
function loadQuotation() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    
    input.onchange = function(e) {
        const file = e.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = function(event) {
            try {
                const data = JSON.parse(event.target.result);
                loadQuotationData(data);
                showToast('Sebut harga berjaya dimuatkan!', 'success');
            } catch (error) {
                showToast('Ralat: Fail tidak sah', 'error');
            }
        };
        reader.readAsText(file);
    };
    
    input.click();
}

// Load Quotation Data
function loadQuotationData(data) {
    // Clear existing items
    const tbody = document.getElementById('itemsBody');
    tbody.innerHTML = '';
    itemCounter = 0;
    
    // Load company info
    document.getElementById('companyName').value = data.companyName || '';
    document.getElementById('companyAddress').value = data.companyAddress || '';
    document.getElementById('companyPhone').value = data.companyPhone || '';
    document.getElementById('companyEmail').value = data.companyEmail || '';
    document.getElementById('companyWebsite').value = data.companyWebsite || '';
    document.getElementById('companyRegNo').value = data.companyRegNo || '';
    document.getElementById('companyTaxNo').value = data.companyTaxNo || '';
    
    // Load logo
    if (data.companyLogo) {
        companyLogoData = data.companyLogo;
        document.getElementById('logoPreview').innerHTML = `<img src="${data.companyLogo}" alt="Logo Syarikat">`;
    }
    
    // Load customer info
    document.getElementById('customerName').value = data.customerName || '';
    document.getElementById('customerAddress').value = data.customerAddress || '';
    document.getElementById('customerPhone').value = data.customerPhone || '';
    document.getElementById('customerEmail').value = data.customerEmail || '';
    
    // Load quotation details
    document.getElementById('quotationNumber').value = data.quotationNumber || '';
    document.getElementById('quotationDate').value = data.quotationDate || '';
    document.getElementById('validUntil').value = data.validUntil || '';
    document.getElementById('paymentTerms').value = data.paymentTerms || '';
    
    // Load items
    if (data.items && data.items.length > 0) {
        data.items.forEach(item => {
            addItem();
            const row = document.getElementById(`item-${itemCounter}`);
            row.querySelector('.item-description').value = item.description;
            row.querySelector('.item-quantity').value = item.quantity;
            row.querySelector('.item-price').value = item.price;
            row.querySelector('.item-total').textContent = formatCurrency(item.total);
            row.dataset.total = item.total;
        });
    }
    
    // Load totals
    document.getElementById('discountPercent').value = data.discountPercent || 0;
    document.getElementById('taxPercent').value = data.taxPercent || 6;
    calculateTotals();
    
    // Load terms and notes
    document.getElementById('termsConditions').value = data.termsConditions || '';
    document.getElementById('notes').value = data.notes || '';
}

// Show Toast Notification
function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.remove();
    }, 3000);
}

// Close modal when clicking outside
window.onclick = function(event) {
    const modal = document.getElementById('previewModal');
    if (event.target === modal) {
        modal.style.display = 'none';
    }
}

// Keyboard shortcuts
document.addEventListener('keydown', function(e) {
    // Ctrl+S to save
    if (e.ctrlKey && e.key === 's') {
        e.preventDefault();
        saveQuotation();
    }
    
    // Ctrl+P to print
    if (e.ctrlKey && e.key === 'p') {
        e.preventDefault();
        printQuotation();
    }
    
    // Escape to close modal
    if (e.key === 'Escape') {
        closePreview();
    }
});
