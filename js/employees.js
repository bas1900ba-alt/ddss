// نظام إدارة الموظفين
class EmployeesManager {
    constructor() {
        this.employees = JSON.parse(localStorage.getItem('employees')) || [
            {
                id: 'emp_001',
                name: 'أحمد محمد',
                phone: '0501234567',
                position: 'مشرف غسيل',
                salary: 3000,
                hireDate: '2023-01-15',
                status: 'نشط',
                address: 'الرياض',
                notes: 'موظف متميز في الخدمة'
            },
            {
                id: 'emp_002',
                name: 'سارة عبدالله',
                phone: '0557654321',
                position: 'عاملة تنظيف',
                salary: 2500,
                hireDate: '2023-03-20',
                status: 'نشط',
                address: 'جدة',
                notes: 'ماهرة في التنظيف الداخلي'
            }
        ];
        this.saveToStorage();
    }

    // الحصول على جميع الموظفين
    getAllEmployees() {
        return this.employees;
    }

    // إضافة موظف جديد
    addEmployee(employee) {
        const newEmployee = {
            id: 'emp_' + Date.now(),
            ...employee,
            createdAt: new Date().toISOString()
        };

        this.employees.push(newEmployee);
        this.saveToStorage();
        return newEmployee;
    }

    // تحديث موظف
    updateEmployee(employeeId, updatedData) {
        const index = this.employees.findIndex(e => e.id === employeeId);
        if (index === -1) {
            throw new Error('الموظف غير موجود');
        }

        this.employees[index] = {
            ...this.employees[index],
            ...updatedData,
            updatedAt: new Date().toISOString()
        };

        this.saveToStorage();
        return this.employees[index];
    }

    // حذف موظف
    deleteEmployee(employeeId) {
        this.employees = this.employees.filter(e => e.id !== employeeId);
        this.saveToStorage();
    }

    // البحث في الموظفين
    searchEmployees(query) {
        return this.employees.filter(employee =>
            employee.name.toLowerCase().includes(query.toLowerCase()) ||
            employee.position.toLowerCase().includes(query.toLowerCase())
        );
    }

    // الحصول على إحصائيات الموظفين
    getEmployeesStatistics() {
        const total = this.employees.length;
        const active = this.employees.filter(e => e.status === 'نشط').length;
        const inactive = this.employees.filter(e => e.status === 'غير نشط').length;

        // حساب متوسط الرواتب
        const totalSalary = this.employees.reduce((sum, emp) => sum + (emp.salary || 0), 0);
        const averageSalary = total > 0 ? totalSalary / total : 0;

        return {
            total,
            active,
            inactive,
            averageSalary
        };
    }

    // الحصول على أفضل موظف في الشهر (بناءً على نقاط أو تقييمات)
    getEmployeeOfTheMonth() {
        // في التطبيق الحقيقي، يمكن حساب هذا بناءً على أداء الموظف
        // هنا سنختار موظف عشوائي كمثال
        const activeEmployees = this.employees.filter(e => e.status === 'نشط');
        if (activeEmployees.length === 0) return null;

        return activeEmployees[Math.floor(Math.random() * activeEmployees.length)];
    }

    // حفظ البيانات في التخزين المحلي
    saveToStorage() {
        localStorage.setItem('employees', JSON.stringify(this.employees));
    }
}

// تهيئة نظام الموظفين
const employeesManager = new EmployeesManager();

// تحميل صفحة الموظفين
function loadEmployeesPage() {
    loadEmployeesTable();
}

