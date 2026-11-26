function escapeHtml(value) {
    return String(value ?? '')
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#039;');
}

function showPanel(targetId) {
    document.querySelectorAll('.view-panel').forEach(panel => {
        panel.classList.toggle('active', panel.id === targetId);
    });
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.toggle('active', item.dataset.target === targetId);
    });
}

function showDashboardNotice(message, isError = false) {
    const notice = document.getElementById('dashboardNotice');
    if (!notice) return;
    notice.textContent = message;
    notice.classList.toggle('form-message-error', isError);
}

async function getBookings() {
    return window.MadarDatabase.getBookings();
}

function formatBookingDate(booking) {
    if (!booking.createdAt) return escapeHtml(booking.date || '—');
    const date = new Date(booking.createdAt);
    return Number.isNaN(date.getTime())
        ? escapeHtml(booking.date || '—')
        : escapeHtml(date.toLocaleDateString('ar', { year: 'numeric', month: 'short', day: 'numeric' }));
}

async function renderBookings(filter = '') {
    const bookings = await getBookings();
    const query = filter.trim().toLocaleLowerCase();
    const filtered = bookings.filter(item =>
        [item.name, item.phone, item.target, item.source, item.message]
            .some(value => String(value || '').toLocaleLowerCase().includes(query))
    );
    const today = new Date().toDateString();
    const bookingsToday = bookings.filter(item => {
        const date = new Date(item.createdAt);
        return !Number.isNaN(date.getTime()) && date.toDateString() === today;
    }).length;
    const customerCount = new Set(bookings.map(item => String(item.phone || item.name))).size;

    document.getElementById('bookingBadge').textContent = String(bookings.length);
    document.getElementById('totalBookings').textContent = String(bookings.length);
    document.getElementById('totalRequests').textContent = String(bookings.length);
    document.getElementById('bookingsToday').textContent = String(bookingsToday);
    document.getElementById('totalCustomers').textContent = String(customerCount);
    document.getElementById('summaryBookings').textContent = String(bookings.length);
    document.getElementById('summaryToday').textContent = String(bookingsToday);
    document.getElementById('summaryCustomers').textContent = String(customerCount);
    document.getElementById('summaryCustomersCard').textContent = String(customerCount);
    document.getElementById('summaryTodayCard').textContent = String(bookingsToday);
    document.getElementById('summaryBookingsCard').textContent = String(bookings.length);
    document.getElementById('todayBookingsCount').textContent = String(bookingsToday);
    document.getElementById('pendingBookingsCount').textContent = String(bookings.length);
    document.getElementById('completedBookingsCount').textContent = '0';

    const recentBody = document.getElementById('recentBookings');
    const allBody = document.getElementById('allBookings');
    const recentBookings = filtered.slice(0, 5);
    const emptyRecent = '<tr><td colspan="4">لا توجد طلبات محفوظة بعد.</td></tr>';
    const emptyAll = '<tr><td colspan="4">لا توجد حجوزات مطابقة للبحث.</td></tr>';

    recentBody.innerHTML = recentBookings.length
        ? recentBookings.map(item => `
            <tr>
                <td>${escapeHtml(item.name)}</td>
                <td>${escapeHtml(item.target)}</td>
                <td>${formatBookingDate(item)}</td>
                <td><span class="status wait">جديد</span></td>
            </tr>
        `).join('')
        : emptyRecent;

    allBody.innerHTML = filtered.length
        ? filtered.map(item => `
            <tr>
                <td>${escapeHtml(item.name)}</td>
                <td>${escapeHtml(item.target)}</td>
                <td>${escapeHtml(item.phone)}</td>
                <td>${formatBookingDate(item)}</td>
            </tr>
        `).join('')
        : emptyAll;
}

function openActionModal(action) {
    const modal = document.getElementById('actionModal');
    const title = document.getElementById('actionModalTitle');
    const nameLabel = document.getElementById('actionNameLabel');
    const phoneLabel = document.getElementById('actionPhoneLabel');
    const detailLabel = document.getElementById('actionDetailLabel');
    const phoneField = document.getElementById('actionPhone');
    modal.dataset.action = action;

    const labels = {
        booking: ['إضافة حجز', 'اسم العميل', 'رقم الهاتف', 'الخدمة / التفاصيل'],
        customer: ['إضافة عميل', 'اسم العميل', 'رقم الهاتف', 'الخدمة'],
        student: ['إضافة طالب', 'اسم الطالب', 'رقم الهاتف', 'التخصص'],
        project: ['مشروع جديد', 'اسم المشروع', 'تاريخ التسليم', 'التفاصيل']
    };
    const config = labels[action] || ['إضافة عنصر', 'الاسم', 'رقم الهاتف', 'التفاصيل'];
    title.textContent = config[0];
    nameLabel.textContent = config[1];
    phoneLabel.textContent = config[2];
    detailLabel.textContent = config[3];
    phoneField.type = action === 'project' ? 'text' : 'tel';
    document.getElementById('dashboardActionForm').reset();
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    document.getElementById('actionName').focus();
}

