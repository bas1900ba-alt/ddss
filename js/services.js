// نظام إدارة الخدمات
class ServicesManager {
    constructor() {
        this.loadServicesFromSettings();
    }

    // تحميل الخدمات من الإعدادات
    loadServicesFromSettings() {
        const settings = JSON.parse(localStorage.getItem('appSettings')) || {};
        this.services = settings.services || [
            { id: 'wash_basic', name: 'غسيل خارجي عادي', price: 15, duration: 30, category: 'غسيل' },
            { id: 'wash_full', name: 'غسيل شامل', price: 35, duration: 60, category: 'غسيل' },
            { id: 'polish', name: 'تلميع وتلماع', price: 50, duration: 90, category: 'تلميع' },
            { id: 'engine_wash', name: 'غسيل محرك', price: 25, duration: 45, category: 'غسيل' },
            { id: 'interior_clean', name: 'تنظيف داخلي', price: 20, duration: 40, category: 'تنظيف' }
        ];
    }

    // الحصول على جميع الخدمات
    getAllServices() {
        return this.services;
    }

    // إضافة خدمة جديدة
    addService(service) {
        const newService = {
            id: 'service_' + Date.now(),
            ...service,
            createdAt: new Date().toISOString()
        };

        this.services.push(newService);
        this.saveServicesToSettings();
        return newService;
    }

    // تحديث خدمة
    updateService(serviceId, updatedData) {
        const index = this.services.findIndex(s => s.id === serviceId);
        if (index === -1) {
            throw new Error('الخدمة غير موجودة');
        }

        this.services[index] = {
            ...this.services[index],
            ...updatedData,
            updatedAt: new Date().toISOString()
        };

        this.saveServicesToSettings();
        return this.services[index];
    }

    // حذف خدمة
    deleteService(serviceId) {
        this.services = this.services.filter(s => s.id !== serviceId);
        this.saveServicesToSettings();
    }

    // الحصول على خدمة بالـ ID
    getServiceById(serviceId) {
        return this.services.find(s => s.id === serviceId);
    }

    // البحث في الخدمات
    searchServices(query) {
        return this.services.filter(service =>
            service.name.toLowerCase().includes(query.toLowerCase()) ||
            service.category.toLowerCase().includes(query.toLowerCase())
        );
    }

    // الحصول على الخدمات حسب الفئة
    getServicesByCategory(category) {
        return this.services.filter(service => service.category === category);
    }

    // حفظ الخدمات في الإعدادات
    saveServicesToSettings() {
        const settings = JSON.parse(localStorage.getItem('appSettings')) || {};
        settings.services = this.services;
        localStorage.setItem('appSettings', JSON.stringify(settings));
    }
}

// تهيئة نظام الخدمات
const servicesManager = new ServicesManager();

// تحميل صفحة الخدمات
function loadServicesPage() {
    loadServicesTable();
}

// تحميل جدول الخدمات
function loadServicesTable() {
    const tableBody = document.getElementById('services-table-body');
    const services = servicesManager.getAllServices();

    if (services.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="5" class="text-center">لا توجد خدمات</td></tr>';
        return;
    }

    tableBody.innerHTML = services.map(service => `
        <tr>
            <td>${service.name}</td>
            <td>${service.price} ريال</td>
            <td>${service.duration} دقيقة</td>
            <td><span class="badge bg-primary">${service.category}</span></td>
            <td>
                <button class="btn btn-sm btn-primary edit-service-btn" data-id="${service.id}">
                    <i class="bi bi-pencil"></i>
                </button>
                <button class="btn btn-sm btn-danger delete-service-btn" data-id="${service.id}">
                    <i class="bi bi-trash"></i>
                </button>
            </td>
        </tr>
    `).join('');

    // إضافة مستمعات الأحداث
    setupServicesListeners();
}

// إعداد مستمعات الأحداث
function setupServicesListeners() {
    // تعديل خدمة
    document.querySelectorAll('.edit-service-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const serviceId = btn.dataset.id;
            showEditServiceModal(serviceId);
        });
    });

    // حذف خدمة
    document.querySelectorAll('.delete-service-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const serviceId = btn.dataset.id;
            deleteService(serviceId);
        });
    });
}

// إظهار نموذج إضافة خدمة
function showAddServiceModal() {
    const modal = createModal('إضافة خدمة جديدة');

    modal.querySelector('.modal-body').innerHTML = `
        <form id="service-form">
            <div class="mb-3">
                <label for="service-name" class="form-label">اسم الخدمة</label>
                <input type="text" class="form-control neumorphic-input" id="service-name" required>
            </div>
            <div class="mb-3">
                <label for="service-price" class="form-label">السعر (ريال)</label>
                <input type="number" class="form-control neumorphic-input" id="service-price" step="0.01" min="0" required>
            </div>
            <div class="mb-3">
                <label for="service-duration" class="form-label">المدة المتوقعة (دقيقة)</label>
                <input type="number" class="form-control neumorphic-input" id="service-duration" min="1" required>
            </div>
            <div class="mb-3">
                <label for="service-category" class="form-label">الفئة</label>
                <select class="form-control neumorphic-input" id="service-category" required>
                    <option value="غسيل">غسيل</option>
                    <option value="تلميع">تلميع</option>
                    <option value="تنظيف">تنظيف</option>
                    <option value="صيانة">صيانة</option>
                </select>
            </div>
            <div class="mb-3">
                <label for="service-description" class="form-label">الوصف (اختياري)</label>
                <textarea class="form-control neumorphic-input" id="service-description" rows="3"></textarea>
            </div>
        </form>
    `;

    const saveBtn = document.createElement('button');
    saveBtn.className = 'btn btn-primary';
    saveBtn.textContent = 'حفظ الخدمة';
    saveBtn.addEventListener('click', saveService);

    modal.querySelector('.modal-footer').appendChild(saveBtn);

    document.body.appendChild(modal);
    const bootstrapModal = new bootstrap.Modal(modal);
    bootstrapModal.show();

    modal.addEventListener('hidden.bs.modal', () => {
        document.body.removeChild(modal);
    });
}

