// نظام إدارة المعدات
class EquipmentManager {
    constructor() {
        this.equipment = JSON.parse(localStorage.getItem('equipment')) || [
            {
                id: 'eq_001',
                name: 'ماكينة غسيل ضغط عالي',
                type: 'ماكينة غسيل',
                status: 'متاح',
                purchaseDate: '2023-01-15',
                purchasePrice: 2500,
                maintenanceSchedule: 'شهري',
                lastMaintenance: '2024-01-10',
                nextMaintenance: '2024-02-10',
                location: 'الورشة الرئيسية',
                notes: 'ماكينة غسيل احترافية للسيارات'
            },
            {
                id: 'eq_002',
                name: 'مكنسة صناعية',
                type: 'أداة تنظيف',
                status: 'قيد الاستخدام',
                purchaseDate: '2023-03-20',
                purchasePrice: 800,
                maintenanceSchedule: 'ربع سنوي',
                lastMaintenance: '2023-12-15',
                nextMaintenance: '2024-03-15',
                location: 'منطقة التنظيف',
                notes: 'مكنسة قوية للتنظيف الداخلي'
            },
            {
                id: 'eq_003',
                name: 'فرش غسيل احترافية',
                type: 'أدوات',
                status: 'متاح',
                purchaseDate: '2023-06-10',
                purchasePrice: 150,
                maintenanceSchedule: 'لا يحتاج',
                lastMaintenance: null,
                nextMaintenance: null,
                location: 'المستودع',
                notes: 'مجموعة فرش غسيل للسيارات'
            }
        ];
        this.saveToStorage();
    }

    // الحصول على جميع المعدات
    getAllEquipment() {
        return this.equipment;
    }

    // إضافة معدات جديدة
    addEquipment(equipment) {
        const newEquipment = {
            id: 'eq_' + Date.now(),
            ...equipment,
            createdAt: new Date().toISOString()
        };

        this.equipment.push(newEquipment);
        this.saveToStorage();
        return newEquipment;
    }

    // تحديث معدات
    updateEquipment(equipmentId, updatedData) {
        const index = this.equipment.findIndex(e => e.id === equipmentId);
        if (index === -1) {
            throw new Error('المعدات غير موجودة');
        }

        this.equipment[index] = {
            ...this.equipment[index],
            ...updatedData,
            updatedAt: new Date().toISOString()
        };

        this.saveToStorage();
        return this.equipment[index];
    }

    // حذف معدات
    deleteEquipment(equipmentId) {
        this.equipment = this.equipment.filter(e => e.id !== equipmentId);
        this.saveToStorage();
    }

    // تحديث حالة المعدات
    updateEquipmentStatus(equipmentId, status) {
        return this.updateEquipment(equipmentId, { status });
    }

    // البحث في المعدات
    searchEquipment(query) {
        return this.equipment.filter(equipment =>
            equipment.name.toLowerCase().includes(query.toLowerCase()) ||
            equipment.type.toLowerCase().includes(query.toLowerCase())
        );
    }

    // الحصول على إحصائيات المعدات
    getEquipmentStatistics() {
        const total = this.equipment.length;
        const available = this.equipment.filter(e => e.status === 'متاح').length;
        const inUse = this.equipment.filter(e => e.status === 'قيد الاستخدام').length;
        const maintenance = this.equipment.filter(e => e.status === 'تحت الصيانة').length;
        const broken = this.equipment.filter(e => e.status === 'معطل').length;

        return {
            total,
            available,
            inUse,
            maintenance,
            broken
        };
    }

    // الحصول على المعدات التي تحتاج صيانة
    getEquipmentNeedingMaintenance() {
        const today = new Date();
        return this.equipment.filter(equipment => {
            if (!equipment.nextMaintenance) return false;
            const nextMaintenanceDate = new Date(equipment.nextMaintenance);
            return nextMaintenanceDate <= today;
        });
    }

    // حفظ البيانات في التخزين المحلي
    saveToStorage() {
        localStorage.setItem('equipment', JSON.stringify(this.equipment));
    }
}

// تهيئة نظام المعدات
const equipmentManager = new EquipmentManager();

// تحميل صفحة المعدات
function loadEquipmentPage() {
    loadEquipmentTable();
    updateEquipmentStats();
}

