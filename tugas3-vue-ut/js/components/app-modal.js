Vue.component('app-modal', {
    template: '#tpl-modal',
    
    props: {
        title: {
            type: String,
            default: 'Modal'
        }
    },

    mounted() {
        // Prevent body scroll when modal is open
        document.body.style.overflow = 'hidden';
        
        // Add keyboard listener for Escape key
        document.addEventListener('keydown', this.handleKeydown);
    },

    beforeDestroy() {
        // Restore body scroll
        document.body.style.overflow = '';
        
        // Remove keyboard listener
        document.removeEventListener('keydown', this.handleKeydown);
    },

    methods: {
        handleKeydown(event) {
            if (event.key === 'Escape') {
                this.$emit('close');
            }
        }
    }
});
