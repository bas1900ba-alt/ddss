// تضمين الملفات المطلوبة
// ملاحظة: في بيئة المتصفح، نحتاج إلى تضمين الملفات عبر HTML

// نظام إدارة المستخدمين
class UserManager {
    constructor() {
        this.users = JSON.parse(localStorage.getItem('users')) || [];
        this.currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;
        this.settings = JSON.parse(localStorage.getItem('appSettings')) || {
            companyName: 'مغسلة موتر سبا',
            logo: null,
            background: null,
            whatsapp: '',
            instagram: '',
            deliveryFee: 5,
            packagingFee: 5,
            taxRate: 15
        };
    }

    // إنشاء حساب جديد
    register(username, password) {
        // التحقق من عدم وجود اسم المستخدم مسبقاً
        if (this.users.find(user => user.username === username)) {
            throw new Error('اسم المستخدم موجود بالفعل');
        }

        // إنشاء مستخدم جديد
        const newUser = {
            id: Date.now(),
            username: username,
            password: password,
            role: 'user',
            createdAt: new Date().toISOString()
        };

        this.users.push(newUser);
        localStorage.setItem('users', JSON.stringify(this.users));
        return newUser;
    }

    // تسجيل الدخول
    login(username, password) {
        const user = this.users.find(user => user.username === username && user.password === password);
        if (user) {
            this.currentUser = user;
            localStorage.setItem('currentUser', JSON.stringify(user));
            return user;
        }
        throw new Error('اسم المستخدم أو كلمة المرور غير صحيحة');
    }

    // تسجيل الخروج
    logout() {
        this.currentUser = null;
        localStorage.removeItem('currentUser');
    }

    // التحقق من تسجيل الدخول
    isLoggedIn() {
        return this.currentUser !== null;
    }

    // حفظ الإعدادات
    saveSettings(settings) {
        this.settings = { ...this.settings, ...settings };
        localStorage.setItem('appSettings', JSON.stringify(this.settings));
    }

    // الحصول على الإعدادات
    getSettings() {
        return this.settings;
    }
}

// تهيئة نظام المستخدمين
const userManager = new UserManager();

// عناصر DOM
const authSection = document.getElementById('auth-section');
const dashboard = document.getElementById('dashboard');
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const forgotPasswordForm = document.getElementById('forgot-password-form');
const resetPasswordForm = document.getElementById('reset-password-form');
const showRegister = document.getElementById('show-register');
const showLogin = document.getElementById('show-login');
const forgotPassword = document.getElementById('forgot-password');
const backToLogin = document.getElementById('back-to-login');
const backToForgot = document.getElementById('back-to-forgot');
const registerCard = document.getElementById('register-card');
const forgotPasswordCard = document.getElementById('forgot-password-card');
const resetPasswordCard = document.getElementById('reset-password-card');
const togglePassword = document.getElementById('toggle-password');
const passwordIcon = document.getElementById('password-icon');

// إظهار نموذج التسجيل
showRegister.addEventListener('click', (e) => {
    e.preventDefault();
    hideAllAuthCards();
    registerCard.style.display = 'block';
});

// إظهار نموذج تسجيل الدخول
showLogin.addEventListener('click', (e) => {
    e.preventDefault();
    hideAllAuthCards();
    authSection.querySelector('.card').style.display = 'block';
});

// إظهار نموذج نسيان كلمة السر
forgotPassword.addEventListener('click', (e) => {
    e.preventDefault();
    hideAllAuthCards();
    forgotPasswordCard.style.display = 'block';
});

// العودة لتسجيل الدخول
backToLogin.addEventListener('click', (e) => {
    e.preventDefault();
    hideAllAuthCards();
    authSection.querySelector('.card').style.display = 'block';
});

// العودة لنسيان كلمة السر
backToForgot.addEventListener('click', (e) => {
    e.preventDefault();
    hideAllAuthCards();
    forgotPasswordCard.style.display = 'block';
});

// إظهار/إخفاء كلمة المرور
togglePassword.addEventListener('click', () => {
    const passwordInput = document.getElementById('password');
    const isVisible = passwordInput.type === 'text';

    passwordInput.type = isVisible ? 'password' : 'text';
    passwordIcon.className = isVisible ? 'bi bi-eye-fill' : 'bi bi-eye-slash-fill';
});

// دالة لإخفاء جميع البطاقات
function hideAllAuthCards() {
    const cards = authSection.querySelectorAll('.card');
    cards.forEach(card => card.style.display = 'none');
}

// معالجة تسجيل الدخول
loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const rememberMe = document.getElementById('remember-me').checked;

    try {
        userManager.login(username, password);

        // حفظ تفضيل "تذكرني"
        if (rememberMe) {
            localStorage.setItem('rememberMe', 'true');
        } else {
            localStorage.removeItem('rememberMe');
        }

        showAlert('تم تسجيل الدخول بنجاح!', 'success');
        setTimeout(() => {
            showDashboard();
        }, 1000);
    } catch (error) {
        showAlert(error.message, 'danger');
    }
});

// دالة لعرض التنبيهات
function showAlert(message, type = 'info') {
    // إزالة التنبيهات السابقة
    const existingAlerts = document.querySelectorAll('.alert');
    existingAlerts.forEach(alert => alert.remove());

    // إنشاء تنبيه جديد
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type} alert-dismissible fade show neumorphic-alert`;
    alertDiv.innerHTML = `
        <i class="bi ${getAlertIcon(type)} me-2"></i>
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;

    // إضافة التنبيه للصفحة
    const container = document.querySelector('.container-fluid');
    container.insertBefore(alertDiv, container.firstChild);

    // إزالة التنبيه تلقائياً بعد 5 ثوانٍ
    setTimeout(() => {
        if (alertDiv.parentNode) {
            alertDiv.remove();
        }
    }, 5000);
}