// تحميل جدول الموظفين
function loadEmployeesTable() {
    const tableBody = document.getElementById('employees-table-body');
    const employees = employeesManager.getAllEmployees();

    if (employees.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="6" class="text-center">لا يوجد موظفين</td></tr>';
        return;
    }

    tableBody.innerHTML = employees.map(employee => `
        <tr>
            <td>${employee.name}</td>
            <td>${employee.phone || 'غير محدد'}</td>
            <td><span class="badge bg-primary">${employee.position}</span></td>
            <td>${employee.salary} ريال</td>
            <td>${new Date(employee.hireDate).toLocaleDateString('ar-SA')}</td>
            <td>
                <button class="btn btn-sm btn-primary view-employee-btn" data-id="${employee.id}">
                    <i class="bi bi-eye"></i>
                </button>
                <button class="btn btn-sm btn-warning edit-employee-btn" data-id="${employee.id}">
                    <i class="bi bi-pencil"></i>
                </button>
                <button class="btn btn-sm btn-danger delete-employee-btn" data-id="${employee.id}">
                    <i class="bi bi-trash"></i>
                </button>
            </td>
        </tr>
    `).join('');

    // إضافة مستمعات الأحداث
    setupEmployeesListeners();
}

// إعداد مستمعات الأحداث
function setupEmployeesListeners() {
    // عرض تفاصيل الموظف
    document.querySelectorAll('.view-employee-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const employeeId = btn.dataset.id;
            showEmployeeDetails(employeeId);
        });
    });

    // تعديل الموظف
    document.querySelectorAll('.edit-employee-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const employeeId = btn.dataset.id;
            showEditEmployeeModal(employeeId);
        });
    });

    // حذف الموظف
    document.querySelectorAll('.delete-employee-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const employeeId = btn.dataset.id;
            deleteEmployee(employeeId);
        });
    });
}

// إظهار نموذج إضافة موظف
function showAddEmployeeModal() {
    const modal = createModal('إضافة موظف جديد');

    modal.querySelector('.modal-body').innerHTML = `
        <form id="employee-form">
            <div class="mb-3">
                <label for="employee-name" class="form-label">اسم الموظف</label>
                <input type="text" class="form-control neumorphic-input" id="employee-name" required>
            </div>
            <div class="mb-3">
                <label for="employee-phone" class="form-label">رقم الهاتف</label>
                <input type="text" class="form-control neumorphic-input" id="employee-phone">
            </div>
            <div class="mb-3">
                <label for="employee-position" class="form-label">المنصب</label>
                <select class="form-control neumorphic-input" id="employee-position" required>
                    <option value="مشرف غسيل">مشرف غسيل</option>
                    <option value="عامل غسيل">عامل غسيل</option>
                    <option value="عاملة تنظيف">عاملة تنظيف</option>
                    <option value="محاسب">محاسب</option>
                    <option value="سائق توصيل">سائق توصيل</option>
                    <option value="عامل صيانة">عامل صيانة</option>
                </select>
            </div>
            <div class="row">
                <div class="col-md-6">
                    <div class="mb-3">
                        <label for="employee-salary" class="form-label">الراتب (ريال)</label>
                        <input type="number" class="form-control neumorphic-input" id="employee-salary" step="0.01" min="0" required>
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="mb-3">
                        <label for="employee-hire-date" class="form-label">تاريخ التوظيف</label>
                        <input type="date" class="form-control neumorphic-input" id="employee-hire-date" value="${new Date().toISOString().split('T')[0]}" required>
                    </div>
                </div>
            </div>
            <div class="mb-3">
                <label for="employee-status" class="form-label">الحالة</label>
                <select class="form-control neumorphic-input" id="employee-status" required>
                    <option value="نشط">نشط</option>
                    <option value="غير نشط">غير نشط</option>
                </select>
            </div>
            <div class="mb-3">
                <label for="employee-address" class="form-label">العنوان</label>
                <textarea class="form-control neumorphic-input" id="employee-address" rows="2"></textarea>
            </div>
            <div class="mb-3">
                <label for="employee-notes" class="form-label">ملاحظات</label>
                <textarea class="form-control neumorphic-input" id="employee-notes" rows="3"></textarea>
            </div>
        </form>
    `;

    const saveBtn = document.createElement('button');
    saveBtn.className = 'btn btn-primary';
    saveBtn.textContent = 'حفظ الموظف';
    saveBtn.addEventListener('click', saveEmployee);

    modal.querySelector('.modal-footer').appendChild(saveBtn);

    document.body.appendChild(modal);
    const bootstrapModal = new bootstrap.Modal(modal);
    bootstrapModal.show();

    modal.addEventListener('hidden.bs.modal', () => {
        document.body.removeChild(modal);
    });
}

