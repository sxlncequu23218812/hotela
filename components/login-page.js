const LoginPage = {
    data() {
        return {
            login: '',
            password: ''
        };
    },
    methods: {
        async submitLogin() {
            const url = `${API_URL}/login`;
            const options = {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({
                    login: this.login,
                    password: this.password
                })
            };

            try {
                const response = await fetch(url, options);
                const data = await response.json();
                console.log(data);

                if (response.ok) {
                    const token = data.data?.user_token || data.user_token || data.data?.token || data.token || '';
                    if (!token) {
                        alert('Вход выполнен, но токен не найден в ответе сервера');
                        return;
                    }
                    alert('Вход выполнен!');
                    this.$emit('login-success', token);
                } else {
                    alert('Неверный логин или пароль');
                }
            } catch (error) {
                console.error(error);
                alert('Ошибка соединения с сервером');
            }
        }
    },
    template: `
    <div class="d-flex justify-content-center mt-5">
        <section class="p-5 border bg-light col-3">
            <div class="mb-4 d-flex justify-content-between align-items-center">
                <h2>Вход</h2>
            </div>
            <form @submit.prevent="submitLogin" class="rounded-3">
                <div class="mb-3">
                    <label>Логин</label>
                    <input v-model="login" type="text" class="form-control" placeholder="Логин">
                </div>
                <div class="mb-3">
                    <label>Пароль</label>
                    <input v-model="password" type="password" class="form-control" placeholder="Пароль">
                </div>
                <button type="submit" class="btn btn-success">Войти</button>
            </form>
        </section>
    </div>
    `
};