Vue.component('status-badge', {
    template: '#tpl-status-badge',
    
    props: {
        qty: {
            type: Number,
            required: true
        },
        safety: {
            type: Number,
            required: true
        },
        catatan: {
            type: String,
            default: ''
        }
    },
    
    computed: {
        status() {
            if (this.qty === 0) {
                return 'kosong';
            } else if (this.qty < this.safety) {
                return 'menipis';
            } else {
                return 'aman';
            }
        },
        
        statusClass() {
            return `status-${this.status}`;
        },
        
        statusText() {
            const statusTexts = {
                'aman': 'Aman',
                'menipis': 'Menipis',
                'kosong': 'Kosong'
            };
            return statusTexts[this.status];
        },
        
        statusIcon() {
            const icons = {
                'aman': '✓',     
                'menipis': '⚠',  
                'kosong': '✕'    
            };
            return icons[this.status];
        }
    }
});
