const AddManagerComponent = {
    data() {
        return {
            surname: '',
            name: '',
            patronymic: '',
            login: '',
            password: '',
            photo_file: null
        };
    },
    methods: {
        handleFile(event) {
            this.photo_file = event.target.files[0] || null;
        },
        async submitForm() {
            const url = `${API_URL}/user`;
            const form = new FormData();
            form.append('surname', this.surname);
            form.append('name', this.name);
            form.append('patronymic', this.patronymic);
            form.append('login', this.login);
            form.append('password', this.password);
            if (this.photo_file) {
                form.append('photo_file', this.photo_file);
            }

            const token = localStorage.getItem('token') || '';
            try {
                const response = await fetch(url, {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Accept': 'application/json'
                    },
                    body: form
                });
                const data = await response.json().catch(() => ({}));
                if (response.ok) {
                    const created = data.data || data;
                    this.$emit('manager-added', {
                        id: created.id || Date.now(),
                        surname: created.surname || this.surname,
                        name: created.name || this.name,
                        patronymic: created.patronymic || this.patronymic,
                        login: created.login || this.login
                    });
                    alert('Менеджер успешно добавлен!');
                    this.surname = '';
                    this.name = '';
                    this.patronymic = '';
                    this.login = '';
                    this.password = '';
                    this.photo_file = null;
                } else {
                    alert('Ошибка при добавлении менеджера: ' + JSON.stringify(data));
                }
            } catch (error) {
                console.error(error);
                this.$emit('manager-added', {
                    id: Date.now(),
                    surname: this.surname,
                    name: this.name,
                    patronymic: this.patronymic,
                    login: this.login
                });
                this.surname = '';
                this.name = '';
                this.patronymic = '';
                this.login = '';
                this.password = '';
                this.photo_file = null;
                alert('Добавлено локально (сервер недоступен)');
            }
        }
    },
    template: `
    <div>
        <h3 class="mb-3">Добавление менеджера</h3>
        <form @submit.prevent="submitForm">
            <div class="mb-2">
                <label class="form-label">Фамилия</label>
                <input v-model="surname" type="text" class="form-control" placeholder="Фамилия">
            </div>
            <div class="mb-2">
                <label class="form-label">Имя*</label>
                <input v-model="name" type="text" class="form-control" placeholder="Имя">
            </div>
            <div class="mb-2">
                <label class="form-label">Отчество</label>
                <input v-model="patronymic" type="text" class="form-control" placeholder="Отчество">
            </div>
            <div class="mb-2">
                <label class="form-label">Логин*</label>
                <input v-model="login" type="text" class="form-control" placeholder="Логин">
            </div>
            <div class="mb-2">
                <label class="form-label">Пароль*</label>
                <input v-model="password" type="password" class="form-control" placeholder="Пароль">
            </div>
            <div class="mb-3">
                <label class="form-label">Фото*</label>
                <input @change="handleFile" type="file" class="form-control">
            </div>
            <button type="submit" class="btn btn-success">Добавить менеджера</button>
        </form>
    </div>
    `
};

const AddPriceComponent = {
    props: ['categories', 'defaultCategoryId', 'defaultPrice', 'defaultDate'],
    data() {
        return {
            priceCategoryId: this.defaultCategoryId || this.categories[0]?.id || 1,
            newPrice: this.defaultPrice || this.categories[0]?.price || 5000,
            priceDate: this.defaultDate || new Date().toISOString().slice(0, 10)
        };
    },
    watch: {
        defaultCategoryId(val) {
            if (val) this.priceCategoryId = val;
        },
        defaultPrice(val) {
            if (val) this.newPrice = val;
        }
    },
    methods: {
        async submitPrice() {
            const priceVal = Number(this.newPrice);
            if (!priceVal || priceVal <= 0) {
                alert('Введите корректную цену');
                return;
            }
            const catId = Number(this.priceCategoryId);
            const payload = {
                room_category_id: catId,
                value: String(priceVal),
                price: priceVal,
                date: this.priceDate
            };
            const token = localStorage.getItem('token') || '';
            const headers = {
                'Authorization': `Bearer ${token}`,
                'Accept': 'application/json',
                'Content-Type': 'application/json'
            };

            try {
                const response = await fetch(`${API_URL}/price`, {
                    method: 'POST',
                    headers,
                    body: JSON.stringify(payload)
                });
                const data = await response.json().catch(() => ({}));
                const created = data.data || data;
                this.$emit('price-created', {
                    id: created.id || Date.now(),
                    room_category_id: catId,
                    price: priceVal,
                    date: this.priceDate,
                    fromServer: response.ok
                });
                alert(response.ok ? 'Прайс создан!' : 'Прайс добавлен локально');
            } catch (error) {
                console.error(error);
                this.$emit('price-created', {
                    id: Date.now(),
                    room_category_id: catId,
                    price: priceVal,
                    date: this.priceDate,
                    fromServer: false
                });
                alert('Прайс добавлен локально (сервер недоступен)');
            }
        }
    },
    template: `
    <div>
        <h3 class="mb-3">Создание прайса для категории</h3>
        <form @submit.prevent="submitPrice">
            <div class="mb-3">
                <label class="form-label">Категория номера</label>
                <select v-model="priceCategoryId" class="form-select">
                    <option v-for="cat in categories" :key="cat.id" :value="cat.id">
                        {{ cat.name }} ({{ cat.price }} руб/сутки)
                    </option>
                </select>
            </div>
            <div class="mb-3">
                <label class="form-label">Цена за сутки (руб)*</label>
                <input v-model.number="newPrice" type="number" min="1" class="form-control">
            </div>
            <div class="mb-3">
                <label class="form-label">Дата действия</label>
                <input v-model="priceDate" type="date" class="form-control">
            </div>
            <button type="submit" class="btn btn-primary">Создать прайс</button>
        </form>
    </div>
    `
};