// تحميل جدول المعدات
function loadEquipmentTable() {
    const tableBody = document.getElementById('equipment-table-body');
    const equipment = equipmentManager.getAllEquipment();

    if (equipment.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="5" class="text-center">لا توجد معدات</td></tr>';
        return;
    }

    tableBody.innerHTML = equipment.map(item => `
        <tr>
            <td>${item.name}</td>
            <td><span class="badge bg-secondary">${item.type}</span></td>
            <td><span class="badge ${getStatusBadgeClass(item.status)}">${item.status}</span></td>
            <td>${new Date(item.purchaseDate).toLocaleDateString('ar-SA')}</td>
            <td>
                <button class="btn btn-sm btn-primary view-equipment-btn" data-id="${item.id}">
                    <i class="bi bi-eye"></i>
                </button>
                <button class="btn btn-sm btn-warning edit-equipment-btn" data-id="${item.id}">
                    <i class="bi bi-pencil"></i>
                </button>
                <button class="btn btn-sm btn-danger delete-equipment-btn" data-id="${item.id}">
                    <i class="bi bi-trash"></i>
                </button>
            </td>
        </tr>
    `).join('');

    // إضافة مستمعات الأحداث
    setupEquipmentListeners();
}

// تحديث إحصائيات المعدات
function updateEquipmentStats() {
    const stats = equipmentManager.getEquipmentStatistics();

    document.getElementById('total-equipment').textContent = stats.total;
    document.getElementById('available-equipment').textContent = stats.available;
    document.getElementById('in-use-equipment').textContent = stats.inUse;
    document.getElementById('maintenance-equipment').textContent = stats.maintenance;

    // إضافة عدد المعدات المعطلة إذا كان هناك عنصر لها
    const brokenElement = document.getElementById('broken-equipment');
    if (brokenElement) {
        brokenElement.textContent = stats.broken;
    }
}

// إعداد مستمعات الأحداث
function setupEquipmentListeners() {
    // عرض تفاصيل المعدات
    document.querySelectorAll('.view-equipment-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const equipmentId = btn.dataset.id;
            showEquipmentDetails(equipmentId);
        });
    });

    // تعديل المعدات
    document.querySelectorAll('.edit-equipment-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const equipmentId = btn.dataset.id;
            showEditEquipmentModal(equipmentId);
        });
    });

    // حذف المعدات
    document.querySelectorAll('.delete-equipment-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const equipmentId = btn.dataset.id;
            deleteEquipment(equipmentId);
        });
    });
}

// إظهار نموذج إضافة معدات
function showAddEquipmentModal() {
    const modal = createModal('إضافة معدات جديدة');

    modal.querySelector('.modal-body').innerHTML = `
        <form id="equipment-form">
            <div class="mb-3">
                <label for="equipment-name" class="form-label">اسم المعدات</label>
                <input type="text" class="form-control neumorphic-input" id="equipment-name" required>
            </div>
            <div class="mb-3">
                <label for="equipment-type" class="form-label">النوع</label>
                <select class="form-control neumorphic-input" id="equipment-type" required>
                    <option value="ماكينة غسيل">ماكينة غسيل</option>
                    <option value="أداة تنظيف">أداة تنظيف</option>
                    <option value="أدوات">أدوات</option>
                    <option value="معدات كهربائية">معدات كهربائية</option>
                    <option value="معدات يدوية">معدات يدوية</option>
                </select>
            </div>
            <div class="mb-3">
                <label for="equipment-status" class="form-label">الحالة</label>
                <select class="form-control neumorphic-input" id="equipment-status" required>
                    <option value="متاح">متاح</option>
                    <option value="قيد الاستخدام">قيد الاستخدام</option>
                    <option value="تحت الصيانة">تحت الصيانة</option>
                    <option value="معطل">معطل</option>
                </select>
            </div>
            <div class="row">
                <div class="col-md-6">
                    <div class="mb-3">
                        <label for="equipment-purchase-date" class="form-label">تاريخ الشراء</label>
                        <input type="date" class="form-control neumorphic-input" id="equipment-purchase-date" required>
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="mb-3">
                        <label for="equipment-price" class="form-label">سعر الشراء (ريال)</label>
                        <input type="number" class="form-control neumorphic-input" id="equipment-price" step="0.01" min="0" required>
                    </div>
                </div>
            </div>
            <div class="mb-3">
                <label for="equipment-location" class="form-label">الموقع</label>
                <input type="text" class="form-control neumorphic-input" id="equipment-location" placeholder="مثال: الورشة الرئيسية">
            </div>
            <div class="mb-3">
                <label for="equipment-notes" class="form-label">ملاحظات</label>
                <textarea class="form-control neumorphic-input" id="equipment-notes" rows="3"></textarea>
            </div>
        </form>
    `;

    const saveBtn = document.createElement('button');
    saveBtn.className = 'btn btn-primary';
    saveBtn.textContent = 'حفظ المعدات';
    saveBtn.addEventListener('click', saveEquipment);

    modal.querySelector('.modal-footer').appendChild(saveBtn);

    document.body.appendChild(modal);
    const bootstrapModal = new bootstrap.Modal(modal);
    bootstrapModal.show();

    modal.addEventListener('hidden.bs.modal', () => {
        document.body.removeChild(modal);
    });
}

