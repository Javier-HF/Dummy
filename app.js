class ShopMasterPublic {
    constructor() {
        this.baseUrl = 'https://dummyjson.com/products';
        this.limit = 12;
        this.skip = 0;
        this.searchQuery = '';
        this.init();
    }

    async init() {
        this.bindEvents();
        this.loadProducts();
    }

    async loadProducts() {
        let url = `${this.baseUrl}?limit=${this.limit}&skip=${this.skip}`;
        if (this.searchQuery) url = `${this.baseUrl}/search?q=${this.searchQuery}`;
        
        const data = await fetch(url).then(r => r.json());
        this.renderGrid(data.products || []);
        this.updatePagination(data.total || 0);
    }

    renderGrid(products) {
        document.getElementById('publicProductsGrid').innerHTML = 
            products.length ? products.map(p => `
                <div class="product-card">
                    <img src="${p.thumbnail}" alt="${p.title}">
                    <h3>${p.title}</h3>
                    <div class="product-price">$${p.price}</div>
                    <span class="product-category">${p.category}</span>
                </div>
            `).join('') : '<p>No hay productos</p>';
    }

    updatePagination(total) {
        const page = Math.floor(this.skip/this.limit) + 1;
        const pages = Math.ceil(total/this.limit);
        document.getElementById('publicPageInfo').textContent = `Página ${page} de ${pages}`;
        document.getElementById('publicPrev').disabled = page === 1;
        document.getElementById('publicNext').disabled = page === pages;
    }

    bindEvents() {
        document.getElementById('publicSearch').onkeypress = (e) => {
            if (e.key === 'Enter') {
                this.searchQuery = e.target.value;
                this.skip = 0;
                this.loadProducts();
            }
        };
        document.getElementById('publicSearchBtn').onclick = () => {
            this.searchQuery = document.getElementById('publicSearch').value;
            this.skip = 0;
            this.loadProducts();
        };

        document.getElementById('publicPrev').onclick = () => {
            if (this.skip >= this.limit) {
                this.skip -= this.limit;
                this.loadProducts();
            }
        };
        document.getElementById('publicNext').onclick = () => {
            this.skip += this.limit;
            this.loadProducts();
        };
    }
}

document.addEventListener('DOMContentLoaded', () => new ShopMasterPublic());