const AdminPage = {
    components: {
        'add-manager-form': AddManagerComponent,
        'add-price-form': AddPriceComponent
    },
    props: ['categories'],
    data() {
        return {
            managers: [
                { id: 1, surname: 'Петров', name: 'Алексей', patronymic: 'Сергеевич', login: 'manager1' }
            ],
            priceCategoryId: this.categories[0]?.id || 1,
            newPrice: this.categories[0]?.price || 5000,
            priceDate: new Date().toISOString().slice(0, 10),
            editingPriceId: null,
            editPriceValue: '',
            prices: this.categories.map((c, index) => ({
                id: index + 1,
                room_category_id: c.id,
                category_name: c.name,
                price: c.price,
                date: new Date().toISOString().slice(0, 10)
            }))
        };
    },
    watch: {
        categories(list) {
            if (list.length > 0 && !this.priceCategoryId) {
                this.priceCategoryId = list[0].id;
                this.newPrice = list[0].price;
            }
            if (this.prices.length === 0 && list.length > 0) {
                this.prices = list.map((c, index) => ({
                    id: index + 1,
                    room_category_id: c.id,
                    category_name: c.name,
                    price: c.price,
                    date: this.priceDate
                }));
            }
        }
    },
    mounted() {
        this.fetchManagers();
        this.fetchPrices();
    },
    methods: {
        authHeaders(extra = {}) {
            const token = localStorage.getItem('token') || '';
            return {
                'Authorization': `Bearer ${token}`,
                'Accept': 'application/json',
                ...extra
            };
        },
        async fetchManagers() {
            try {
                const response = await fetch(`${API_URL}/user`, {
                    method: 'GET',
                    headers: this.authHeaders()
                });
                if (response.ok) {
                    const data = await response.json();
                    const list = Array.isArray(data.data) ? data.data : (Array.isArray(data) ? data : []);
                    if (list.length > 0) {
                        this.managers = list;
                    }
                }
            } catch (error) {
                console.error(error);
            }
        },
        handleManagerAdded(manager) {
            this.managers.push(manager);
        },
        async fireManager(manager) {
            if (!confirm(`Уволить менеджера ${manager.surname || ''} ${manager.name || manager.login}?`)) {
                return;
            }
            try {
                const response = await fetch(`${API_URL}/user/${manager.id}/to-dismiss`, {
                    method: 'GET',
                    headers: this.authHeaders()
                });
                if (response.ok) {
                    this.managers = this.managers.filter(m => m.id !== manager.id);
                    alert('Менеджер уволен');
                } else {
                    alert('Не удалось уволить менеджера');
                }
            } catch (error) {
                console.error(error);
                this.managers = this.managers.filter(m => m.id !== manager.id);
                alert('Удалено локально (сервер недоступен)');
            }
        },
        getCategoryName(categoryId) {
            const cat = this.categories.find(c => c.id === Number(categoryId));
            return cat ? cat.name : `Категория #${categoryId}`;
        },
        syncCategoryPrice(categoryId, priceValue) {
            const cat = this.categories.find(c => c.id === Number(categoryId));
            if (cat) {
                cat.price = Number(priceValue);
            }
        },
        async fetchPrices() {
            try {
                const response = await fetch(`${API_URL}/price`, {
                    method: 'GET',
                    headers: this.authHeaders()
                });
                if (response.ok) {
                    const data = await response.json();
                    const list = Array.isArray(data.data) ? data.data : (Array.isArray(data) ? data : []);
                    if (list.length > 0) {
                        this.prices = list.map((p, idx) => ({
                            id: p.id || idx + 1,
                            room_category_id: p.room_category_id || p.category_id,
                            category_name: p.category_name || this.getCategoryName(p.room_category_id || p.category_id),
                            price: Number(p.value ?? p.price ?? p.cost ?? 0),
                            date: p.date || p.start_date || this.priceDate
                        }));
                        this.prices.forEach(p => this.syncCategoryPrice(p.room_category_id, p.price));
                    }
                }
            } catch (error) {
                console.error(error);
            }
        },
        handlePriceCreated(created) {
            this.prices.unshift({
                id: created.id,
                room_category_id: created.room_category_id,
                category_name: this.getCategoryName(created.room_category_id),
                price: created.price,
                date: created.date
            });
            this.syncCategoryPrice(created.room_category_id, created.price);
        },
        startEditPrice(item) {
            this.editingPriceId = item.id;
            this.editPriceValue = item.price;
        },
        cancelEditPrice() {
            this.editingPriceId = null;
            this.editPriceValue = '';
        },
        async saveEditedPrice(item) {
            const updatedVal = Number(this.editPriceValue);
            if (!updatedVal || updatedVal <= 0) {
                alert('Введите корректную цену');
                return;
            }

            try {
                const response = await fetch(`${API_URL}/price/${item.id}`, {
                    method: 'PATCH',
                    headers: this.authHeaders({ 'Content-Type': 'application/json' }),
                    body: JSON.stringify({ value: String(updatedVal) })
                });
                item.price = updatedVal;
                this.syncCategoryPrice(item.room_category_id, updatedVal);
                this.cancelEditPrice();
                alert(response.ok ? 'Цена обновлена!' : 'Цена обновлена локально');
            } catch (error) {
                console.error(error);
                item.price = updatedVal;
                this.syncCategoryPrice(item.room_category_id, updatedVal);
                this.cancelEditPrice();
                alert('Цена обновлена локально (сервер недоступен)');
            }
        }
    },
    template: `
    <div class="container mt-4 mb-5">
        <div class="row g-4 mb-4">
            <section class="p-4 border bg-light col-md-6">
                <add-manager-form @manager-added="handleManagerAdded"></add-manager-form>
            </section>

            <section class="p-4 border bg-light col-md-6">
                <add-price-form
                    :categories="categories"
                    :default-category-id="priceCategoryId"
                    :default-price="newPrice"
                    :default-date="priceDate"
                    @price-created="handlePriceCreated">
                </add-price-form>
            </section>
        </div>

        <section class="p-4 border bg-light mb-4">
            <div class="d-flex justify-content-between align-items-center mb-3">
                <h3 class="mb-0">Список менеджеров</h3>
                <button type="button" @click="fetchManagers" class="btn btn-outline-secondary btn-sm">Обновить</button>
            </div>
            <table class="table table-bordered table-striped mb-0">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>ФИО</th>
                        <th>Логин</th>
                        <th>Действие</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="m in managers" :key="m.id">
                        <td>{{ m.id }}</td>
                        <td>{{ [m.surname, m.name, m.patronymic].filter(Boolean).join(' ') }}</td>
                        <td>{{ m.login }}</td>
                        <td>
                            <button type="button" @click="fireManager(m)" class="btn btn-danger btn-sm">Уволить</button>
                        </td>
                    </tr>
                </tbody>
            </table>
        </section>

        <section class="p-4 border bg-light">
            <div class="d-flex justify-content-between align-items-center mb-3">
                <h3 class="mb-0">Список прайсов</h3>
                <button type="button" @click="fetchPrices" class="btn btn-outline-secondary btn-sm">Обновить</button>
            </div>
            <table class="table table-bordered table-striped mb-0">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Категория</th>
                        <th>Цена (руб/сутки)</th>
                        <th>Дата</th>
                        <th>Изменение</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="item in prices" :key="item.id">
                        <td>{{ item.id }}</td>
                        <td>{{ item.category_name || getCategoryName(item.room_category_id) }}</td>
                        <td>
                            <input v-if="editingPriceId === item.id" v-model.number="editPriceValue"
                                   type="number" min="1" class="form-control form-control-sm d-inline-block w-auto">
                            <span v-else>{{ item.price }} руб</span>
                        </td>
                        <td>{{ item.date }}</td>
                        <td>
                            <template v-if="editingPriceId === item.id">
                                <button type="button" @click="saveEditedPrice(item)" class="btn btn-success btn-sm me-1">Сохранить</button>
                                <button type="button" @click="cancelEditPrice" class="btn btn-secondary btn-sm">Отмена</button>
                            </template>
                            <button v-else type="button" @click="startEditPrice(item)" class="btn btn-warning btn-sm">Изменить прайс</button>
                        </td>
                    </tr>
                </tbody>
            </table>
        </section>
    </div>
    `
};