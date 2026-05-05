/**
 * Quotation Maker Pro v2.1 - Storage Module
 * LocalStorage operations with error handling and quota management
 */

/**
 * Storage manager with prefix isolation and error handling
 */
class StorageManager {
    /**
     * @param {string} prefix - Key prefix for namespace isolation
     */
    constructor(prefix = 'qm_') {
        this.prefix = prefix;
    }

    /**
     * Get item from storage
     * @param {string} key - Storage key (without prefix)
     * @param {any} [defaultValue=null] - Default value if key not found
     * @returns {any} Parsed value or default
     */
    get(key, defaultValue = null) {
        try {
            const item = localStorage.getItem(this.prefix + key);
            return item ? JSON.parse(item) : defaultValue;
        } catch (e) {
            console.error(`Storage get error for key "${key}":`, e);
            return defaultValue;
        }
    }

    /**
     * Set item in storage
     * @param {string} key - Storage key (without prefix)
     * @param {any} value - Value to store
     * @returns {boolean} Success status
     */
    set(key, value) {
        try {
            localStorage.setItem(this.prefix + key, JSON.stringify(value));
            return true;
        } catch (e) {
            console.error(`Storage set error for key "${key}":`, e);
            if (e.name === 'QuotaExceededError') {
                // Attempt to free space by removing old history
                this._freeSpace();
                // Retry once
                try {
                    localStorage.setItem(this.prefix + key, JSON.stringify(value));
                    return true;
                } catch (retryError) {
                    console.error('Storage retry failed:', retryError);
                    return false;
                }
            }
            return false;
        }
    }

    /**
     * Remove item from storage
     * @param {string} key - Storage key (without prefix)
     */
    remove(key) {
        try {
            localStorage.removeItem(this.prefix + key);
        } catch (e) {
            console.error(`Storage remove error for key "${key}":`, e);
        }
    }

    /**
     * Get all keys with this prefix
     * @returns {string[]} Array of keys (without prefix)
     */
    keys() {
        const keys = [];
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key && key.startsWith(this.prefix)) {
                keys.push(key.slice(this.prefix.length));
            }
        }
        return keys;
    }

    /**
     * Clear all items with this prefix
     */
    clear() {
        this.keys().forEach(key => this.remove(key));
    }

    /**
     * Free space by removing oldest history entries
     * @private
     */
    _freeSpace() {
        const history = this.get('history', []);
        if (history.length > 10) {
            // Remove oldest 20% of entries
            const removeCount = Math.ceil(history.length * 0.2);
            const trimmed = history.slice(0, -removeCount);
            this.set('history', trimmed);
            console.warn(`Freed space by removing ${removeCount} old history entries`);
        }
    }

    /**
     * Get storage usage information
     * @returns {Object} Usage statistics
     */
    getUsage() {
        let totalSize = 0;
        let itemCount = 0;
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key && key.startsWith(this.prefix)) {
                const value = localStorage.getItem(key) || '';
                totalSize += key.length + value.length;
                itemCount++;
            }
        }
        return {
            itemCount,
            totalSize,
            totalSizeKB: (totalSize / 1024).toFixed(2),
            estimatedLimitKB: 5120 // Typical 5MB limit
        };
    }
}

// Export for module systems or global use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { StorageManager };
}
