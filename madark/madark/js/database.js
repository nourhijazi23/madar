(() => {
    const apiBase = '../api';

    async function request(endpoint, options = {}) {
        let response;
        try {
            response = await fetch(`${apiBase}/${endpoint}`, {
                credentials: 'same-origin',
                ...options,
                headers: {
                    'Content-Type': 'application/json',
                    ...(options.headers || {})
                }
            });
        } catch (error) {
            throw new Error('تعذر الاتصال بالخادم. شغّل Apache وMySQL وافتح الموقع عبر localhost.');
        }

        let result;
        try {
            result = await response.json();
        } catch (error) {
            throw new Error('استجابة الخادم غير صالحة. تحقق من إعداد PHP وقاعدة البيانات.');
        }

        if (!response.ok) {
            throw new Error(result.error || 'تعذر تنفيذ الطلب.');
        }
        return result;
    }

    window.MadarDatabase = {
        getBookings: () => request('bookings.php'),
        addBooking: booking => request('bookings.php', {
            method: 'POST',
            body: JSON.stringify(booking)
        }),
        getSettings: () => request('settings.php'),
        saveSettings: settings => request('settings.php', {
            method: 'PUT',
            body: JSON.stringify(settings)
        }),
        isAuthenticated: async () => (await request('auth.php')).authenticated,
        login: (email, password) => request('auth.php', {
            method: 'POST',
            body: JSON.stringify({ email, password })
        }),
        logout: () => request('logout.php', { method: 'POST' })
    };
})();