// دالة للحصول على أيقونة التنبيه
function getAlertIcon(type) {
    switch (type) {
        case 'success':
            return 'bi-check-circle-fill';
        case 'danger':
            return 'bi-exclamation-triangle-fill';
        case 'warning':
            return 'bi-exclamation-circle-fill';
        case 'info':
        default:
            return 'bi-info-circle-fill';
    }
}

// معالجة إنشاء الحساب
registerForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const username = document.getElementById('new-username').value;
    const email = document.getElementById('new-email').value;
    const password = document.getElementById('new-password').value;
    const confirmPassword = document.getElementById('confirm-password').value;
    const agreeTerms = document.getElementById('agree-terms').checked;

    if (password !== confirmPassword) {
        showAlert('كلمات المرور غير متطابقة', 'danger');
        return;
    }

    if (!agreeTerms) {
        showAlert('يجب الموافقة على الشروط والأحكام', 'warning');
        return;
    }

    try {
        userManager.register(username, password);
        showAlert('تم إنشاء الحساب بنجاح! يمكنك الآن تسجيل الدخول', 'success');
        setTimeout(() => {
            hideAllAuthCards();
            authSection.querySelector('.card').style.display = 'block';
        }, 2000);
    } catch (error) {
        showAlert(error.message, 'danger');
    }
});

// معالجة نسيان كلمة السر
forgotPasswordForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const username = document.getElementById('reset-username').value;
    const email = document.getElementById('reset-email').value;

    // التحقق من وجود المستخدم
    const user = userManager.users.find(u => u.username === username);
    if (!user) {
        showAlert('اسم المستخدم غير موجود', 'danger');
        return;
    }

    // محاكاة إرسال رمز التحقق
    const verificationCode = Math.floor(100000 + Math.random() * 900000);
    localStorage.setItem('resetCode', verificationCode.toString());
    localStorage.setItem('resetUsername', username);

    showAlert(`تم إرسال رمز التحقق: ${verificationCode} (في التطبيق التجريبي)`, 'success');

    // الانتقال لنموذج إعادة التعيين
    setTimeout(() => {
        hideAllAuthCards();
        resetPasswordCard.style.display = 'block';
    }, 2000);
});

// معالجة إعادة تعيين كلمة السر
resetPasswordForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const verificationCode = document.getElementById('verification-code').value;
    const newPassword = document.getElementById('new-password-reset').value;
    const confirmNewPassword = document.getElementById('confirm-new-password').value;

    const storedCode = localStorage.getItem('resetCode');
    const resetUsername = localStorage.getItem('resetUsername');

    if (verificationCode !== storedCode) {
        showAlert('رمز التحقق غير صحيح', 'danger');
        return;
    }

    if (newPassword !== confirmNewPassword) {
        showAlert('كلمات المرور غير متطابقة', 'danger');
        return;
    }

    if (newPassword.length < 6) {
        showAlert('كلمة المرور يجب أن تكون 6 أحرف على الأقل', 'warning');
        return;
    }

    // تحديث كلمة المرور
    const userIndex = userManager.users.findIndex(u => u.username === resetUsername);
    if (userIndex !== -1) {
        userManager.users[userIndex].password = newPassword;
        localStorage.setItem('users', JSON.stringify(userManager.users));

        // تنظيف البيانات المؤقتة
        localStorage.removeItem('resetCode');
        localStorage.removeItem('resetUsername');

        showAlert('تم إعادة تعيين كلمة المرور بنجاح!', 'success');

        setTimeout(() => {
            hideAllAuthCards();
            authSection.querySelector('.card').style.display = 'block';
        }, 2000);
    }
});

// إظهار لوحة التحكم
function showDashboard() {
    authSection.style.display = 'none';
    dashboard.style.display = 'block';
    loadDashboard();
    
    // تطبيق الإعدادات
    applySettings();
}

// تطبيق الإعدادات (الخلفية، اللوجو، إلخ)
function applySettings() {
    const settings = userManager.getSettings();
    
    // تطبيق الخلفية
    if (settings.background) {
        document.body.style.backgroundImage = `url(${settings.background})`;
        document.body.style.backgroundSize = 'cover';
        document.body.style.backgroundAttachment = 'fixed';
    }
    
    // تطبيق اسم المؤسسة في الشريط العلوي
    const companyNameElement = document.querySelector('.sidebar h4');
    if (companyNameElement) {
        companyNameElement.textContent = settings.companyName;
    }
}

