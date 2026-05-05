/**
 * Quotation Maker Pro v2.1 - PDF Export Module
 * PDF generation and print utilities
 */

/**
 * PDF Export Manager
 * Handles PDF generation using html2pdf.js with progress tracking
 */
class PDFExporter {
    /**
     * @param {Object} config - Configuration object
     */
    constructor(config = {}) {
        this.config = {
            margin: config.margin || [8, 8],
            imageType: config.imageType || 'jpeg',
            imageQuality: config.imageQuality || 0.98,
            scale: config.scale || 2,
            unit: config.unit || 'mm',
            format: config.format || 'a4',
            orientation: config.orientation || 'portrait',
            ...config
        };
        this.isProcessing = false;
    }

    /**
     * Check if html2pdf library is available
     * @returns {boolean}
     */
    isAvailable() {
        return typeof html2pdf !== 'undefined';
    }

    /**
     * Generate and download PDF from HTML element
     * @param {HTMLElement} element - Element to convert to PDF
     * @param {string} filename - Output filename
     * @param {Object} [callbacks={}] - Callback functions
     * @returns {Promise<boolean>} Success status
     */
    async export(element, filename, callbacks = {}) {
        if (this.isProcessing) {
            console.warn('PDF generation already in progress');
            return false;
        }

        if (!this.isAvailable()) {
            console.error('html2pdf.js not loaded');
            if (callbacks.onError) callbacks.onError('PDF library not available');
            return false;
        }

        if (!element) {
            console.error('No element provided for PDF export');
            if (callbacks.onError) callbacks.onError('No content to export');
            return false;
        }

        this.isProcessing = true;
        
        if (callbacks.onStart) callbacks.onStart();

        try {
            const opt = {
                margin: this.config.margin,
                filename: filename,
                image: { 
                    type: this.config.imageType, 
                    quality: this.config.imageQuality 
                },
                html2canvas: {
                    scale: this.config.scale,
                    useCORS: true,
                    allowTaint: true,
                    logging: false,
                    onclone: (clonedDoc) => {
                        const originalImages = element.querySelectorAll('img');
                        const clonedImages = clonedDoc.querySelectorAll('img');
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
                                if (clonedImg.parentNode) {
                                    clonedImg.parentNode.replaceChild(canvas, clonedImg);
                                }
                            } catch (e) {
                                console.warn('onclone image draw failed:', e);
                            }
                        });
                    }
                },
                jsPDF: {
                    unit: this.config.unit,
                    format: this.config.format,
                    orientation: this.config.orientation
                }
            };

            await html2pdf().set(opt).from(element).save();
            
            if (callbacks.onSuccess) callbacks.onSuccess();
            return true;
        } catch (error) {
            console.error('PDF generation error:', error);
            if (callbacks.onError) callbacks.onError(error.message);
            return false;
        } finally {
            this.isProcessing = false;
            if (callbacks.onComplete) callbacks.onComplete();
        }
    }

    /**
     * Get PDF as blob (for preview or upload)
     * @param {HTMLElement} element - Element to convert
     * @returns {Promise<Blob|null>} PDF blob or null on error
     */
    async getBlob(element) {
        if (!this.isAvailable() || !element) return null;
        
        try {
            const opt = {
                margin: this.config.margin,
                image: { type: this.config.imageType, quality: this.config.imageQuality },
                html2canvas: { scale: this.config.scale, useCORS: true, allowTaint: true, logging: false },
                jsPDF: { unit: this.config.unit, format: this.config.format, orientation: this.config.orientation }
            };
            
            const worker = html2pdf().set(opt).from(element);
            return await worker.outputPdf('blob');
        } catch (error) {
            console.error('PDF blob generation error:', error);
            return null;
        }
    }
}

/**
 * Print manager for browser print functionality
 */
class PrintManager {
    /**
     * @param {Object} config - Configuration
     */
    constructor(config = {}) {
        this.delay = config.delay || 400;
    }

    /**
     * Trigger browser print dialog
     * @param {HTMLElement} [content] - Content to print (optional, uses window content)
     * @returns {Promise<void>}
     */
    async print(content) {
        return new Promise((resolve) => {
            setTimeout(() => {
                window.print();
                resolve();
            }, this.delay);
        });
    }
}

// Export for module systems or global use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { PDFExporter, PrintManager };
}
