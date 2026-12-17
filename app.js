const API_URL = 'http://10.74.10.10/api';

const app = Vue.createApp({
    data() {
        return {
            page: 'index',
            token: localStorage.getItem('token') || '',
            searchCode: '',
            searchParams: {
                date_in: '',
                date_out: '',
                guests_count: 1
            },
            selectedCategory: null,
            foundBooking: null,

            categories: [
                {
                    id: 1,
                    code: 'STD-1',
                    name: 'Стандарт одноместный',
                    price: 5000,
                    area: 14,
                    rooms: 1,
                    places: 1,
                    free_rooms: 4,
                    image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='220'><rect width='100%' height='100%' fill='%232b5876'/><text x='50%' y='55%' font-size='22' fill='white' text-anchor='middle' font-family='Arial'>Стандарт 1-местный</text></svg>",
                    description: 'Уютный одноместный номер со всем необходимым для отдыха или поездки.',
                    amenities: ['Односпальная кровать', 'Free Wi-Fi', 'Душевая кабина']
                },
                {
                    id: 2,
                    code: 'STD-2',
                    name: 'Стандарт двухместный',
                    price: 10000,
                    area: 20,
                    rooms: 1,
                    places: 2,
                    free_rooms: 5,
                    image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='220'><rect width='100%' height='100%' fill='%231e3c72'/><text x='50%' y='55%' font-size='22' fill='white' text-anchor='middle' font-family='Arial'>Стандарт 2-местный</text></svg>",
                    description: 'Просторный номер для двоих гостей с большой кроватью.',
                    amenities: ['Двуспальная кровать', 'Free Wi-Fi', 'Душевая кабина']
                },
                {
                    id: 3,
                    code: 'LUX-3',
                    name: 'Люкс семейный',
                    price: 15000,
                    area: 35,
                    rooms: 2,
                    places: 3,
                    free_rooms: 2,
                    image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='220'><rect width='100%' height='100%' fill='%234b6cb7'/><text x='50%' y='55%' font-size='22' fill='white' text-anchor='middle' font-family='Arial'>Люкс семейный</text></svg>",
                    description: 'Двухкомнатный люкс для семьи или компании до 3 человек.',
                    amenities: ['Двуспальная кровать', 'Диван-кровать', 'Free Wi-Fi', 'Душевая кабина']
                },
                {
                    id: 4,
                    code: 'APT-4',
                    name: 'Апартаменты',
                    price: 20000,
                    area: 48,
                    rooms: 2,
                    places: 4,
                    free_rooms: 3,
                    image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='220'><rect width='100%' height='100%' fill='%233a6073'/><text x='50%' y='55%' font-size='22' fill='white' text-anchor='middle' font-family='Arial'>Апартаменты</text></svg>",
                    description: 'Большие апартаменты с гостиной и спальней.',
                    amenities: ['Две спальни', 'Free Wi-Fi', 'Душевая кабина']
                }
            ],

            bookings: [
                {
                    code: 'h564kl7',
                    category_name: 'Стандарт двухместный',
                    date_in: '2026-12-10',
                    date_out: '2026-12-15',
                    email: 'login@domain.com',
                    phone: '89627451245',
                    city: 'Москва',
                    status: 'Ожидание',
                    guests: [
                        {
                            fio: 'Иванов Иван Иванович',
                            birthday: '1990-06-12',
                            gender: 'м',
                            doc_type: 'Паспорт гражданина РФ',
                            doc_number: '123456789'
                        },
                        {
                            fio: 'Смирнова Наталья Петровна',
                            birthday: '1991-02-22',
                            gender: 'ж',
                            doc_type: 'Паспорт гражданина РФ',
                            doc_number: '987654321'
                        }
                    ]
                }
            ]
        };
    },
    computed: {
        isLoggedIn() {
            return Boolean(this.token);
        }
    },
    methods: {
        startBooking(params) {
            this.searchParams = params;
            this.page = 'addBooking';
        },
        openCategory(category) {
            this.selectedCategory = category;
            this.page = 'category';
        },
        addNewBooking(newBooking) {
            const cat = this.categories.find(c => c.id === (newBooking.room_category_id || newBooking.category_id));
            if (cat && cat.free_rooms > 0) {
                cat.free_rooms--;
            }
            this.bookings.push(newBooking);
            this.foundBooking = newBooking;
            this.page = 'booking';
        },
        async searchBooking() {
            const code = this.searchCode.trim();
            if (!code) return;

            try {
                const response = await fetch(`${API_URL}/booking/${encodeURIComponent(code)}`, {
                    method: 'GET',
                    headers: { 'Accept': 'application/json' }
                });
                if (response.ok) {
                    const data = await response.json();
                    this.foundBooking = data.data || data.booking || data;
                    this.page = 'booking';
                    this.searchCode = '';
                    return;
                }
            } catch (e) {
                console.error(e);
            }

            const found = this.bookings.find(
                b => b.code.toLowerCase() === code.toLowerCase()
            );
            if (found) {
                this.foundBooking = found;
                this.page = 'booking';
                this.searchCode = '';
            } else {
                alert('Заявка не найдена! Пример кода: h564kl7');
            }
        },
        handleLoginSuccess(token) {
            this.token = token;
            localStorage.setItem('token', token);
            this.page = 'admin';
        },
        async logout() {
            const currentToken = this.token || localStorage.getItem('token');
            const headers = {
                'Authorization': `Bearer ${currentToken}`,
                'Accept': 'application/json'
            };
            try {
                await fetch(`${API_URL}/logout`, {
                    method: 'GET',
                    headers
                });
            } catch (e) {
                console.error(e);
            } finally {
                this.token = '';
                localStorage.removeItem('token');
                this.page = 'index';
            }
        }
    },
    async mounted() {
        const url = `${API_URL}/category`;
        const options = {
            method: 'GET',
            headers: { 'Accept': 'application/json' }
        };
        try {
            const response = await fetch(url, options);
            const data = await response.json();
            if (Array.isArray(data.data) && data.data.length > 0) {
                this.categories = data.data.map((c, idx) => ({
                    ...c,
                    price: Number(c.price ?? c.cost ?? c.current_price ?? (5000 + idx * 5000)),
                    area: c.square ?? c.area ?? 20,
                    rooms: c.number_of_rooms ?? c.rooms ?? 1,
                    places: c.guests ?? c.places ?? 2,
                    free_rooms: c.number_of_apartments ?? c.free_rooms ?? 1,
                    image: c.photo || c.image || this.categories[idx % this.categories.length].image,
                    amenities: c.amenities || ['Wi-Fi', 'Кондиционер']
                }));
            }
        } catch (error) {
            console.error(error);
        }
    }
});