// إظهار نموذج تعديل خدمة
function showEditServiceModal(serviceId) {
    const service = servicesManager.getServiceById(serviceId);
    if (!service) return;

    const modal = createModal('تعديل الخدمة');

    modal.querySelector('.modal-body').innerHTML = `
        <form id="service-form">
            <input type="hidden" id="service-id" value="${service.id}">
            <div class="mb-3">
                <label for="service-name" class="form-label">اسم الخدمة</label>
                <input type="text" class="form-control neumorphic-input" id="service-name" value="${service.name}" required>
            </div>
            <div class="mb-3">
                <label for="service-price" class="form-label">السعر (ريال)</label>
                <input type="number" class="form-control neumorphic-input" id="service-price" step="0.01" min="0" value="${service.price}" required>
            </div>
            <div class="mb-3">
                <label for="service-duration" class="form-label">المدة المتوقعة (دقيقة)</label>
                <input type="number" class="form-control neumorphic-input" id="service-duration" min="1" value="${service.duration}" required>
            </div>
            <div class="mb-3">
                <label for="service-category" class="form-label">الفئة</label>
                <select class="form-control neumorphic-input" id="service-category" required>
                    <option value="غسيل" ${service.category === 'غسيل' ? 'selected' : ''}>غسيل</option>
                    <option value="تلميع" ${service.category === 'تلميع' ? 'selected' : ''}>تلميع</option>
                    <option value="تنظيف" ${service.category === 'تنظيف' ? 'selected' : ''}>تنظيف</option>
                    <option value="صيانة" ${service.category === 'صيانة' ? 'selected' : ''}>صيانة</option>
                </select>
            </div>
            <div class="mb-3">
                <label for="service-description" class="form-label">الوصف (اختياري)</label>
                <textarea class="form-control neumorphic-input" id="service-description" rows="3">${service.description || ''}</textarea>
            </div>
        </form>
    `;

    const saveBtn = document.createElement('button');
    saveBtn.className = 'btn btn-primary';
    saveBtn.textContent = 'تحديث الخدمة';
    saveBtn.addEventListener('click', updateService);

    modal.querySelector('.modal-footer').appendChild(saveBtn);

    document.body.appendChild(modal);
    const bootstrapModal = new bootstrap.Modal(modal);
    bootstrapModal.show();

    modal.addEventListener('hidden.bs.modal', () => {
        document.body.removeChild(modal);
    });
}

// حفظ خدمة جديدة
function saveService() {
    const name = document.getElementById('service-name').value;
    const price = parseFloat(document.getElementById('service-price').value);
    const duration = parseInt(document.getElementById('service-duration').value);
    const category = document.getElementById('service-category').value;
    const description = document.getElementById('service-description').value;

    if (!name || isNaN(price) || isNaN(duration)) {
        alert('يرجى ملء جميع الحقول المطلوبة');
        return;
    }

    const serviceData = {
        name,
        price,
        duration,
        category,
        description: description || null
    };

    try {
        servicesManager.addService(serviceData);
        bootstrap.Modal.getInstance(document.querySelector('.modal')).hide();
        loadServicesTable();
        alert('تم حفظ الخدمة بنجاح');
    } catch (error) {
        alert(error.message);
    }
}

// تحديث خدمة
function updateService() {
    const id = document.getElementById('service-id').value;
    const name = document.getElementById('service-name').value;
    const price = parseFloat(document.getElementById('service-price').value);
    const duration = parseInt(document.getElementById('service-duration').value);
    const category = document.getElementById('service-category').value;
    const description = document.getElementById('service-description').value;

    if (!name || isNaN(price) || isNaN(duration)) {
        alert('يرجى ملء جميع الحقول المطلوبة');
        return;
    }

    const serviceData = {
        name,
        price,
        duration,
        category,
        description: description || null
    };

    try {
        servicesManager.updateService(id, serviceData);
        bootstrap.Modal.getInstance(document.querySelector('.modal')).hide();
        loadServicesTable();
        alert('تم تحديث الخدمة بنجاح');
    } catch (error) {
        alert(error.message);
    }
}

// حذف خدمة
function deleteService(serviceId) {
    if (confirm('هل أنت متأكد من حذف هذه الخدمة؟')) {
        try {
            servicesManager.deleteService(serviceId);
            loadServicesTable();
            alert('تم حذف الخدمة بنجاح');
        } catch (error) {
            alert(error.message);
        }
    }
}

// إنشاء نافذة مشروطة
function createModal(title) {
    const modal = document.createElement('div');
    modal.className = 'modal fade';
    modal.tabIndex = '-1';
    modal.innerHTML = `
        <div class="modal-dialog">
            <div class="modal-content neumorphic-card">
                <div class="modal-header">
                    <h5 class="modal-title">${title}</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                </div>
                <div class="modal-body">
                    <!-- سيتم ملء المحتوى هنا -->
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">إغلاق</button>
                </div>
            </div>
        </div>
    `;
    return modal;
}

// إضافة مستمع الحدث لزر إضافة الخدمة
document.addEventListener('click', (e) => {
    if (e.target.id === 'add-service-btn' || e.target.closest('#add-service-btn')) {
        showAddServiceModal();
    }
});