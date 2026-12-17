const BookingPage = {
    props: ['booking'],
    template: `
    <div class="container w-50 border bg-light mt-5 mb-5" v-if="booking">
        <section class="p-5">
            <div class="d-flex justify-content-between">
                <h2>Заявка на бронирование номера</h2>
                <div class="badge bg-primary"><h2>{{ booking.code }}</h2></div>
            </div>
            <div class="my-2"><b>Статус заявки:</b> {{ booking.status }}</div>
            <div class="my-2"><b>Категория номера:</b> {{ booking.category_name }}</div>
            <div class="my-2"><b>Даты проживания:</b> с {{ booking.date_in }} по {{ booking.date_out }}</div>
            <div v-if="booking.total_price" class="my-2"><b>Итоговая стоимость:</b> {{ booking.total_price }} руб</div>
            <div class="my-2"><b>Email:</b> {{ booking.email }}</div>
            <div class="my-2"><b>Телефон:</b> {{ booking.phone }}</div>
            <div class="my-2"><b>Город:</b> {{ booking.city }}</div>
            <div class="row mt-4">
                <div class="col-6" v-for="(guest, idx) in booking.guests" :key="idx">
                    <div class="card mb-4">
                        <div class="card-header d-flex justify-content-between bg-secondary bg-opacity-75 text-white">
                            <h5 class="card-title mb-0">Гость №{{ idx + 1 }}</h5>
                        </div>
                        <div class="card-body">
                            <div><b>ФИО: </b>{{ guest.fio || [guest.surname, guest.name, guest.patronymic].filter(Boolean).join(' ') }}</div>
                            <div><b>Дата рождения: </b>{{ guest.birthday }}</div>
                            <div><b>Пол: </b>{{ guest.gender }}</div>
                            <div><b>Тип документа: </b>{{ guest.doc_type }}</div>
                            <div><b>Номер документа: </b>{{ guest.doc_number || guest.document_number }}</div>
                        </div>
                    </div>
                </div>
            </div>
            <button @click="$emit('back')" class="btn btn-primary mt-3">На главную</button>
        </section>
    </div>
    `
};