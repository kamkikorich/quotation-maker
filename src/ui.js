/**
 * Quotation Maker Pro v2.1 - UI Components
 * Reusable UI components for notifications and overlays
 */

/**
 * Toast notification system
 */
class ToastManager {
    /**
     * @param {Object} config - Configuration
     * @param {number} [config.duration=2800] - Display duration in ms
     * @param {number} [config.removeDelay=3200] - Removal delay in ms
     */
    constructor(config = {}) {
        this.duration = config.duration || 2800;
        this.removeDelay = config.removeDelay || 3200;
        this.container = null;
        this._initContainer();
    }

    /**
     * Initialize toast container
     * @private
     */
    _initContainer() {
        this.container = document.querySelector('.toast-container');
        if (!this.container) {
            this.container = document.createElement('div');
            this.container.className = 'toast-container';
            this.container.setAttribute('role', 'alert');
            this.container.setAttribute('aria-live', 'polite');
            document.body.appendChild(this.container);
        }
    }

    /**
     * Show a toast notification
     * @param {string} message - Message to display
     * @param {string} [type='info'] - Toast type: 'info' | 'success' | 'warning' | 'error'
     */
    show(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.textContent = message;
        toast.setAttribute('role', 'status');
        this.container.appendChild(toast);
        
        // Trigger animation
        requestAnimationFrame(() => {
            toast.style.opacity = '1';
            toast.style.transform = 'translateX(0)';
        });
        
        // Auto-remove
        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateX(100%)';
        }, this.duration);
        
        setTimeout(() => {
            toast.remove();
        }, this.removeDelay);
    }

    /**
     * Clear all active toasts
     */
    clear() {
        this.container.innerHTML = '';
    }
}

/**
 * Loading overlay manager
 */
class LoadingManager {
    /**
     * @param {string} [overlaySelector='#loadingOverlay'] - CSS selector for overlay element
     */
    constructor(overlaySelector = '#loadingOverlay') {
        this.overlay = document.querySelector(overlaySelector);
        this.textElement = this.overlay?.querySelector('p');
    }

    /**
     * Show loading overlay
     * @param {string} [text='Sedang memproses...'] - Loading text
     */
    show(text = 'Sedang memproses...') {
        if (this.textElement) {
            this.textElement.textContent = text;
        }
        this.overlay?.classList.add('show');
    }

    /**
     * Hide loading overlay
     */
    hide() {
        this.overlay?.classList.remove('show');
    }
}

/**
 * Modal manager with accessibility features
 */
class ModalManager {
    /**
     * @param {string} [modalSelector='#previewModal'] - CSS selector for modal element
     */
    constructor(modalSelector = '#previewModal') {
        this.modal = document.querySelector(modalSelector);
        this.isOpen = false;
        this.lastFocusedElement = null;
        
        // Close on backdrop click
        this.modal?.addEventListener('click', (e) => {
            if (e.target === this.modal) this.close();
        });
        
        // Close on Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.isOpen) this.close();
        });
    }

    /**
     * Open modal with content
     * @param {string} [htmlContent] - HTML content to inject
     */
    open(htmlContent) {
        if (!this.modal) return;
        
        // Save last focused element for restoration
        this.lastFocusedElement = document.activeElement;
        
        if (htmlContent) {
            const preview = this.modal.querySelector('#quotationPreview');
            if (preview) preview.innerHTML = htmlContent;
        }
        
        this.modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
        this.isOpen = true;
        
        // Focus trap
        const focusable = this.modal.querySelectorAll(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length) {
            focusable[0].focus();
        }
    }

    /**
     * Close modal
     */
    close() {
        if (!this.modal) return;
        
        this.modal.style.display = 'none';
        document.body.style.overflow = '';
        this.isOpen = false;
        
        // Restore focus
        if (this.lastFocusedElement) {
            this.lastFocusedElement.focus();
            this.lastFocusedElement = null;
        }
    }
}

// Export for module systems or global use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { ToastManager, LoadingManager, ModalManager };
}