// إظهار نموذج تعديل معدات
function showEditEquipmentModal(equipmentId) {
    const equipment = equipmentManager.getAllEquipment().find(e => e.id === equipmentId);
    if (!equipment) return;

    const modal = createModal('تعديل المعدات');

    modal.querySelector('.modal-body').innerHTML = `
        <form id="equipment-form">
            <input type="hidden" id="equipment-id" value="${equipment.id}">
            <div class="mb-3">
                <label for="equipment-name" class="form-label">اسم المعدات</label>
                <input type="text" class="form-control neumorphic-input" id="equipment-name" value="${equipment.name}" required>
            </div>
            <div class="mb-3">
                <label for="equipment-type" class="form-label">النوع</label>
                <select class="form-control neumorphic-input" id="equipment-type" required>
                    <option value="ماكينة غسيل" ${equipment.type === 'ماكينة غسيل' ? 'selected' : ''}>ماكينة غسيل</option>
                    <option value="أداة تنظيف" ${equipment.type === 'أداة تنظيف' ? 'selected' : ''}>أداة تنظيف</option>
                    <option value="أدوات" ${equipment.type === 'أدوات' ? 'selected' : ''}>أدوات</option>
                    <option value="معدات كهربائية" ${equipment.type === 'معدات كهربائية' ? 'selected' : ''}>معدات كهربائية</option>
                    <option value="معدات يدوية" ${equipment.type === 'معدات يدوية' ? 'selected' : ''}>معدات يدوية</option>
                </select>
            </div>
            <div class="mb-3">
                <label for="equipment-status" class="form-label">الحالة</label>
                <select class="form-control neumorphic-input" id="equipment-status" required>
                    <option value="متاح" ${equipment.status === 'متاح' ? 'selected' : ''}>متاح</option>
                    <option value="قيد الاستخدام" ${equipment.status === 'قيد الاستخدام' ? 'selected' : ''}>قيد الاستخدام</option>
                    <option value="تحت الصيانة" ${equipment.status === 'تحت الصيانة' ? 'selected' : ''}>تحت الصيانة</option>
                    <option value="معطل" ${equipment.status === 'معطل' ? 'selected' : ''}>معطل</option>
                </select>
            </div>
            <div class="row">
                <div class="col-md-6">
                    <div class="mb-3">
                        <label for="equipment-purchase-date" class="form-label">تاريخ الشراء</label>
                        <input type="date" class="form-control neumorphic-input" id="equipment-purchase-date" value="${equipment.purchaseDate}" required>
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="mb-3">
                        <label for="equipment-price" class="form-label">سعر الشراء (ريال)</label>
                        <input type="number" class="form-control neumorphic-input" id="equipment-price" step="0.01" min="0" value="${equipment.purchasePrice}" required>
                    </div>
                </div>
            </div>
            <div class="mb-3">
                <label for="equipment-location" class="form-label">الموقع</label>
                <input type="text" class="form-control neumorphic-input" id="equipment-location" value="${equipment.location || ''}" placeholder="مثال: الورشة الرئيسية">
            </div>
            <div class="mb-3">
                <label for="equipment-notes" class="form-label">ملاحظات</label>
                <textarea class="form-control neumorphic-input" id="equipment-notes" rows="3">${equipment.notes || ''}</textarea>
            </div>
        </form>
    `;

    const saveBtn = document.createElement('button');
    saveBtn.className = 'btn btn-primary';
    saveBtn.textContent = 'تحديث المعدات';
    saveBtn.addEventListener('click', updateEquipment);

    modal.querySelector('.modal-footer').appendChild(saveBtn);

    document.body.appendChild(modal);
    const bootstrapModal = new bootstrap.Modal(modal);
    bootstrapModal.show();

    modal.addEventListener('hidden.bs.modal', () => {
        document.body.removeChild(modal);
    });
}

// حفظ معدات جديدة
function saveEquipment() {
    const name = document.getElementById('equipment-name').value;
    const type = document.getElementById('equipment-type').value;
    const status = document.getElementById('equipment-status').value;
    const purchaseDate = document.getElementById('equipment-purchase-date').value;
    const purchasePrice = parseFloat(document.getElementById('equipment-price').value);
    const location = document.getElementById('equipment-location').value;
    const notes = document.getElementById('equipment-notes').value;

    if (!name || !type || !status || !purchaseDate || isNaN(purchasePrice)) {
        alert('يرجى ملء جميع الحقول المطلوبة');
        return;
    }

    const equipmentData = {
        name,
        type,
        status,
        purchaseDate,
        purchasePrice,
        location: location || null,
        notes: notes || null
    };

    try {
        equipmentManager.addEquipment(equipmentData);
        bootstrap.Modal.getInstance(document.querySelector('.modal')).hide();
        loadEquipmentTable();
        updateEquipmentStats();
        alert('تم حفظ المعدات بنجاح');
    } catch (error) {
        alert(error.message);
    }
}

