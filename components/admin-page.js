const AddBookingPage = {
    props: ['categories', 'initialData'],
    data() {
        return {
            date_in: this.initialData.date_in || '',
            date_out: this.initialData.date_out || '',
            selectedCategoryId: null,
            apiCalculatedPrice: null,
            guests: [],
            email: '',
            phone: '',
            city: ''
        };
    },
    computed: {
        filteredCategories() {
            return this.categories.filter(cat => {
                return cat.free_rooms > 0 && cat.places >= this.guests.length;
            });
        },
        selectedCategory() {
            return this.filteredCategories.find(c => c.id === this.selectedCategoryId) || null;
        },
        nights() {
            if (!this.date_in || !this.date_out) return 1;
            const start = new Date(this.date_in);
            const end = new Date(this.date_out);
            const diff = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
            return diff > 0 ? diff : 1;
        },
        totalPrice() {
            if (this.apiCalculatedPrice !== null && this.apiCalculatedPrice !== undefined) {
                return Number(this.apiCalculatedPrice);
            }
            if (!this.selectedCategory) return 0;
            return Number(this.selectedCategory.price || 0) * this.nights;
        }
    },
    watch: {
        filteredCategories(list) {
            if (!list.some(c => c.id === this.selectedCategoryId)) {
                this.selectedCategoryId = list.length > 0 ? list[0].id : null;
            }
            this.fetchCalculation();
        },
        date_in() {
            this.fetchCalculation();
        },
        date_out() {
            this.fetchCalculation();
        },
        selectedCategoryId() {
            this.fetchCalculation();
        }
    },
    mounted() {
        const count = this.initialData.guests_count || 1;
        for (let i = 0; i < count; i++) {
            this.addGuest();
        }
        if (this.filteredCategories.length > 0) {
            this.selectedCategoryId = this.filteredCategories[0].id;
        }
        this.fetchCalculation();
    },
    methods: {
        addGuest() {
            this.guests.push({
                surname: '',
                name: '',
                patronymic: '',
                birthday: '',
                gender: 'м',
                doc_type: 'Паспорт гражданина РФ',
                doc_number: ''
            });
        },
        removeGuest(index) {
            if (this.guests.length > 1) {
                this.guests.splice(index, 1);
            }
        },
        async fetchCalculation() {
            if (!this.date_in || !this.date_out || !this.selectedCategoryId) {
                this.apiCalculatedPrice = null;
                return;
            }

            try {
                const params = new URLSearchParams({
                    arr_date: this.date_in,
                    dep_date: this.date_out,
                    room_category_id: this.selectedCategoryId
                });

                const response = await fetch(`${API_URL}/calculation?${params.toString()}`, {
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json',
                        'Accept': 'application/json'
                    }
                });

                if (!response.ok) {
                    this.apiCalculatedPrice = null;
                    return;
                }

                const data = await response.json();
                const sum = data.data?.total_price ?? data.total_price ?? data.data?.price ?? data.price ?? data.data?.sum ?? data.sum;
                this.apiCalculatedPrice = sum !== undefined ? Number(sum) : null;
            } catch (error) {
                console.error(error);
                this.apiCalculatedPrice = null;
            }
        },
        async submitBooking() {
            if (!this.selectedCategoryId) {
                alert('Выберите категорию номера!');
                return;
            }
            const payload = {
                arr_date: this.date_in,
                dep_date: this.date_out,
                room_category_id: this.selectedCategoryId,
                total_price: this.totalPrice,
                email: this.email,
                phone: this.phone,
                city: this.city,
                guests: this.guests.map(g => ({
                    name: g.name,
                    surname: g.surname,
                    patronymic: g.patronymic,
                    birthday: g.birthday,
                    gender: g.gender,
                    document_type_id: '1',
                    document_number: g.doc_number
                }))
            };
            const url = `${API_URL}/booking`;
            const options = {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify(payload)
            };
            try {
                const response = await fetch(url, options);
                const data = await response.json();
                console.log(data);

                if (response.ok) {
                    const saved = data.data || data;
                    const code = saved.code || '';
                    alert('Заявка успешно создана! Код заявки: ' + code);
                    this.$emit('create-booking', {
                        ...saved,
                        category_name: saved.category_name || (this.selectedCategory ? this.selectedCategory.name : ''),
                        date_in: saved.date_in || this.date_in,
                        date_out: saved.date_out || this.date_out,
                        total_price: saved.total_price || this.totalPrice
                    });
                } else {
                    alert('Ошибка при создании заявки');
                }
            } catch (error) {
                console.error(error);
                alert('Ошибка соединения с сервером');
            }
        }
    },
    template: `
    <div class="container w-75 border bg-light mt-5 mb-5">
        <section class="p-5">
            <div class="mb-4 d-flex justify-content-between align-items-center">
                <h2>Заявка на бронирование номера</h2>
            </div>
            <form @submit.prevent="submitBooking">
                <div class="row">
                    <div class="col-6 mb-3">
                        <div class="form-outline mb-2">
                            <label class="form-label">Дата заезда*</label>
                            <input v-model="date_in" type="date" class="form-control">
                        </div>
                    </div>
                    <div class="col-6 mb-3">
                        <div class="form-outline mb-2">
                            <label class="form-label">Дата отъезда*</label>
                            <input v-model="date_out" type="date" class="form-control">
                        </div>
                    </div>
                </div>

                <div class="form-outline mb-4">
                    <div v-if="filteredCategories.length === 0" class="alert alert-warning">
                        Нет свободных номеров для выбранного количества гостей ({{ guests.length }} чел.).
                    </div>
                    <div class="row">
                        <div class="col-3" v-for="cat in filteredCategories" :key="cat.id">
                            <div class="card mb-3" :class="{'border-warning border-2': selectedCategoryId === cat.id}">
                                <img class="card-img-top" :src="cat.image" :alt="cat.name">
                                <div class="card-img-overlay">
                                    <div class="d-flex justify-content-between">
                                        <span class="badge bg-info mb-3">{{ cat.price }} руб / сутки</span>
                                        <input type="radio" class="btn-check" name="category" :id="'category' + cat.id"
                                               :value="cat.id" v-model="selectedCategoryId">
                                        <label class="btn btn-outline-warning" :for="'category' + cat.id">
                                            {{ selectedCategoryId === cat.id ? 'Выбрано' : 'Выбрать' }}
                                        </label>
                                    </div>
                                </div>
                                <div class="card-body">
                                    <p class="card-text">
                                        <small class="text-muted">{{ cat.code }}</small>
                                    </p>
                                    <h5 class="card-title">{{ cat.name }}</h5>
                                    <div class="d-flex flex-row mb-2">
                                        <div class="m-1"><small>{{ cat.area }} кв.м</small></div>
                                        <div class="m-1"><small>{{ cat.rooms }} комн.</small></div>
                                        <div class="m-1"><small>до {{ cat.places }} мест.</small></div>
                                    </div>
                                    <div>Свободных номеров: {{ cat.free_rooms }}</div>
                                    <button type="button" @click="$emit('open-category', cat)" class="btn btn-link mt-3 p-0" style="position: relative;">
                                        Подробнее
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="row mb-4" v-for="(guest, index) in guests" :key="index">
                    <div class="col-12">
                        <div class="card">
                            <div class="card-header d-flex justify-content-between bg-secondary bg-opacity-75 text-white">
                                <h5 class="card-title mb-0">
                                    Данные гостя №{{ index + 1 }}
                                </h5>
                                <button type="button" class="btn-close btn-close-white" aria-label="Close"
                                        :disabled="guests.length === 1"
                                        @click="removeGuest(index)"></button>
                            </div>
                            <div class="card-body">
                                <div class="row">
                                    <div class="form-outline mb-4 col-4">
                                        <label class="form-label">Фамилия</label>
                                        <input v-model="guest.surname" type="text" class="form-control">
                                    </div>
                                    <div class="form-outline mb-4 col-4">
                                        <label class="form-label">Имя*</label>
                                        <input v-model="guest.name" type="text" class="form-control">
                                    </div>
                                    <div class="form-outline mb-4 col-4">
                                        <label class="form-label">Отчество</label>
                                        <input v-model="guest.patronymic" type="text" class="form-control">
                                    </div>
                                </div>
                                <div class="row">
                                    <div class="col-6 mb-3">
                                        <div class="form-outline mb-2">
                                            <label class="form-label">Дата рождения*</label>
                                            <input v-model="guest.birthday" type="date" class="form-control">
                                        </div>
                                    </div>
                                    <div class="col-6 mb-3">
                                        <label class="form-label">Пол*</label>
                                        <div class="d-flex flex-row border p-1">
                                            <div class="form-check mx-2">
                                                <input class="form-check-input" type="radio" :name="'gender' + index"
                                                       :id="'genderM' + index" value="м" v-model="guest.gender">
                                                <label class="form-check-label" :for="'genderM' + index">
                                                    мужской
                                                </label>
                                            </div>
                                            <div class="form-check mx-2">
                                                <input class="form-check-input" type="radio" :name="'gender' + index"
                                                       :id="'genderF' + index" value="ж" v-model="guest.gender">
                                                <label class="form-check-label" :for="'genderF' + index">
                                                    женский
                                                </label>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div class="row">
                                    <label class="form-label">Документ, удостоверяющий личность*</label>
                                    <div class="input-group mb-3">
                                        <select v-model="guest.doc_type" class="form-select">
                                            <option value="Паспорт гражданина РФ">Паспорт гражданина РФ</option>
                                            <option value="Заграничный паспорт">Заграничный паспорт</option>
                                            <option value="Свидетельство о рождении">Свидетельство о рождении</option>
                                        </select>
                                        <input v-model="guest.doc_number" type="text" class="form-control" placeholder="Номер документа">
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="d-grid gap-2">
                    <button type="button" @click="addGuest" class="btn btn-outline-primary small">
                        + Добавить гостя
                    </button>
                </div>

                <div class="row mt-5">
                    <div class="col-6 mb-3">
                        <div class="form-outline mb-2">
                            <label class="form-label">Email</label>
                            <input v-model="email" type="email" class="form-control">
                        </div>
                    </div>
                    <div class="col-6 mb-3">
                        <div class="form-outline mb-2">
                            <label class="form-label">Телефон</label>
                            <input v-model="phone" type="text" class="form-control">
                        </div>
                    </div>
                </div>
                <div class="form-outline mb-4">
                    <label class="form-label">Город</label>
                    <input v-model="city" type="text" class="form-control">
                </div>

                <div class="alert alert-info d-flex justify-content-between align-items-center mt-4">
                    <span>
                        Итого за {{ nights }} {{ nights === 1 ? 'сутки' : 'суток' }}
                        <span v-if="selectedCategory">({{ selectedCategory.name }})</span>:
                    </span>
                    <strong class="fs-5">{{ totalPrice }} руб</strong>
                </div>

                <button type="submit" class="btn btn-success mt-2">Бронировать</button>
            </form>
        </section>
    </div>
    `
};