// تحميل لوحة التحكم
function loadDashboard() {
    dashboard.innerHTML = `
        <div class="col-md-2 sidebar no-print">
            <div class="d-flex flex-column h-100">
                <div>
                    <h4 class="text-center py-3">مغسلة موتر سبا</h4>
                    <hr>
                    <a href="#" class="nav-link active" data-page="dashboard">
                        <i class="bi bi-speedometer2 me-2"></i> لوحة التحكم
                    </a>
                    <a href="#" class="nav-link" data-page="pos">
                        <i class="bi bi-shop me-2"></i> نقطة البيع
                    </a>
                    <a href="#" class="nav-link" data-page="orders">
                        <i class="bi bi-list-check me-2"></i> طلبات العملاء
                    </a>
                    <a href="#" class="nav-link" data-page="customers">
                        <i class="bi bi-people me-2"></i> إدارة العملاء
                    </a>
                    <a href="#" class="nav-link" data-page="services">
                        <i class="bi bi-tools me-2"></i> إدارة الخدمات
                    </a>
                    <a href="#" class="nav-link" data-page="invoices">
                        <i class="bi bi-receipt me-2"></i> الفواتير
                    </a>
                    <a href="#" class="nav-link" data-page="expenses">
                        <i class="bi bi-cash-coin me-2"></i> المصروفات
                    </a>
                    <a href="#" class="nav-link" data-page="equipment">
                        <i class="bi bi-gear-wide-connected me-2"></i> المعدات
                    </a>
                    <a href="#" class="nav-link" data-page="employees">
                        <i class="bi bi-person-badge me-2"></i> الموظفين
                    </a>
                    <a href="#" class="nav-link" data-page="reports">
                        <i class="bi bi-bar-chart me-2"></i> التقارير
                    </a>
                    <a href="#" class="nav-link" data-page="whatsapp">
                        <i class="bi bi-whatsapp me-2"></i> قوالب الواتساب
                    </a>
                    <a href="#" class="nav-link" data-page="settings">
                        <i class="bi bi-gear me-2"></i> الإعدادات
                    </a>
                </div>
                <div class="mt-auto">
                    <div class="social-links text-center py-3">
                        <a href="#" id="whatsapp-link" class="text-decoration-none me-3" style="display: none;">
                            <i class="bi bi-whatsapp text-success fs-4"></i>
                        </a>
                        <a href="#" id="instagram-link" class="text-decoration-none" style="display: none;">
                            <i class="bi bi-instagram text-danger fs-4"></i>
                        </a>
                    </div>
                    <hr>
                    <a href="#" class="nav-link" id="logout-btn">
                        <i class="bi bi-box-arrow-right me-2"></i> تسجيل الخروج
                    </a>
                </div>
            </div>
        </div>
        <div class="col-md-10 main-content">
            <div id="page-content">
                <!-- سيتم تحميل المحتوى هنا -->
            </div>
        </div>
    `;

    // إضافة مستمعات الأحداث للقائمة
    document.querySelectorAll('.nav-link[data-page]').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
            link.classList.add('active');
            loadPage(link.dataset.page);
        });
    });

    // تسجيل الخروج
    document.getElementById('logout-btn').addEventListener('click', (e) => {
        e.preventDefault();
        userManager.logout();
        dashboard.style.display = 'none';
        authSection.style.display = 'block';
        // إعادة تعيين الخلفية
        document.body.style.backgroundImage = 'none';
    });

    // تحميل الصفحة الافتراضية
    loadPage('dashboard');
    
    // تحديث روابط وسائل التواصل الاجتماعي
    updateSocialLinks();
}

// تحديث روابط وسائل التواصل الاجتماعي
function updateSocialLinks() {
    const settings = userManager.getSettings();
    
    const whatsappLink = document.getElementById('whatsapp-link');
    const instagramLink = document.getElementById('instagram-link');
    
    if (whatsappLink && settings.whatsapp) {
        whatsappLink.href = settings.whatsapp;
        whatsappLink.style.display = 'inline';
    }
    
    if (instagramLink && settings.instagram) {
        instagramLink.href = settings.instagram;
        instagramLink.style.display = 'inline';
    }
}

