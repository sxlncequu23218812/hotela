const CategoryPage = {
    props: ['category'],
    template: `
    <div class="container" v-if="category">
        <section class="py-5">
            <button @click="$emit('back')" class="btn btn-outline-secondary mb-4">← Назад к выбору номера</button>
            <div class="row">
                <div class="col-5">
                    <img class="mb-4 w-100" :src="category.image" :alt="category.name">
                </div>
                <div class="col-7">
                    <h2 class="mb-2">{{ category.name }}</h2>
                    <div class="text-muted">{{ category.code }} — {{ category.price }} руб / сутки</div>
                    <hr>
                    <div class="d-flex flex-row">
                        <div class="m-3">{{ category.area }} кв.м</div>
                        <div class="m-3">{{ category.rooms }} комн.</div>
                        <div class="m-3">до {{ category.places }} мест.</div>
                    </div>
                    <hr>
                    <p class="mt-3">{{ category.description }}</p>
                    <div class="border bg-light">
                        <div class="m-3" v-for="(item, idx) in category.amenities" :key="idx">
                            - {{ item }}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    </div>
    `
};