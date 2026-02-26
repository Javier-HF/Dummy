class ShopMasterAdmin {
    constructor() {
        this.baseUrl = 'https://dummyjson.com/products';
        this.limit = 10;
        this.skip = 0;
        this.filters = { search: '', category: '' };
        this.init();
    }

    async init() {
        await this.loadCategories();
        this.bindEvents();
        this.loadProducts();
    }

    async apiCall(url, options = {}) {
        const res = await fetch(url, options);
        return res.json();
    }

    async loadCategories() {
        const data = await this.apiCall(`${this.baseUrl}/category-list`);
        const select = document.getElementById('adminCategory');
        data.forEach(cat => {
            select.innerHTML += `<option value="${cat}">${cat.toUpperCase()}</option>`;
        });
    }

    async loadProducts() {
        let url = `${this.baseUrl}?limit=${this.limit}&skip=${this.skip}`;
        if (this.filters.search) url = `${this.baseUrl}/search?q=${this.filters.search}`;
        else if (this.filters.category) url = `${this.baseUrl}/category/${this.filters.category}`;

        const data = await this.apiCall(url);
        this.renderTable(data.products || []);
        this.updatePagination(data.total || 0);
    }

    renderTable(products) {
        document.getElementById('adminProductsBody').innerHTML = 
            products.length ? products.map(p => `
                <tr>
                    <td>${p.id}</td>
                    <td><img src="${p.thumbnail}" width="40"></td>
                    <td>${p.title.slice(0,25)}${p.title.length>25?'...':''}</td>
                    <td>$${p.price}</td>
                    <td>${p.category}</td>
                    <td>${p.stock}</td>
                    <td>
                        <button class="edit-btn" data-id="${p.id}">✏️</button>
                        <button class="del-btn" data-id="${p.id}">🗑️</button>
                    </td>
                </tr>
            `).join('') : '<tr><td colspan="7">Sin resultados</td></tr>';
        
        // Re-asignar eventos
        document.querySelectorAll('.edit-btn').forEach(btn => 
            btn.onclick = () => this.editProduct(btn.dataset.id));
        document.querySelectorAll('.del-btn').forEach(btn => 
            btn.onclick = () => this.deleteProduct(btn.dataset.id));
    }

    updatePagination(total) {
        const page = Math.floor(this.skip/this.limit) + 1;
        const pages = Math.ceil(total/this.limit);
        document.getElementById('adminPageInfo').textContent = `Página ${page} de ${pages}`;
        document.getElementById('adminPrev').disabled = page === 1;
        document.getElementById('adminNext').disabled = page === pages;
    }

    bindEvents() {
        document.getElementById('adminSearch').onkeypress = (e) => {
            if (e.key === 'Enter') {
                this.filters.search = e.target.value;
                this.filters.category = '';
                this.skip = 0;
                this.loadProducts();
            }
        };

        document.getElementById('adminCategory').onchange = (e) => {
            this.filters.category = e.target.value;
            this.filters.search = '';
            document.getElementById('adminSearch').value = '';
            this.skip = 0;
            this.loadProducts();
        };

        document.getElementById('adminPrev').onclick = () => {
            if (this.skip >= this.limit) {
                this.skip -= this.limit;
                this.loadProducts();
            }
        };
        document.getElementById('adminNext').onclick = () => {
            this.skip += this.limit;
            this.loadProducts();
        };

        document.querySelector('.modal-close').onclick = () => {
            document.getElementById('adminEditModal').style.display = 'none';
        };
    }

    editProduct(id) {
        document.getElementById('editId').value = id;
        document.getElementById('adminEditModal').style.display = 'flex';
    }

    async deleteProduct(id) {
        if (confirm('¿Eliminar?')) {
            await this.apiCall(`${this.baseUrl}/${id}`, { method: 'DELETE' });
            this.loadProducts();
        }
    }
}

let adminApp;
document.addEventListener('DOMContentLoaded', () => {
    adminApp = new ShopMasterAdmin();
});