// تحميل الصفحة المطلوبة
function loadPage(page) {
    const content = document.getElementById('page-content');
    
    switch(page) {
        case 'dashboard':
            content.innerHTML = `
                <div class="row">
                    <div class="col-md-12">
                        <h2>لوحة التحكم</h2>
                        <hr>
                    </div>
                </div>
                <div class="row">
                    <div class="col-md-3">
                        <div class="neumorphic-card stat-card">
                            <i class="bi bi-currency-dollar icon-lg text-primary"></i>
                            <div class="stat-number" id="total-income">0</div>
                            <div class="stat-label">إجمالي الدخل</div>
                        </div>
                    </div>
                    <div class="col-md-3">
                        <div class="neumorphic-card stat-card">
                            <i class="bi bi-box-seam icon-lg text-success"></i>
                            <div class="stat-number" id="total-products">0</div>
                            <div class="stat-label">عدد المنتجات</div>
                        </div>
                    </div>
                    <div class="col-md-3">
                        <div class="neumorphic-card stat-card">
                            <i class="bi bi-people icon-lg text-warning"></i>
                            <div class="stat-number" id="total-customers">0</div>
                            <div class="stat-label">عدد العملاء</div>
                        </div>
                    </div>
                    <div class="col-md-3">
                        <div class="neumorphic-card stat-card">
                            <i class="bi bi-receipt icon-lg text-danger"></i>
                            <div class="stat-number" id="total-invoices">0</div>
                            <div class="stat-label">عدد الفواتير</div>
                        </div>
                    </div>
                </div>
                <div class="row mt-4">
                    <div class="col-md-12">
                        <div class="neumorphic-card">
                            <div class="card-body">
                                <h5>آخر العمليات</h5>
                                <div id="recent-activities">
                                    <p class="text-center py-5">لا توجد عمليات حديثة</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            updateDashboardStats();
            break;
            
        case 'products':
            // تحميل مكتبة المنتجات
            if (typeof loadProductsPage === 'function') {
                content.innerHTML = `
                    <div class="row">
                        <div class="col-md-12">
                            <h2>إدارة المنتجات</h2>
                            <hr>
                        </div>
                    </div>
                    <div class="row">
                        <div class="col-md-12">
                            <div class="neumorphic-card">
                                <div class="card-body">
                                    <div class="d-flex justify-content-between align-items-center mb-3">
                                        <h5>قائمة المنتجات</h5>
                                        <button class="btn btn-primary" id="add-product-btn">
                                            <i class="bi bi-plus-circle"></i> إضافة منتج
                                        </button>
                                    </div>
                                    <div class="table-responsive">
                                        <table class="table table-hover">
                                            <thead>
                                                <tr>
                                                    <th>الاسم</th>
                                                    <th>السعر</th>
                                                    <th>الكمية</th>
                                                    <th>الإجراءات</th>
                                                </tr>
                                            </thead>
                                            <tbody id="products-table-body">
                                                <tr>
                                                    <td colspan="4" class="text-center">جارٍ التحميل...</td>
                                                </tr>
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
                setTimeout(loadProductsPage, 100);
            } else {
                content.innerHTML = '<p>جارٍ تحميل مكتبة المنتجات...</p>';
            }
            break;
            
        case 'customers':
            // تحميل مكتبة العملاء
            if (typeof loadCustomersPage === 'function') {
                content.innerHTML = `
                    <div class="row">
                        <div class="col-md-12">
                            <h2>إدارة العملاء</h2>
                            <hr>
                        </div>
                    </div>
                    <div class="row">
                        <div class="col-md-12">
                            <div class="neumorphic-card">
                                <div class="card-body">
                                    <div class="d-flex justify-content-between align-items-center mb-3">
                                        <h5>قائمة العملاء</h5>
                                        <button class="btn btn-primary" id="add-customer-btn">
                                            <i class="bi bi-plus-circle"></i> إضافة عميل
                                        </button>
                                    </div>
                                    <div class="table-responsive">
                                        <table class="table table-hover">
                                            <thead>
                                                <tr>
                                                    <th>الاسم</th>
                                                    <th>رقم الهاتف</th>
                                                    <th>النقاط</th>
                                                    <th>الإجراءات</th>
                                                </tr>
                                            </thead>
                                            <tbody id="customers-table-body">
                                                <tr>
                                                    <td colspan="4" class="text-center">جارٍ التحميل...</td>
                                                </tr>
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
                setTimeout(loadCustomersPage, 100);
            } else {
                content.innerHTML = '<p>جارٍ تحميل مكتبة العملاء...</p>';
            }
            break;
            
        case 'invoices':
            // تحميل مكتبة الفواتير
            if (typeof loadInvoicesPage === 'function') {
                content.innerHTML = `
                    <div class="row">
                        <div class="col-md-12">
                            <h2>الفواتير</h2>
                            <hr>
                        </div>
                    </div>
                    <div class="row">
                        <div class="col-md-12">
                            <div class="neumorphic-card">
                                <div class="card-body">
                                    <div class="d-flex justify-content-between align-items-center mb-3">
                                        <h5>قائمة الفواتير</h5>
                                        <button class="btn btn-primary" id="add-invoice-btn">
                                            <i class="bi bi-plus-circle"></i> إنشاء فاتورة
                                        </button>
                                    </div>
                                    <div class="table-responsive">
                                        <table class="table table-hover">
                                            <thead>
                                                <tr>
                                                    <th>رقم الفاتورة</th>
                                                    <th>العميل</th>
                                                    <th>التاريخ</th>
                                                    <th>الإجمالي</th>
                                                    <th>الإجراءات</th>
                                                </tr>
                                            </thead>
                                            <tbody id="invoices-table-body">
                                                <tr>
                                                    <td colspan="5" class="text-center">جارٍ التحميل...</td>
                                                </tr>
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
                setTimeout(loadInvoicesPage, 100);
            } else {
                content.innerHTML = '<p>جارٍ تحميل مكتبة الفواتير...</p>';
            }
            break;
            
        case 'reports':
            // تحميل مكتبة التقارير
            if (typeof loadReportsPage === 'function') {
                content.innerHTML = `
                    <div class="row">
                        <div class="col-md-12">
                            <h2>التقارير والإحصائيات</h2>
                            <hr>
                        </div>
                    </div>
                    <div class="row">
                        <div class="col-md-12">
                            <div class="neumorphic-card">
                                <div class="card-body">
                                    <div class="d-flex justify-content-between align-items-center mb-3">
                                        <h5>تقارير المبيعات</h5>
                                        <div>
                                            <button class="btn btn-success me-2" id="export-data-btn">
                                                <i class="bi bi-box-arrow-down"></i> تصدير البيانات
                                            </button>
                                            <button class="btn btn-primary" id="import-data-btn">
                                                <i class="bi bi-box-arrow-up"></i> استيراد البيانات
                                            </button>
                                        </div>
                                    </div>
                                    <div class="chart-container">
                                        <canvas id="sales-chart"></canvas>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="row mt-4">
                        <div class="col-md-4">
                            <div class="neumorphic-card stat-card">
                                <h5>المبيعات اليومية</h5>
                                <div id="daily-sales">
                                    <p class="text-center py-3">جارٍ التحميل...</p>
                                </div>
                            </div>
                        </div>
                        <div class="col-md-4">
                            <div class="neumorphic-card stat-card">
                                <h5>المبيعات الأسبوعية</h5>
                                <div id="weekly-sales">
                                    <p class="text-center py-3">جارٍ التحميل...</p>
                                </div>
                            </div>
                        </div>
                        <div class="col-md-4">
                            <div class="neumorphic-card stat-card">
                                <h5>المبيعات الشهرية</h5>
                                <div id="monthly-sales">
                                    <p class="text-center py-3">جارٍ التحميل...</p>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="row mt-4">
                        <div class="col-md-6">
                            <div class="neumorphic-card">
                                <div class="card-body">
                                    <h5>أكثر المنتجات مبيعاً</h5>
                                    <div id="top-products">
                                        <p class="text-center py-3">جارٍ التحميل...</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="col-md-6">
                            <div class="neumorphic-card">
                                <div class="card-body">
                                    <h5>تحليل الأرباح</h5>
                                    <div id="profit-analysis">
                                        <p class="text-center py-3">جارٍ التحميل...</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="row mt-4">
                        <div class="col-md-12">
                            <div class="neumorphic-card">
                                <div class="card-body">
                                    <h5>إحصائيات العملاء</h5>
                                    <div id="customer-stats">
                                        <p class="text-center py-3">جارٍ التحميل...</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
                setTimeout(loadReportsPage, 100);
            } else {
                content.innerHTML = '<p>جارٍ تحميل مكتبة التقارير...</p>';
            }
            break;
            
        case 'pos':
            content.innerHTML = `
                <div class="row">
                    <div class="col-md-12">
                        <h2>نقطة البيع</h2>
                        <hr>
                    </div>
                </div>
                <div class="row">
                    <div class="col-md-8">
                        <div class="neumorphic-card">
                            <div class="card-body">
                                <h5>إنشاء طلب جديد</h5>
                                <form id="pos-form">
                                    <div class="row">
                                        <div class="col-md-6">
                                            <div class="mb-3">
                                                <label for="pos-customer-name" class="form-label">اسم العميل</label>
                                                <input type="text" class="form-control neumorphic-input" id="pos-customer-name" required>
                                            </div>
                                            <div class="mb-3">
                                                <label for="pos-customer-phone" class="form-label">رقم الهاتف</label>
                                                <input type="text" class="form-control neumorphic-input" id="pos-customer-phone">
                                            </div>
                                        </div>
                                        <div class="col-md-6">
                                            <div class="mb-3">
                                                <label for="pos-car-model" class="form-label">نوع السيارة</label>
                                                <input type="text" class="form-control neumorphic-input" id="pos-car-model" required>
                                            </div>
                                            <div class="mb-3">
                                                <label for="pos-car-plate" class="form-label">رقم اللوحة</label>
                                                <input type="text" class="form-control neumorphic-input" id="pos-car-plate" required>
                                            </div>
                                        </div>
                                    </div>

                                    <div class="row">
                                        <div class="col-md-12">
                                            <h6>الخدمات المطلوبة:</h6>
                                            <div class="row" id="services-list">
                                                <!-- سيتم تحميل الخدمات هنا -->
                                            </div>
                                        </div>
                                    </div>

                                    <div class="row mt-3">
                                        <div class="col-md-6">
                                            <div class="form-check">
                                                <input class="form-check-input" type="checkbox" id="delivery-checkbox">
                                                <label class="form-check-label" for="delivery-checkbox">
                                                    توصيل (5 ريال إضافية)
                                                </label>
                                            </div>
                                        </div>
                                        <div class="col-md-6">
                                            <div class="form-check">
                                                <input class="form-check-input" type="checkbox" id="packaging-checkbox">
                                                <label class="form-check-label" for="packaging-checkbox">
                                                    تكييس (5 ريال إضافية)
                                                </label>
                                            </div>
                                        </div>
                                    </div>

                                    <div class="row mt-3">
                                        <div class="col-md-6">
                                            <label for="payment-method" class="form-label">طريقة الدفع</label>
                                            <select class="form-control neumorphic-input" id="payment-method">
                                                <option value="cash">نقداً</option>
                                                <option value="card">بطاقة ائتمان</option>
                                                <option value="transfer">تحويل بنكي</option>
                                            </select>
                                        </div>
                                        <div class="col-md-6">
                                            <label for="pos-car-image" class="form-label">صورة السيارة (اختياري)</label>
                                            <input type="file" class="form-control" id="pos-car-image" accept="image/*">
                                        </div>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                    <div class="col-md-4">
                        <div class="neumorphic-card">
                            <div class="card-body">
                                <h5>ملخص الطلب</h5>
                                <div id="order-summary">
                                    <p class="text-center">لا توجد خدمات محددة</p>
                                </div>
                                <hr>
                                <div class="d-grid">
                                    <button class="btn btn-primary" id="create-order-btn">
                                        <i class="bi bi-check-circle"></i> إنشاء الطلب
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            loadPOSPage();
            break;

        case 'orders':
            content.innerHTML = `
                <div class="row">
                    <div class="col-md-12">
                        <h2>طلبات العملاء</h2>
                        <hr>
                    </div>
                </div>
                <div class="row">
                    <div class="col-md-12">
                        <div class="neumorphic-card">
                            <div class="card-body">
                                <div class="row mb-3">
                                    <div class="col-md-3">
                                        <div class="neumorphic-card stat-card">
                                            <i class="bi bi-clock icon-lg text-warning"></i>
                                            <div class="stat-number" id="pending-orders">0</div>
                                            <div class="stat-label">قيد التنفيذ</div>
                                        </div>
                                    </div>
                                    <div class="col-md-3">
                                        <div class="neumorphic-card stat-card">
                                            <i class="bi bi-check-circle icon-lg text-success"></i>
                                            <div class="stat-number" id="completed-orders">0</div>
                                            <div class="stat-label">مكتملة</div>
                                        </div>
                                    </div>
                                    <div class="col-md-3">
                                        <div class="neumorphic-card stat-card">
                                            <i class="bi bi-truck icon-lg text-info"></i>
                                            <div class="stat-number" id="delivered-orders">0</div>
                                            <div class="stat-label">تم التسليم</div>
                                        </div>
                                    </div>
                                    <div class="col-md-3">
                                        <div class="neumorphic-card stat-card">
                                            <i class="bi bi-car-front icon-lg text-primary"></i>
                                            <div class="stat-number" id="total-cars">0</div>
                                            <div class="stat-label">إجمالي السيارات</div>
                                        </div>
                                    </div>
                                </div>

                                <div class="table-responsive">
                                    <table class="table table-hover">
                                        <thead>
                                            <tr>
                                                <th>رقم الطلب</th>
                                                <th>العميل</th>
                                                <th>نوع السيارة</th>
                                                <th>رقم اللوحة</th>
                                                <th>الحالة</th>
                                                <th>التاريخ</th>
                                                <th>الإجراءات</th>
                                            </tr>
                                        </thead>
                                        <tbody id="orders-table-body">
                                            <tr>
                                                <td colspan="7" class="text-center">جارٍ التحميل...</td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            loadOrdersPage();
            break;

        case 'services':
            content.innerHTML = `
                <div class="row">
                    <div class="col-md-12">
                        <h2>إدارة الخدمات</h2>
                        <hr>
                    </div>
                </div>
                <div class="row">
                    <div class="col-md-12">
                        <div class="neumorphic-card">
                            <div class="card-body">
                                <div class="d-flex justify-content-between align-items-center mb-3">
                                    <h5>قائمة الخدمات</h5>
                                    <button class="btn btn-primary" id="add-service-btn">
                                        <i class="bi bi-plus-circle"></i> إضافة خدمة
                                    </button>
                                </div>
                                <div class="table-responsive">
                                    <table class="table table-hover">
                                        <thead>
                                            <tr>
                                                <th>اسم الخدمة</th>
                                                <th>السعر</th>
                                                <th>المدة المتوقعة</th>
                                                <th>الفئة</th>
                                                <th>الإجراءات</th>
                                            </tr>
                                        </thead>
                                        <tbody id="services-table-body">
                                            <tr>
                                                <td colspan="5" class="text-center">جارٍ التحميل...</td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            loadServicesPage();
            break;

        case 'expenses':
            content.innerHTML = `
                <div class="row">
                    <div class="col-md-12">
                        <h2>إدارة المصروفات</h2>
                        <hr>
                    </div>
                </div>
                <div class="row">
                    <div class="col-md-6">
                        <div class="neumorphic-card">
                            <div class="card-body">
                                <h5>إحصائيات المصروفات</h5>
                                <div id="expenses-stats">
                                    <p class="text-center py-3">جارٍ التحميل...</p>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="col-md-6">
                        <div class="neumorphic-card">
                            <div class="card-body">
                                <h5>إضافة مصروف جديد</h5>
                                <form id="expense-form">
                                    <div class="mb-3">
                                        <label for="expense-title" class="form-label">عنوان المصروف</label>
                                        <input type="text" class="form-control neumorphic-input" id="expense-title" required>
                                    </div>
                                    <div class="mb-3">
                                        <label for="expense-amount" class="form-label">المبلغ</label>
                                        <input type="number" class="form-control neumorphic-input" id="expense-amount" step="0.01" min="0" required>
                                    </div>
                                    <div class="mb-3">
                                        <label for="expense-date" class="form-label">التاريخ</label>
                                        <input type="date" class="form-control neumorphic-input" id="expense-date" value="${new Date().toISOString().split('T')[0]}" required>
                                    </div>
                                    <div class="mb-3">
                                        <label for="expense-payment-method" class="form-label">طريقة الدفع</label>
                                        <select class="form-control neumorphic-input" id="expense-payment-method">
                                            <option value="cash">نقداً</option>
                                            <option value="card">بطاقة ائتمان</option>
                                            <option value="transfer">تحويل بنكي</option>
                                        </select>
                                    </div>
                                    <div class="mb-3">
                                        <label for="expense-description" class="form-label">الوصف</label>
                                        <textarea class="form-control neumorphic-input" id="expense-description" rows="3"></textarea>
                                    </div>
                                    <button type="submit" class="btn btn-primary">حفظ المصروف</button>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="row mt-4">
                    <div class="col-md-12">
                        <div class="neumorphic-card">
                            <div class="card-body">
                                <h5>قائمة المصروفات</h5>
                                <div class="table-responsive">
                                    <table class="table table-hover">
                                        <thead>
                                            <tr>
                                                <th>العنوان</th>
                                                <th>المبلغ</th>
                                                <th>التاريخ</th>
                                                <th>طريقة الدفع</th>
                                                <th>الإجراءات</th>
                                            </tr>
                                        </thead>
                                        <tbody id="expenses-table-body">
                                            <tr>
                                                <td colspan="5" class="text-center">جارٍ التحميل...</td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            loadExpensesPage();
            break;

        case 'equipment':
            content.innerHTML = `
                <div class="row">
                    <div class="col-md-12">
                        <h2>إدارة المعدات</h2>
                        <hr>
                    </div>
                </div>
                <div class="row">
                    <div class="col-md-12">
                        <div class="neumorphic-card">
                            <div class="card-body">
                                <div class="row mb-3">
                                    <div class="col-md-3">
                                        <div class="neumorphic-card stat-card">
                                            <i class="bi bi-gear icon-lg text-primary"></i>
                                            <div class="stat-number" id="total-equipment">0</div>
                                            <div class="stat-label">إجمالي المعدات</div>
                                        </div>
                                    </div>
                                    <div class="col-md-3">
                                        <div class="neumorphic-card stat-card">
                                            <i class="bi bi-check-circle icon-lg text-success"></i>
                                            <div class="stat-number" id="available-equipment">0</div>
                                            <div class="stat-label">متاحة</div>
                                        </div>
                                    </div>
                                    <div class="col-md-3">
                                        <div class="neumorphic-card stat-card">
                                            <i class="bi bi-tools icon-lg text-warning"></i>
                                            <div class="stat-number" id="in-use-equipment">0</div>
                                            <div class="stat-label">قيد الاستخدام</div>
                                        </div>
                                    </div>
                                    <div class="col-md-3">
                                        <div class="neumorphic-card stat-card">
                                            <i class="bi bi-wrench icon-lg text-danger"></i>
                                            <div class="stat-number" id="maintenance-equipment">0</div>
                                            <div class="stat-label">تحت الصيانة</div>
                                        </div>
                                    </div>
                                </div>

                                <div class="d-flex justify-content-between align-items-center mb-3">
                                    <h5>قائمة المعدات</h5>
                                    <button class="btn btn-primary" id="add-equipment-btn">
                                        <i class="bi bi-plus-circle"></i> إضافة معدات
                                    </button>
                                </div>
                                <div class="table-responsive">
                                    <table class="table table-hover">
                                        <thead>
                                            <tr>
                                                <th>اسم المعدات</th>
                                                <th>النوع</th>
                                                <th>الحالة</th>
                                                <th>تاريخ الشراء</th>
                                                <th>الإجراءات</th>
                                            </tr>
                                        </thead>
                                        <tbody id="equipment-table-body">
                                            <tr>
                                                <td colspan="5" class="text-center">جارٍ التحميل...</td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            loadEquipmentPage();
            break;

        case 'employees':
            content.innerHTML = `
                <div class="row">
                    <div class="col-md-12">
                        <h2>إدارة الموظفين</h2>
                        <hr>
                    </div>
                </div>
                <div class="row">
                    <div class="col-md-12">
                        <div class="neumorphic-card">
                            <div class="card-body">
                                <div class="d-flex justify-content-between align-items-center mb-3">
                                    <h5>قائمة الموظفين</h5>
                                    <button class="btn btn-primary" id="add-employee-btn">
                                        <i class="bi bi-plus-circle"></i> إضافة موظف
                                    </button>
                                </div>
                                <div class="table-responsive">
                                    <table class="table table-hover">
                                        <thead>
                                            <tr>
                                                <th>الاسم</th>
                                                <th>رقم الهاتف</th>
                                                <th>المنصب</th>
                                                <th>الراتب</th>
                                                <th>تاريخ التوظيف</th>
                                                <th>الإجراءات</th>
                                            </tr>
                                        </thead>
                                        <tbody id="employees-table-body">
                                            <tr>
                                                <td colspan="6" class="text-center">جارٍ التحميل...</td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            loadEmployeesPage();
            break;

        case 'whatsapp':
            content.innerHTML = `
                <div class="row">
                    <div class="col-md-12">
                        <h2>قوالب رسائل الواتساب</h2>
                        <hr>
                    </div>
                </div>
                <div class="row">
                    <div class="col-md-12">
                        <div class="neumorphic-card">
                            <div class="card-body">
                                <div class="d-flex justify-content-between align-items-center mb-3">
                                    <h5>قوالب الرسائل</h5>
                                    <button class="btn btn-primary" id="add-template-btn">
                                        <i class="bi bi-plus-circle"></i> إضافة قالب
                                    </button>
                                </div>
                                <div class="table-responsive">
                                    <table class="table table-hover">
                                        <thead>
                                            <tr>
                                                <th>اسم القالب</th>
                                                <th>النوع</th>
                                                <th>المحتوى</th>
                                                <th>الإجراءات</th>
                                            </tr>
                                        </thead>
                                        <tbody id="templates-table-body">
                                            <tr>
                                                <td colspan="4" class="text-center">جارٍ التحميل...</td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            loadWhatsappTemplatesPage();
            break;

        case 'settings':
            const settings = userManager.getSettings();
            content.innerHTML = `
                <div class="row">
                    <div class="col-md-12">
                        <h2>الإعدادات</h2>
                        <hr>
                    </div>
                </div>
                <div class="row">
                    <div class="col-md-12">
                        <div class="neumorphic-card">
                            <div class="card-body">
                                <h5>معلومات المؤسسة</h5>
                                <div class="mb-3">
                                    <label for="company-name" class="form-label">اسم المؤسسة</label>
                                    <input type="text" class="form-control neumorphic-input" id="company-name" value="${settings.companyName}">
                                </div>
                                <div class="mb-3">
                                    <label for="company-logo" class="form-label">شعار المؤسسة</label>
                                    <input type="file" class="form-control" id="company-logo" accept="image/*">
                                    ${settings.logo ? `<img src="${settings.logo}" class="img-fluid mt-2" style="max-height: 100px;">` : ''}
                                </div>
                                <div class="mb-3">
                                    <label for="company-background" class="form-label">الخلفية</label>
                                    <input type="file" class="form-control" id="company-background" accept="image/*">
                                    ${settings.background ? `<img src="${settings.background}" class="img-fluid mt-2" style="max-height: 100px;">` : ''}
                                </div>
                                <button class="btn btn-primary" id="save-settings">حفظ الإعدادات</button>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="row mt-4">
                    <div class="col-md-12">
                        <div class="neumorphic-card">
                            <div class="card-body">
                                <h5>وسائل التواصل الاجتماعي</h5>
                                <div class="mb-3">
                                    <label for="whatsapp" class="form-label">رابط واتساب</label>
                                    <input type="text" class="form-control neumorphic-input" id="whatsapp" value="${settings.whatsapp}">
                                </div>
                                <div class="mb-3">
                                    <label for="instagram" class="form-label">رابط إنستغرام</label>
                                    <input type="text" class="form-control neumorphic-input" id="instagram" value="${settings.instagram}">
                                </div>
                                <button class="btn btn-primary" id="save-social">حفظ الروابط</button>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            
            // إضافة مستمعات الأحداث لحفظ الإعدادات
            document.getElementById('save-settings').addEventListener('click', saveSettings);
            document.getElementById('save-social').addEventListener('click', saveSocialLinks);
            break;
            
        default:
            content.innerHTML = '<h2>الصفحة غير موجودة</h2>';
    }
}

// حفظ الإعدادات
function saveSettings() {
    const companyName = document.getElementById('company-name').value;
    const logoFile = document.getElementById('company-logo').files[0];
    const backgroundFile = document.getElementById('company-background').files[0];
    
    const settings = {
        companyName: companyName
    };
    
    // معالجة شعار المؤسسة
    if (logoFile) {
        const reader = new FileReader();
        reader.onload = function(e) {
            settings.logo = e.target.result;
            userManager.saveSettings(settings);
            applySettings();
            alert('تم حفظ الإعدادات بنجاح');
        };
        reader.readAsDataURL(logoFile);
    } 
    // معالجة الخلفية
    else if (backgroundFile) {
        const reader = new FileReader();
        reader.onload = function(e) {
            settings.background = e.target.result;
            userManager.saveSettings(settings);
            applySettings();
            alert('تم حفظ الإعدادات بنجاح');
        };
        reader.readAsDataURL(backgroundFile);
    } 
    // حفظ باقي الإعدادات
    else {
        userManager.saveSettings(settings);
        applySettings();
        alert('تم حفظ الإعدادات بنجاح');
    }
}

// حفظ روابط وسائل التواصل الاجتماعي
function saveSocialLinks() {
    const whatsapp = document.getElementById('whatsapp').value;
    const instagram = document.getElementById('instagram').value;
    
    const settings = {
        whatsapp: whatsapp,
        instagram: instagram,
    };
    
    userManager.saveSettings(settings);
    updateSocialLinks();
    alert('تم حفظ الروابط بنجاح');
}

// تحديث إحصائيات لوحة التحكم
function updateDashboardStats() {
    // الحصول على البيانات من localStorage
    const products = JSON.parse(localStorage.getItem('products')) || [];
    const customers = JSON.parse(localStorage.getItem('customers')) || [];
    const invoices = JSON.parse(localStorage.getItem('invoices')) || [];
    
    // حساب الإجماليات
    const totalIncome = invoices.reduce((sum, invoice) => sum + invoice.total, 0);
    const totalProducts = products.length;
    const totalCustomers = customers.length;
    const totalInvoices = invoices.length;
    
    // تحديث العناصر في الصفحة
    document.getElementById('total-income').textContent = totalIncome.toFixed(2);
    document.getElementById('total-products').textContent = totalProducts;
    document.getElementById('total-customers').textContent = totalCustomers;
    document.getElementById('total-invoices').textContent = totalInvoices;
}

// التحقق من تسجيل الدخول عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', () => {
    // التحقق من ميزة "تذكرني"
    const rememberMe = localStorage.getItem('rememberMe');
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));

    if (rememberMe === 'true' && currentUser) {
        // التحقق من صحة البيانات المحفوظة
        const userExists = userManager.users.find(u => u.id === currentUser.id);
        if (userExists) {
            userManager.currentUser = currentUser;
            showDashboard();
            return;
        }
    }

    // التحقق العادي من تسجيل الدخول
    if (userManager.isLoggedIn()) {
        showDashboard();
    } else {
        // إظهار نموذج تسجيل الدخول
        authSection.style.display = 'block';
        dashboard.style.display = 'none';
    }
});

// إنشاء حساب افتراضي للمسؤول إذا لم يكن هناك مستخدمين
document.addEventListener('DOMContentLoaded', () => {
    if (userManager.users.length === 0) {
        try {
            userManager.register('admin', 'admin123');
            // تحديث المستخدم ليكون مسؤولاً
            const users = JSON.parse(localStorage.getItem('users')) || [];
            const adminUser = users.find(user => user.username === 'admin');
            if (adminUser) {
                adminUser.role = 'admin';
                adminUser.email = 'admin@motorsspa.com';
                localStorage.setItem('users', JSON.stringify(users));
            }
        } catch (e) {
            // تجاهل الخطأ إذا كان الحساب موجوداً بالفعل
        }
    }
});

// تحسينات للتحقق من صحة النماذج
document.addEventListener('DOMContentLoaded', () => {
    // إضافة تأثيرات للحقول عند التركيز
    const inputs = document.querySelectorAll('.form-control');
    inputs.forEach(input => {
        input.addEventListener('focus', function() {
            this.parentElement.classList.add('focused');
        });

        input.addEventListener('blur', function() {
            this.parentElement.classList.remove('focused');
        });
    });

    // تحسين عرض النماذج
    const cards = document.querySelectorAll('.card');
    cards.forEach((card, index) => {
        card.style.animationDelay = `${index * 0.1}s`;
        card.classList.add('animate-in');
    });
});

// تحميل المكتبات الإضافية عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', () => {
    // إنشاء عنصر script لتحميل مكتبة المنتجات
    const productsScript = document.createElement('script');
    productsScript.src = 'js/products.js';
    productsScript.onload = function() {
        console.log('مكتبة المنتجات تم تحميلها');
    };
    document.head.appendChild(productsScript);
    
    // إنشاء عنصر script لتحميل مكتبة العملاء
    const customersScript = document.createElement('script');
    customersScript.src = 'js/customers.js';
    customersScript.onload = function() {
        console.log('مكتبة العملاء تم تحميلها');
    };
    document.head.appendChild(customersScript);
    
    // إنشاء عنصر script لتحميل مكتبة الفواتير
    const invoicesScript = document.createElement('script');
    invoicesScript.src = 'js/invoices.js';
    invoicesScript.onload = function() {
        console.log('مكتبة الفواتير تم تحميلها');
    };
    document.head.appendChild(invoicesScript);
    
    // إنشاء عنصر script لتحميل مكتبة التقارير
    const reportsScript = document.createElement('script');
    reportsScript.src = 'js/reports.js';
    reportsScript.onload = function() {
        console.log('مكتبة التقارير تم تحميلها');
    };
    document.head.appendChild(reportsScript);

    // إنشاء عنصر script لتحميل مكتبة نقطة البيع
    const posScript = document.createElement('script');
    posScript.src = 'js/pos.js';
    posScript.onload = function() {
        console.log('مكتبة نقطة البيع تم تحميلها');
    };
    document.head.appendChild(posScript);

    // إنشاء عنصر script لتحميل مكتبة الطلبات
    const ordersScript = document.createElement('script');
    ordersScript.src = 'js/orders.js';
    ordersScript.onload = function() {
        console.log('مكتبة الطلبات تم تحميلها');
    };
    document.head.appendChild(ordersScript);

    // إنشاء عنصر script لتحميل مكتبة الخدمات
    const servicesScript = document.createElement('script');
    servicesScript.src = 'js/services.js';
    servicesScript.onload = function() {
        console.log('مكتبة الخدمات تم تحميلها');
    };
    document.head.appendChild(servicesScript);

    // إنشاء عنصر script لتحميل مكتبة المصروفات
    const expensesScript = document.createElement('script');
    expensesScript.src = 'js/expenses.js';
    expensesScript.onload = function() {
        console.log('مكتبة المصروفات تم تحميلها');
    };
    document.head.appendChild(expensesScript);

    // إنشاء عنصر script لتحميل مكتبة المعدات
    const equipmentScript = document.createElement('script');
    equipmentScript.src = 'js/equipment.js';
    equipmentScript.onload = function() {
        console.log('مكتبة المعدات تم تحميلها');
    };
    document.head.appendChild(equipmentScript);

    // إنشاء عنصر script لتحميل مكتبة الموظفين
    const employeesScript = document.createElement('script');
    employeesScript.src = 'js/employees.js';
    employeesScript.onload = function() {
        console.log('مكتبة الموظفين تم تحميلها');
    };
    document.head.appendChild(employeesScript);

    // إنشاء عنصر script لتحميل مكتبة الواتساب
    const whatsappScript = document.createElement('script');
    whatsappScript.src = 'js/whatsapp.js';
    whatsappScript.onload = function() {
        console.log('مكتبة الواتساب تم تحميلها');
    };
    document.head.appendChild(whatsappScript);
    
    // إنشاء عنصر script لتحميل Chart.js
    const chartScript = document.createElement('script');
    chartScript.src = 'https://cdn.jsdelivr.net/npm/chart.js';
    chartScript.onload = function() {
        console.log('Chart.js تم تحميلها');
    };
    document.head.appendChild(chartScript);
});