/**
 * Quotation Maker Pro v2.1 - Signature Manager
 * Canvas-based digital signature capture
 */

/**
 * Signature capture on HTML5 Canvas
 */
class SignatureManager {
    /**
     * @param {HTMLCanvasElement} canvas - Canvas element
     * @param {Object} [config={}] - Drawing configuration
     */
    constructor(canvas, config = {}) {
        this.canvas = canvas;
        this.ctx = canvas?.getContext('2d');
        this.isDrawing = false;
        this.dataUrl = null;
        
        this.config = {
            color: config.color || '#1e293b',
            lineWidth: config.lineWidth || 2,
            lineCap: config.lineCap || 'round',
            ...config
        };
        
        this._setupEvents();
    }

    /**
     * Set up mouse and touch event listeners
     * @private
     */
    _setupEvents() {
        if (!this.canvas) return;
        
        const getPos = (e) => {
            const rect = this.canvas.getBoundingClientRect();
            const scaleX = this.canvas.width / rect.width;
            const scaleY = this.canvas.height / rect.height;
            let clientX, clientY;
            
            if (e.touches && e.touches.length) {
                clientX = e.touches[0].clientX;
                clientY = e.touches[0].clientY;
            } else {
                clientX = e.clientX;
                clientY = e.clientY;
            }
            
            return {
                x: (clientX - rect.left) * scaleX,
                y: (clientY - rect.top) * scaleY
            };
        };

        const startDraw = (x, y) => {
            this.isDrawing = true;
            this.ctx.beginPath();
            this.ctx.moveTo(x, y);
        };

        const draw = (x, y) => {
            if (!this.isDrawing) return;
            this.ctx.lineTo(x, y);
            this.ctx.strokeStyle = this.config.color;
            this.ctx.lineWidth = this.config.lineWidth;
            this.ctx.lineCap = this.config.lineCap;
            this.ctx.stroke();
        };

        const endDraw = () => {
            this.isDrawing = false;
            this.dataUrl = this.canvas.toDataURL('image/png');
        };

        // Mouse events
        this.canvas.addEventListener('mousedown', (e) => {
            const pos = getPos(e);
            startDraw(pos.x, pos.y);
        });
        
        this.canvas.addEventListener('mousemove', (e) => {
            const pos = getPos(e);
            draw(pos.x, pos.y);
        });
        
        this.canvas.addEventListener('mouseup', endDraw);
        this.canvas.addEventListener('mouseleave', endDraw);

        // Touch events
        this.canvas.addEventListener('touchstart', (e) => {
            e.preventDefault();
            const pos = getPos(e);
            startDraw(pos.x, pos.y);
        }, { passive: false });
        
        this.canvas.addEventListener('touchmove', (e) => {
            e.preventDefault();
            const pos = getPos(e);
            draw(pos.x, pos.y);
        }, { passive: false });
        
        this.canvas.addEventListener('touchend', (e) => {
            e.preventDefault();
            endDraw();
        });
    }

    /**
     * Clear the canvas
     */
    clear() {
        if (!this.ctx || !this.canvas) return;
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.dataUrl = null;
    }

    /**
     * Get signature as data URL
     * @returns {string|null} PNG data URL or null if empty
     */
    getData() {
        // Check if canvas is empty
        if (!this.ctx) return null;
        const pixelBuffer = new Uint32Array(
            this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height).data.buffer
        );
        const isEmpty = !pixelBuffer.some(color => color !== 0);
        return isEmpty ? null : this.dataUrl;
    }

    /**
     * Load signature from data URL
     * @param {string} dataUrl - PNG data URL
     */
    loadFromData(dataUrl) {
        if (!this.ctx || !dataUrl) return;
        
        const img = new Image();
        img.onload = () => {
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
            this.ctx.drawImage(img, 0, 0);
            this.dataUrl = dataUrl;
        };
        img.src = dataUrl;
    }

    /**
     * Check if signature is empty
     * @returns {boolean}
     */
    isEmpty() {
        return this.getData() === null;
    }
}

// Export for module systems or global use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { SignatureManager };
}
