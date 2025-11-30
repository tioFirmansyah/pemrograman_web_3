// Initialize Vue app when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    new Vue({
        el: '#app',
        
        data: {
            // Current active tab
            activeTab: 'stok',
            
            // Loading state
            isLoading: true,
            loadError: null,
            
            // Master data from JSON
            upbjjList: [],
            kategoriList: [],
            pengirimanList: [],
            paketList: [],
            
            // Data collections (reactive)
            stokData: [],
            trackingData: [],
            
            // Alert message
            alertMessage: '',
            alertType: 'success'
        },

        computed: {
            isReady() {
                return !this.isLoading && !this.loadError;
            }
        },

        watch: {
            activeTab(newTab, oldTab) {
                console.log(`Tab berubah: ${oldTab} -> ${newTab}`);
            },

            'stokData.length'(newLen, oldLen) {
                if (oldLen !== undefined) {
                    console.log(`Jumlah stok berubah: ${oldLen} -> ${newLen}`);
                }
            }
        },

        created() {
            // Load data when Vue instance is created
            this.loadData();
        },

        methods: {
            async loadData() {
                try {
                    this.isLoading = true;
                    this.loadError = null;
                    
                    const data = await ApiService.fetchData();
                    
                    // Assign master data
                    this.upbjjList = data.upbjjList || [];
                    this.kategoriList = data.kategoriList || [];
                    this.pengirimanList = data.pengirimanList || [];
                    this.paketList = data.paket || [];
                    
                    // Assign collections
                    this.stokData = data.stok || [];
                    // Normalize tracking data using ApiService
                    this.trackingData = await ApiService.getTrackingList();
                    
                    console.log('Data berhasil dimuat:', {
                        stok: this.stokData.length,
                        tracking: this.trackingData.length
                    });
                    
                } catch (error) {
                    console.error('Error loading data:', error);
                    this.loadError = 'Gagal memuat data. Silakan refresh halaman.';
                } finally {
                    this.isLoading = false;
                }
            },

            setTab(tab) {
                this.activeTab = tab;
                this.clearAlert();
            },

            showAlert(message, type = 'success') {
                this.alertMessage = message;
                this.alertType = type;
                
                // Auto hide after 3 seconds
                setTimeout(() => {
                    this.clearAlert();
                }, 3000);
            },

            clearAlert() {
                this.alertMessage = '';
            },

            // ==================
            // STOK EVENT HANDLERS
            // ==================

            handleAddStok(newStok) {
                this.stokData.push(newStok);
                this.showAlert(`Bahan ajar "${newStok.kode}" berhasil ditambahkan!`, 'success');
                console.log('Stok baru ditambahkan:', newStok);
            },

            handleUpdateStok(updatedStok) {
                const index = this.stokData.findIndex(s => s.kode === updatedStok.kode);
                if (index !== -1) {
                    // Use Vue.set for reactivity
                    this.$set(this.stokData, index, updatedStok);
                    this.showAlert(`Bahan ajar "${updatedStok.kode}" berhasil diperbarui!`, 'success');
                    console.log('Stok diperbarui:', updatedStok);
                }
            },

            handleDeleteStok(kode) {
                const index = this.stokData.findIndex(s => s.kode === kode);
                if (index !== -1) {
                    this.stokData.splice(index, 1);
                    this.showAlert(`Bahan ajar "${kode}" berhasil dihapus!`, 'warning');
                    console.log('Stok dihapus:', kode);
                }
            },

            // ======================
            // TRACKING EVENT HANDLERS
            // ======================

            handleAddTracking(newTracking) {
                this.trackingData.push(newTracking);
                this.showAlert(`Delivery Order "${newTracking.noDO}" berhasil ditambahkan!`, 'success');
                console.log('Tracking baru ditambahkan:', newTracking);
            },

            handleAddProgress(payload) {
                if (!this.trackingData || !Array.isArray(this.trackingData)) {
                    console.warn('Tracking data not available');
                    return;
                }
                
                const tracking = this.trackingData.find(t => t.noDO === payload.noDO);
                if (tracking) {
                    const alreadyExists = tracking.perjalanan.some(p => p.waktu === payload.progress.waktu && p.keterangan === payload.progress.keterangan);
                    if (!alreadyExists) {
                        tracking.perjalanan.push(payload.progress);
                    }
                    
                    if (payload.progress.keterangan.toLowerCase().includes('diterima')) {
                        tracking.status = 'Terkirim';
                    } else if (payload.progress.keterangan.toLowerCase().includes('perjalanan')) {
                        tracking.status = 'Dalam Perjalanan';
                    }
                    
                    this.showAlert('Progress berhasil ditambahkan!', 'success');
                    console.log('Progress ditambahkan:', payload);
                }
            },
        }
    });
});
