const ApiService = {
    // Base path untuk data JSON
    basePath: './data/dataBahanAjar.json',
    
    // Cache data agar tidak perlu fetch berulang kali
    cachedData: null,

    async fetchData() {
        try {
            if (this.cachedData) {
                return this.cachedData;
            }
            
            const response = await fetch(this.basePath);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            this.cachedData = data;
            return data;
        } catch (error) {
            console.error('Error fetching data:', error);
            throw error;
        }
    },

    async getUpbjjList() {
        const data = await this.fetchData();
        return data.upbjjList || [];
    },

    async getKategoriList() {
        const data = await this.fetchData();
        return data.kategoriList || [];
    },

    async getPengirimanList() {
        const data = await this.fetchData();
        return data.pengirimanList || [];
    },

    async getPaketList() {
        const data = await this.fetchData();
        return data.paket || [];
    },

    async getStokList() {
        const data = await this.fetchData();
        return data.stok || [];
    },

    async getTrackingList() {
        const data = await this.fetchData();
        return (data.tracking || []).map(item => {
            const noDO = Object.keys(item)[0];
            return { noDO, ...item[noDO] };
        });
    },

    async getPaketByKode(kode) {
        const paketList = await this.getPaketList();
        return paketList.find(p => p.kode === kode);
    },

    async getStokByKode(kode) {
        const stokList = await this.getStokList();
        return stokList.find(s => s.kode === kode);
    },

    async getTrackingByKeyword(keyword) {
        const trackingList = await this.getTrackingList();
        
        return trackingList.find(t => 
            t.noDO.toUpperCase().includes(keyword.toUpperCase()) || 
            t.nim.includes(keyword)
        );
    },

    async getStokByUpbjj(upbjj) {
        const stokList = await this.getStokList();
        return stokList.filter(s => s.upbjj === upbjj);
    },

    async getStokByKategori(kategori) {
        const stokList = await this.getStokList();
        return stokList.filter(s => s.kategori === kategori);
    },

    async getKategoriByUpbjj(upbjj) {
        const stokList = await this.getStokByUpbjj(upbjj);
        return [...new Set(stokList.map(s => s.kategori))];
    },

    clearCache() {
        this.cachedData = null;
    }
};

// Export untuk penggunaan global
window.ApiService = ApiService;
