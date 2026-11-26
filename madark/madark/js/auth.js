document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    const logoutMessage = document.getElementById('logoutMessage');

    if (loginForm) {
        loginForm.addEventListener('submit', async event => {
            event.preventDefault();
            const email = document.getElementById('loginEmail').value.trim();
            const password = document.getElementById('loginPassword').value;
            const message = document.getElementById('loginMessage');
            const submitButton = loginForm.querySelector('button[type="submit"]');

            message.textContent = '';
            submitButton.disabled = true;
            try {
                await window.MadarDatabase.login(email, password);
                window.location.href = 'dashboard.html';
            } catch (error) {
                message.textContent = error.message;
                message.classList.add('form-message-error');
            } finally {
                submitButton.disabled = false;
            }
        });
    }

    if (logoutMessage) {
        logoutMessage.textContent = 'جارٍ إنهاء الجلسة...';
        window.MadarDatabase.logout()
            .then(() => {
                logoutMessage.textContent = 'تم إنهاء الجلسة بنجاح.';
            })
            .catch(error => {
                logoutMessage.textContent = error.message;
            });
    }
});