// إظهار نموذج تعديل موظف
function showEditEmployeeModal(employeeId) {
    const employee = employeesManager.getAllEmployees().find(e => e.id === employeeId);
    if (!employee) return;

    const modal = createModal('تعديل الموظف');

    modal.querySelector('.modal-body').innerHTML = `
        <form id="employee-form">
            <input type="hidden" id="employee-id" value="${employee.id}">
            <div class="mb-3">
                <label for="employee-name" class="form-label">اسم الموظف</label>
                <input type="text" class="form-control neumorphic-input" id="employee-name" value="${employee.name}" required>
            </div>
            <div class="mb-3">
                <label for="employee-phone" class="form-label">رقم الهاتف</label>
                <input type="text" class="form-control neumorphic-input" id="employee-phone" value="${employee.phone || ''}">
            </div>
            <div class="mb-3">
                <label for="employee-position" class="form-label">المنصب</label>
                <select class="form-control neumorphic-input" id="employee-position" required>
                    <option value="مشرف غسيل" ${employee.position === 'مشرف غسيل' ? 'selected' : ''}>مشرف غسيل</option>
                    <option value="عامل غسيل" ${employee.position === 'عامل غسيل' ? 'selected' : ''}>عامل غسيل</option>
                    <option value="عاملة تنظيف" ${employee.position === 'عاملة تنظيف' ? 'selected' : ''}>عاملة تنظيف</option>
                    <option value="محاسب" ${employee.position === 'محاسب' ? 'selected' : ''}>محاسب</option>
                    <option value="سائق توصيل" ${employee.position === 'سائق توصيل' ? 'selected' : ''}>سائق توصيل</option>
                    <option value="عامل صيانة" ${employee.position === 'عامل صيانة' ? 'selected' : ''}>عامل صيانة</option>
                </select>
            </div>
            <div class="row">
                <div class="col-md-6">
                    <div class="mb-3">
                        <label for="employee-salary" class="form-label">الراتب (ريال)</label>
                        <input type="number" class="form-control neumorphic-input" id="employee-salary" step="0.01" min="0" value="${employee.salary}" required>
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="mb-3">
                        <label for="employee-hire-date" class="form-label">تاريخ التوظيف</label>
                        <input type="date" class="form-control neumorphic-input" id="employee-hire-date" value="${employee.hireDate}" required>
                    </div>
                </div>
            </div>
            <div class="mb-3">
                <label for="employee-status" class="form-label">الحالة</label>
                <select class="form-control neumorphic-input" id="employee-status" required>
                    <option value="نشط" ${employee.status === 'نشط' ? 'selected' : ''}>نشط</option>
                    <option value="غير نشط" ${employee.status === 'غير نشط' ? 'selected' : ''}>غير نشط</option>
                </select>
            </div>
            <div class="mb-3">
                <label for="employee-address" class="form-label">العنوان</label>
                <textarea class="form-control neumorphic-input" id="employee-address" rows="2">${employee.address || ''}</textarea>
            </div>
            <div class="mb-3">
                <label for="employee-notes" class="form-label">ملاحظات</label>
                <textarea class="form-control neumorphic-input" id="employee-notes" rows="3">${employee.notes || ''}</textarea>
            </div>
        </form>
    `;

    const saveBtn = document.createElement('button');
    saveBtn.className = 'btn btn-primary';
    saveBtn.textContent = 'تحديث الموظف';
    saveBtn.addEventListener('click', updateEmployee);

    modal.querySelector('.modal-footer').appendChild(saveBtn);

    document.body.appendChild(modal);
    const bootstrapModal = new bootstrap.Modal(modal);
    bootstrapModal.show();

    modal.addEventListener('hidden.bs.modal', () => {
        document.body.removeChild(modal);
    });
}

