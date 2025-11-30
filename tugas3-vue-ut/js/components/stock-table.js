Vue.component('ba-stock-table', {
    template: '#tpl-stock',
    
    props: {
        stokData: {
            type: Array,
            required: true
        },
        upbjjList: {
            type: Array,
            required: true
        },
        kategoriList: {
            type: Array,
            required: true
        }
    },

    data() {
        return {
            // Filter states
            filterUpbjj: '',
            filterKategori: '',
            filterStatus: '',
            sortBy: '',
            
            // Modal states
            showAddModal: false,
            showEditModal: false,
            showDeleteModal: false,
            
            // Form data
            formData: this.getEmptyFormData(),
            errors: {},
            
            // Delete target
            deleteTarget: null
        };
    },

    computed: {
        filteredKategoriList() {
            if (!this.stokData || !Array.isArray(this.stokData)) {
                return this.kategoriList;
            }
            
            if (!this.filterUpbjj) {
                return this.kategoriList;
            }
            
            // Get unique kategori from stok with selected upbjj
            const kategoriSet = new Set(
                this.stokData
                    .filter(item => item.upbjj === this.filterUpbjj)
                    .map(item => item.kategori)
            );
            
            return Array.from(kategoriSet);
        },

        filteredAndSortedStok() {
            if (!this.stokData || !Array.isArray(this.stokData)) {
                return [];
            }
            
            let result = [...this.stokData];

            // Filter by UT-Daerah
            if (this.filterUpbjj) {
                result = result.filter(item => item.upbjj === this.filterUpbjj);
            }

            // Filter by Kategori
            if (this.filterKategori) {
                result = result.filter(item => item.kategori === this.filterKategori);
            }

            // Filter by Status
            if (this.filterStatus) {
                result = result.filter(item => {
                    switch (this.filterStatus) {
                        case 'reorder':
                            return item.qty < item.safety && item.qty > 0;
                        case 'kosong':
                            return item.qty === 0;
                        case 'aman':
                            return item.qty >= item.safety;
                        default:
                            return true;
                    }
                });
            }

            // Sort
            if (this.sortBy) {
                const [field, direction] = this.sortBy.split('-');
                const multiplier = direction === 'asc' ? 1 : -1;

                result.sort((a, b) => {
                    let valA = a[field];
                    let valB = b[field];

                    // String comparison for judul
                    if (field === 'judul') {
                        return multiplier * valA.localeCompare(valB, 'id');
                    }

                    // Numeric comparison
                    return multiplier * (valA - valB);
                });
            }

            return result;
        },

        stats() {
            if (!this.stokData || !Array.isArray(this.stokData)) {
                return { total: 0, aman: 0, menipis: 0, kosong: 0 };
            }
            
            const total = this.stokData.length;
            let aman = 0, menipis = 0, kosong = 0;

            this.stokData.forEach(item => {
                if (item.qty === 0) {
                    kosong++;
                } else if (item.qty < item.safety) {
                    menipis++;
                } else {
                    aman++;
                }
            });

            return { total, aman, menipis, kosong };
        }
    },

    watch: {
        filterUpbjj(newVal, oldVal) {
            if (newVal !== oldVal) {
                this.filterKategori = '';
                console.log(`Filter UT-Daerah berubah: ${oldVal} -> ${newVal}`);
            }
        },

        stokData: {
            handler(newData) {
                console.log('Data stok diperbarui:', newData.length, 'item');
            },
            deep: true
        }
    },

    methods: {
        getEmptyFormData() {
            return {
                kode: '',
                judul: '',
                kategori: '',
                upbjj: '',
                lokasiRak: '',
                harga: 0,
                qty: 0,
                safety: 0,
                catatanHTML: ''
            };
        },

        formatCurrency(value) {
            return 'Rp ' + new Intl.NumberFormat('id-ID').format(value);
        },

        formatQty(value) {
            return value + ' buah';
        },

        getQtyClass(qty, safety) {
            if (qty === 0) return 'qty qty-danger font-bold';
            if (qty < safety) return 'qty qty-warning font-bold';
            return 'qty';
        },

        toggleSort(field) {
            if (this.sortBy === `${field}-asc`) {
                this.sortBy = `${field}-desc`;
            } else if (this.sortBy === `${field}-desc`) {
                this.sortBy = '';
            } else {
                this.sortBy = `${field}-asc`;
            }
        },

        resetFilters() {
            this.filterUpbjj = '';
            this.filterKategori = '';
            this.filterStatus = '';
            this.sortBy = '';
        },

        editItem(item) {
            this.formData = { ...item };
            this.errors = {};
            this.showEditModal = true;
        },

        confirmDelete(item) {
            this.deleteTarget = item;
            this.showDeleteModal = true;
        },

        closeModal() {
            this.showAddModal = false;
            this.showEditModal = false;
            this.formData = this.getEmptyFormData();
            this.errors = {};
        },

        validateField(field) {
            this.errors[field] = '';

            switch (field) {
                case 'kode':
                    if (!this.formData.kode.trim()) {
                        this.errors.kode = 'Kode mata kuliah wajib diisi';
                    } else if (this.formData.kode.length < 4) {
                        this.errors.kode = 'Kode minimal 4 karakter';
                    } else if (!this.showEditModal) {
                        // Check duplicate only for new items
                        if (this.stokData && Array.isArray(this.stokData)) {
                            const exists = this.stokData.some(s => s.kode === this.formData.kode);
                            if (exists) {
                                this.errors.kode = 'Kode sudah digunakan';
                            }
                        }
                    }
                    break;

                case 'judul':
                    if (!this.formData.judul.trim()) {
                        this.errors.judul = 'Nama mata kuliah wajib diisi';
                    } else if (this.formData.judul.length < 3) {
                        this.errors.judul = 'Nama minimal 3 karakter';
                    }
                    break;

                case 'kategori':
                    if (!this.formData.kategori) {
                        this.errors.kategori = 'Kategori wajib dipilih';
                    }
                    break;

                case 'upbjj':
                    if (!this.formData.upbjj) {
                        this.errors.upbjj = 'UT-Daerah wajib dipilih';
                    }
                    break;

                case 'lokasiRak':
                    if (!this.formData.lokasiRak.trim()) {
                        this.errors.lokasiRak = 'Lokasi rak wajib diisi';
                    }
                    break;

                case 'harga':
                    if (this.formData.harga < 0) {
                        this.errors.harga = 'Harga tidak boleh negatif';
                    } else if (this.formData.harga === 0 || this.formData.harga === '') {
                        this.errors.harga = 'Harga wajib diisi';
                    }
                    break;

                case 'qty':
                    if (this.formData.qty < 0) {
                        this.errors.qty = 'Jumlah stok tidak boleh negatif';
                    }
                    break;

                case 'safety':
                    if (this.formData.safety < 0) {
                        this.errors.safety = 'Safety stock tidak boleh negatif';
                    } else if (this.formData.safety === 0 || this.formData.safety === '') {
                        this.errors.safety = 'Safety stock wajib diisi';
                    }
                    break;
            }

            return !this.errors[field];
        },

        validateForm() {
            const fields = ['kode', 'judul', 'kategori', 'upbjj', 'lokasiRak', 'harga', 'qty', 'safety'];
            let isValid = true;

            fields.forEach(field => {
                if (!this.validateField(field)) {
                    isValid = false;
                }
            });

            return isValid;
        },

        saveItem() {
            if (!this.validateForm()) {
                return;
            }

            if (this.showEditModal) {
                // Update existing item
                this.$emit('update-stok', { ...this.formData });
            } else {
                // Add new item
                this.$emit('add-stok', { ...this.formData });
            }

            this.closeModal();
        },

        deleteItem() {
            if (this.deleteTarget) {
                this.$emit('delete-stok', this.deleteTarget.kode);
                this.showDeleteModal = false;
                this.deleteTarget = null;
            }
        }
    }
});