function closeActionModal() {
    const modal = document.getElementById('actionModal');
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
}

async function exportBookings() {
    const bookings = await getBookings();
    if (!bookings.length) {
        showDashboardNotice('لا توجد حجوزات لتصديرها.');
        return;
    }

    const header = ['الاسم', 'رقم الهاتف', 'الخدمة', 'المصدر', 'التاريخ', 'الرسالة'];
    const rows = bookings.map(item => [
        item.name, item.phone, item.target, item.source, item.date || item.createdAt, item.message
    ].map(value => `"${String(value || '').replaceAll('"', '""')}"`).join(','));
    const csv = '\uFEFF' + [header.join(','), ...rows].join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'madar-tech-bookings.csv';
    link.click();
    URL.revokeObjectURL(url);
}

document.addEventListener('DOMContentLoaded', async () => {
    try {
        const authenticated = await window.MadarDatabase.isAuthenticated();
        if (!authenticated) {
            window.location.href = 'login.html';
            return;
        }
        await renderBookings();
        const savedSettings = await window.MadarDatabase.getSettings();
        const content = savedSettings.content || {};
        if (typeof content.siteName === 'string') {
            document.getElementById('settingSiteName').value = content.siteName;
            document.querySelectorAll('.brand-copy strong').forEach(element => {
                element.textContent = content.siteName;
            });
        }
        if (typeof content.contactEmail === 'string') {
            document.getElementById('settingEmail').value = content.contactEmail;
        }
        if (typeof content.whatsappNumber === 'string') {
            document.getElementById('settingWhatsapp').value = content.whatsappNumber;
        }
    } catch (error) {
        console.error('تعذر تحميل بيانات لوحة الإدارة.', error);
        showDashboardNotice(error.message || 'تعذر الاتصال بخادم قاعدة البيانات. تحقق من تشغيل Apache وMySQL وإعداد الاتصال.', true);
    }

    document.querySelectorAll('[data-target]').forEach(control => {
        control.addEventListener('click', () => showPanel(control.dataset.target));
    });

    document.querySelectorAll('[data-action]').forEach(control => {
        control.addEventListener('click', async () => {
            if (control.dataset.action === 'export') {
                try {
                    await exportBookings();
                } catch (error) {
                    console.error('تعذر تصدير الحجوزات.', error);
                    showDashboardNotice('تعذر تصدير الحجوزات. حاول مرة أخرى.', true);
                }
            } else {
                openActionModal(control.dataset.action);
            }
        });
    });

    document.getElementById('closeActionModal').addEventListener('click', closeActionModal);
    document.getElementById('cancelAction').addEventListener('click', closeActionModal);
    document.getElementById('actionModal').addEventListener('click', event => {
        if (event.target.id === 'actionModal') closeActionModal();
    });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') closeActionModal();
    });

    document.getElementById('dashboardActionForm').addEventListener('submit', async event => {
        event.preventDefault();
        const action = document.getElementById('actionModal').dataset.action;
        if (action !== 'booking') {
            showDashboardNotice('حاليًا يتم حفظ الحجوزات فقط في قاعدة بيانات MySQL.', true);
            return;
        }

        const name = document.getElementById('actionName').value.trim();
        const detail = document.getElementById('actionDetail').value.trim();
        const phone = document.getElementById('actionPhone').value.trim();
        try {
            await window.MadarDatabase.addBooking({
                name,
                phone,
                target: detail,
                source: 'لوحة الإدارة',
                message: ''
            });
            await renderBookings(document.getElementById('dashboardSearch').value);
            showDashboardNotice('تم حفظ الحجز بنجاح.');
            closeActionModal();
        } catch (error) {
            console.error('تعذر حفظ الحجز.', error);
            showDashboardNotice('تعذر حفظ الحجز. حاول مرة أخرى.', true);
        }
    });

    document.getElementById('dashboardSearch').addEventListener('input', async event => {
        try {
            await renderBookings(event.target.value);
        } catch (error) {
            console.error('تعذر البحث في الحجوزات.', error);
            showDashboardNotice('تعذر تحميل الحجوزات.', true);
        }
    });

    document.getElementById('saveSettings').addEventListener('click', async () => {
        try {
            const current = await window.MadarDatabase.getSettings();
            await window.MadarDatabase.saveSettings({
                ...current,
                content: {
                    ...(current.content || {}),
                    siteName: document.getElementById('settingSiteName').value.trim(),
                    contactEmail: document.getElementById('settingEmail').value.trim(),
                    whatsappNumber: document.getElementById('settingWhatsapp').value.replace(/\D/g, '')
                }
            });
            document.querySelectorAll('.brand-copy strong').forEach(element => {
                element.textContent = document.getElementById('settingSiteName').value.trim() || 'Madar Tech';
            });
            showDashboardNotice('تم حفظ الإعدادات بنجاح.');
        } catch (error) {
            console.error('تعذر حفظ الإعدادات.', error);
            showDashboardNotice('تعذر حفظ الإعدادات. حاول مرة أخرى.', true);
        }
    });
});