// حفظ موظف جديد
function saveEmployee() {
    const name = document.getElementById('employee-name').value;
    const phone = document.getElementById('employee-phone').value;
    const position = document.getElementById('employee-position').value;
    const salary = parseFloat(document.getElementById('employee-salary').value);
    const hireDate = document.getElementById('employee-hire-date').value;
    const status = document.getElementById('employee-status').value;
    const address = document.getElementById('employee-address').value;
    const notes = document.getElementById('employee-notes').value;

    if (!name || !position || isNaN(salary) || !hireDate) {
        alert('يرجى ملء جميع الحقول المطلوبة');
        return;
    }

    const employeeData = {
        name,
        phone: phone || null,
        position,
        salary,
        hireDate,
        status,
        address: address || null,
        notes: notes || null
    };

    try {
        employeesManager.addEmployee(employeeData);
        bootstrap.Modal.getInstance(document.querySelector('.modal')).hide();
        loadEmployeesTable();
        alert('تم حفظ الموظف بنجاح');
    } catch (error) {
        alert(error.message);
    }
}

// تحديث موظف
function updateEmployee() {
    const id = document.getElementById('employee-id').value;
    const name = document.getElementById('employee-name').value;
    const phone = document.getElementById('employee-phone').value;
    const position = document.getElementById('employee-position').value;
    const salary = parseFloat(document.getElementById('employee-salary').value);
    const hireDate = document.getElementById('employee-hire-date').value;
    const status = document.getElementById('employee-status').value;
    const address = document.getElementById('employee-address').value;
    const notes = document.getElementById('employee-notes').value;

    if (!name || !position || isNaN(salary) || !hireDate) {
        alert('يرجى ملء جميع الحقول المطلوبة');
        return;
    }

    const employeeData = {
        name,
        phone: phone || null,
        position,
        salary,
        hireDate,
        status,
        address: address || null,
        notes: notes || null
    };

    try {
        employeesManager.updateEmployee(id, employeeData);
        bootstrap.Modal.getInstance(document.querySelector('.modal')).hide();
        loadEmployeesTable();
        alert('تم تحديث الموظف بنجاح');
    } catch (error) {
        alert(error.message);
    }
}

// عرض تفاصيل الموظف
function showEmployeeDetails(employeeId) {
    const employee = employeesManager.getAllEmployees().find(e => e.id === employeeId);
    if (!employee) return;

    const modal = createModal(`تفاصيل الموظف: ${employee.name}`);

    modal.querySelector('.modal-body').innerHTML = `
        <div class="row">
            <div class="col-md-6">
                <h5>المعلومات الشخصية</h5>
                <p><strong>الاسم:</strong> ${employee.name}</p>
                <p><strong>رقم الهاتف:</strong> ${employee.phone || 'غير محدد'}</p>
                <p><strong>العنوان:</strong> ${employee.address || 'غير محدد'}</p>
            </div>
            <div class="col-md-6">
                <h5>معلومات العمل</h5>
                <p><strong>المنصب:</strong> ${employee.position}</p>
                <p><strong>الراتب:</strong> ${employee.salary} ريال</p>
                <p><strong>تاريخ التوظيف:</strong> ${new Date(employee.hireDate).toLocaleDateString('ar-SA')}</p>
                <p><strong>الحالة:</strong> <span class="badge ${employee.status === 'نشط' ? 'bg-success' : 'bg-danger'}">${employee.status}</span></p>
            </div>
        </div>
        ${employee.notes ? `
            <div class="row mt-3">
                <div class="col-md-12">
                    <h5>ملاحظات</h5>
                    <p>${employee.notes}</p>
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

// حذف موظف
function deleteEmployee(employeeId) {
    if (confirm('هل أنت متأكد من حذف هذا الموظف؟')) {
        try {
            employeesManager.deleteEmployee(employeeId);
            loadEmployeesTable();
            alert('تم حذف الموظف بنجاح');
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

// إضافة مستمع الحدث لزر إضافة الموظف
document.addEventListener('click', (e) => {
    if (e.target.id === 'add-employee-btn' || e.target.closest('#add-employee-btn')) {
        showAddEmployeeModal();
    }
});