// 1. Главная страница
app.component('main-page', {
    data() {
        return {
            date_in: '',
            date_out: '',
            guests_count: '1'
        };
    },
    methods: {
        submitForm() {
            this.$emit('go-booking', {
                date_in: this.date_in,
                date_out: this.date_out,
                guests_count: Number(this.guests_count) || 1
            });
        }
    },
    template: `
    <div class="container d-flex justify-content-center">
        <form @submit.prevent="submitForm" class="bg-dark rounded-3 p-5 position-absolute top-50 start-50 translate-middle" style="--bs-bg-opacity: .7;">
            <h3 class="text-white">Бронирование номера</h3>
            <div class="row">
                <div class="col-4">
                    <div class="form-outline mb-4">
                        <label class="form-label text-white-50">Дата заезда*</label>
                        <input v-model="date_in" type="date" class="form-control">
                    </div>
                </div>
                <div class="col-4">
                    <div class="form-outline mb-4">
                        <label class="form-label text-white-50">Дата выезда*</label>
                        <input v-model="date_out" type="date" class="form-control">
                    </div>
                </div>
                <div class="col-4">
                    <div class="form-outline mb-4">
                        <label class="form-label text-white-50">Количество гостей*</label>
                        <select v-model="guests_count" class="form-select">
                            <option disabled value="">Количество</option>
                            <option value="1">1</option>
                            <option value="2">2</option>
                            <option value="3">3</option>
                        </select>
                    </div>
                </div>
            </div>
            <div class="d-flex justify-content-end">
                <button type="submit" class="btn btn-success btn-block">Бронировать</button>
            </div>
        </form>
    </div>
    `
});

// Компоненты из папки components/
app.component('add-booking-page', AddBookingPage);
app.component('category-page', CategoryPage);
app.component('booking-page', BookingPage);
app.component('login-page', LoginPage);
app.component('admin-page', AdminPage);

app.mount('#app');