// تحديث معدات
function updateEquipment() {
    const id = document.getElementById('equipment-id').value;
    const name = document.getElementById('equipment-name').value;
    const type = document.getElementById('equipment-type').value;
    const status = document.getElementById('equipment-status').value;
    const purchaseDate = document.getElementById('equipment-purchase-date').value;
    const purchasePrice = parseFloat(document.getElementById('equipment-price').value);
    const location = document.getElementById('equipment-location').value;
    const notes = document.getElementById('equipment-notes').value;

    if (!name || !type || !status || !purchaseDate || isNaN(purchasePrice)) {
        alert('يرجى ملء جميع الحقول المطلوبة');
        return;
    }

    const equipmentData = {
        name,
        type,
        status,
        purchaseDate,
        purchasePrice,
        location: location || null,
        notes: notes || null
    };

    try {
        equipmentManager.updateEquipment(id, equipmentData);
        bootstrap.Modal.getInstance(document.querySelector('.modal')).hide();
        loadEquipmentTable();
        updateEquipmentStats();
        alert('تم تحديث المعدات بنجاح');
    } catch (error) {
        alert(error.message);
    }
}

// عرض تفاصيل المعدات
function showEquipmentDetails(equipmentId) {
    const equipment = equipmentManager.getAllEquipment().find(e => e.id === equipmentId);
    if (!equipment) return;

    const modal = createModal(`تفاصيل المعدات: ${equipment.name}`);

    modal.querySelector('.modal-body').innerHTML = `
        <div class="row">
            <div class="col-md-6">
                <h5>معلومات أساسية</h5>
                <p><strong>الاسم:</strong> ${equipment.name}</p>
                <p><strong>النوع:</strong> ${equipment.type}</p>
                <p><strong>الحالة:</strong> <span class="badge ${getStatusBadgeClass(equipment.status)}">${equipment.status}</span></p>
                <p><strong>الموقع:</strong> ${equipment.location || 'غير محدد'}</p>
            </div>
            <div class="col-md-6">
                <h5>معلومات الشراء</h5>
                <p><strong>تاريخ الشراء:</strong> ${new Date(equipment.purchaseDate).toLocaleDateString('ar-SA')}</p>
                <p><strong>سعر الشراء:</strong> ${equipment.purchasePrice} ريال</p>
                ${equipment.lastMaintenance ? `
                    <p><strong>آخر صيانة:</strong> ${new Date(equipment.lastMaintenance).toLocaleDateString('ar-SA')}</p>
                ` : ''}
                ${equipment.nextMaintenance ? `
                    <p><strong>الصيانة التالية:</strong> ${new Date(equipment.nextMaintenance).toLocaleDateString('ar-SA')}</p>
                ` : ''}
            </div>
        </div>
        ${equipment.notes ? `
            <div class="row mt-3">
                <div class="col-md-12">
                    <h5>ملاحظات</h5>
                    <p>${equipment.notes}</p>
                </div>
            </div>
        ` : ''}
    `;

    document.body.appendChild(modal);
    const bootstrapModal = new bootstrap.Modal(modal);
    bootstrapModal.show();

    modal.addEventListener('hidden.bs.modal', () => {
        document.body.removeChild(modal);
    });
}

// حذف معدات
function deleteEquipment(equipmentId) {
    if (confirm('هل أنت متأكد من حذف هذه المعدات؟')) {
        try {
            equipmentManager.deleteEquipment(equipmentId);
            loadEquipmentTable();
            updateEquipmentStats();
            alert('تم حذف المعدات بنجاح');
        } catch (error) {
            alert(error.message);
        }
    }
}

// دوال مساعدة
function getStatusBadgeClass(status) {
    const classMap = {
        'متاح': 'bg-success',
        'قيد الاستخدام': 'bg-warning',
        'تحت الصيانة': 'bg-info',
        'معطل': 'bg-danger'
    };
    return classMap[status] || 'bg-secondary';
}

// إنشاء نافذة مشروطة
function createModal(title) {
    const modal = document.createElement('div');
    modal.className = 'modal fade';
    modal.tabIndex = '-1';
    modal.innerHTML = `
        <div class="modal-dialog modal-lg">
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

// إضافة مستمع الحدث لزر إضافة المعدات
document.addEventListener('click', (e) => {
    if (e.target.id === 'add-equipment-btn' || e.target.closest('#add-equipment-btn')) {
        showAddEquipmentModal();
    }
});