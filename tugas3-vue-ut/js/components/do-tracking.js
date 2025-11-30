Vue.component('do-tracking', {
    template: '#tpl-tracking',
    
    props: {
        trackingData: {
            type: Array,
            required: true
        },
        paketList: {
            type: Array,
            required: true
        },
        pengirimanList: {
            type: Array,
            required: true
        },
        stokData: {
            type: Array,
            required: true
        }
    },

    data() {
        return {
            // Search states
            searchKeyword: '',
            lastSearchKeyword: '',
            searchResult: null,
            hasSearched: false,
            
            // Add DO form states
            showAddForm: false,
            newDO: this.getEmptyDO(),
            doErrors: {},
            
            // Progress form
            showProgressForm: false,
            newProgress: ''
        };
    },

    computed: {
        generatedNoDO() {
            if (!this.trackingData || !Array.isArray(this.trackingData)) {
                return 'DO2025-001';
            }
            
            const year = new Date().getFullYear();
            // trackingData is normalized to objects with `noDO` property
            const existingDONumbers = this.trackingData.map(t => t.noDO).filter(Boolean);
            const existingDOs = existingDONumbers.filter(noDO => noDO.startsWith(`DO${year}`));
            const nextSeq = existingDOs.length + 1;
            return `DO${year}-${String(nextSeq).padStart(3, '0')}`;
        },

        selectedPaketDetail() {
            if (!this.newDO.paket) return null;
            return this.paketList.find(p => p.kode === this.newDO.paket);
        },

        selectedPaketHarga() {
            return this.selectedPaketDetail?.harga || 0;
        },

        formatTanggalPreview() {
            if (!this.newDO.tanggalKirim) return '-';
            return this.formatTanggal(this.newDO.tanggalKirim);
        },

        sortedPerjalanan() {
            if (!this.searchResult?.perjalanan) return [];
            return [...this.searchResult.perjalanan].sort((a, b) => {
                return new Date(b.waktu) - new Date(a.waktu);
            });
        }
    },

    watch: {
        searchKeyword(newVal) {
            if (newVal === '') {
                this.hasSearched = false;
                // Don't clear searchResult here to maintain display
            }
        },

        trackingData: {
            handler(newData) {
                console.log('Data tracking diperbarui:', newData.length, 'item');
            },
            deep: true
        }
    },

    methods: {
        getEmptyDO() {
            const today = new Date().toISOString().split('T')[0];
            return {
                nim: '',
                nama: '',
                ekspedisi: '',
                paket: '',
                tanggalKirim: today
            };
        },

        formatCurrency(value) {
            return 'Rp ' + new Intl.NumberFormat('id-ID').format(value);
        },

        formatTanggal(dateStr) {
            if (!dateStr) return '-';
            
            const months = [
                'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
                'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
            ];
            
            const date = new Date(dateStr);
            const day = date.getDate();
            const month = months[date.getMonth()];
            const year = date.getFullYear();
            
            return `${day} ${month} ${year}`;
        },

        formatWaktu(waktuStr) {
            if (!waktuStr) return '-';
            
            const date = new Date(waktuStr);
            const tanggal = this.formatTanggal(waktuStr.split(' ')[0]);
            const jam = date.toLocaleTimeString('id-ID', { 
                hour: '2-digit', 
                minute: '2-digit' 
            });
            
            return `${tanggal}, ${jam}`;
        },

        getEkspedisiNama(kode) {
            const exp = this.pengirimanList.find(p => p.kode === kode);
            return exp?.nama || kode;
        },

        getStokJudul(kode) {
            const stok = this.stokData.find(s => s.kode === kode);
            return stok?.judul || kode;
        },

        getStatusClass(status) {
            const classes = {
                'Terkirim': 'status-badge status-aman',
                'Dalam Perjalanan': 'status-badge status-menipis',
                'Diproses': 'status-badge status-kosong'
            };
            return classes[status] || 'status-badge';
        },

        searchTracking() {
            if (!this.searchKeyword.trim()) {
                return;
            }

            if (!this.trackingData || !Array.isArray(this.trackingData)) {
                this.hasSearched = true;
                this.searchResult = null;
                return;
            }

            this.lastSearchKeyword = this.searchKeyword;
            this.hasSearched = true;
            
            const keyword = this.searchKeyword.toUpperCase();
            
            // Find tracking item that matches the search (normalized format)
            const foundItem = this.trackingData.find(t => {
                const noDO = t.noDO || '';
                const nim = t.nim || '';
                const name = t.nama
                return noDO.toUpperCase().includes(keyword) || 
                       nim.includes(this.searchKeyword) ||
                       name.includes(this.searchKeyword);
            });
            
            if (foundItem) {
                // `foundItem` already has `noDO` and properties
                this.searchResult = { ...foundItem };
            } else {
                this.searchResult = null;
            }
        },

        clearSearch() {
            this.searchKeyword = '';
            this.searchResult = null;
            this.hasSearched = false;
            this.lastSearchKeyword = '';
            this.showProgressForm = false;
            this.newProgress = '';
        },

        viewTracking(item) {
            this.searchKeyword = item.noDO;
            this.searchResult = item;
            this.hasSearched = true;
            this.lastSearchKeyword = item.noDO;
            
            // Scroll to top
            window.scrollTo({ top: 0, behavior: 'smooth' });
        },

        toggleAddForm() {
            this.showAddForm = !this.showAddForm;
            if (!this.showAddForm) {
                this.resetDOForm();
            }
        },

        resetDOForm() {
            this.newDO = this.getEmptyDO();
            this.doErrors = {};
        },

        onPaketChange() {
            this.validateDOField('paket');
        },

        validateDOField(field) {
            this.doErrors[field] = '';

            switch (field) {
                case 'nim':
                    if (!this.newDO.nim.trim()) {
                        this.doErrors.nim = 'NIM wajib diisi';
                    } else if (!/^\d{9,12}$/.test(this.newDO.nim)) {
                        this.doErrors.nim = 'NIM harus 9-12 digit angka';
                    }
                    break;

                case 'nama':
                    if (!this.newDO.nama.trim()) {
                        this.doErrors.nama = 'Nama wajib diisi';
                    } else if (this.newDO.nama.length < 3) {
                        this.doErrors.nama = 'Nama minimal 3 karakter';
                    }
                    break;

                case 'ekspedisi':
                    if (!this.newDO.ekspedisi) {
                        this.doErrors.ekspedisi = 'Ekspedisi wajib dipilih';
                    }
                    break;

                case 'paket':
                    if (!this.newDO.paket) {
                        this.doErrors.paket = 'Paket wajib dipilih';
                    }
                    break;
            }

            return !this.doErrors[field];
        },

        validateDOForm() {
            const fields = ['nim', 'nama', 'ekspedisi', 'paket'];
            let isValid = true;

            fields.forEach(field => {
                if (!this.validateDOField(field)) {
                    isValid = false;
                }
            });

            return isValid;
        },

        submitNewDO() {
            if (!this.validateDOForm()) {
                return;
            }

            const now = new Date();
            const waktuStr = now.toISOString().replace('T', ' ').substring(0, 19);

            const newTracking = {
                noDO: this.generatedNoDO,
                nim: this.newDO.nim,
                nama: this.newDO.nama,
                status: 'Diproses',
                ekspedisi: this.newDO.ekspedisi,
                tanggalKirim: this.newDO.tanggalKirim,
                paket: this.newDO.paket,
                total: this.selectedPaketHarga,
                perjalanan: [
                    {
                        waktu: waktuStr,
                        keterangan: 'Order diterima, menunggu proses packing'
                    }
                ]
            };

            this.$emit('add-tracking', newTracking);
            this.resetDOForm();
            this.showAddForm = false;
        },

        addProgress() {
            if (!this.newProgress.trim()) {
                return;
            }

            const now = new Date();
            const waktuStr = now.toISOString().replace('T', ' ').substring(0, 19);

            const progress = {
                waktu: waktuStr,
                keterangan: this.newProgress
            };

            // Emit event for parent to add progress to the source of truth
            this.$emit('add-progress', {
                noDO: this.searchResult.noDO,
                progress: progress
            });

            this.$nextTick(() => {
                const updated = this.trackingData.find(t => t.noDO === this.searchResult.noDO);
                if (updated) {
                    this.searchResult = updated;
                }
            });
            
            this.newProgress = '';
            this.showProgressForm = false;
        }
    }
});
