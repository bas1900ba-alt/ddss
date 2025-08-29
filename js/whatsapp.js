// نظام إدارة قوالب رسائل الواتساب
class WhatsappManager {
    constructor() {
        this.templates = JSON.parse(localStorage.getItem('whatsappTemplates')) || [
            {
                id: 'temp_001',
                name: 'إشعار إكمال الخدمة',
                type: 'إشعار',
                content: 'مرحباً {customer_name}،\n\nسيارتك {car_model} (لوحة: {car_plate}) جاهزة للاستلام!\n\nمغسلة موتر سبا\n📞 966501234567',
                variables: ['customer_name', 'car_model', 'car_plate'],
                createdAt: '2024-01-01T00:00:00.000Z'
            },
            {
                id: 'temp_002',
                name: 'تأكيد الطلب',
                type: 'تأكيد',
                content: 'مرحباً {customer_name}،\n\nتم استلام سيارتك {car_model} (لوحة: {car_plate}) بنجاح.\n\nرقم الطلب: {order_number}\nالخدمات المطلوبة: {services}\n\nمغسلة موتر سبا',
                variables: ['customer_name', 'car_model', 'car_plate', 'order_number', 'services'],
                createdAt: '2024-01-01T00:00:00.000Z'
            },
            {
                id: 'temp_003',
                name: 'تذكير بالاستلام',
                type: 'تذكير',
                content: 'مرحباً {customer_name}،\n\nتذكير: سيارتك {car_model} جاهزة للاستلام منذ {days} أيام.\n\nيرجى المراجعة في أقرب وقت ممكن.\n\nمغسلة موتر سبا',
                variables: ['customer_name', 'car_model', 'days'],
                createdAt: '2024-01-01T00:00:00.000Z'
            }
        ];
        this.saveToStorage();
    }

    // الحصول على جميع القوالب
    getAllTemplates() {
        return this.templates;
    }

    // إضافة قالب جديد
    addTemplate(template) {
        const newTemplate = {
            id: 'temp_' + Date.now(),
            ...template,
            createdAt: new Date().toISOString()
        };

        this.templates.push(newTemplate);
        this.saveToStorage();
        return newTemplate;
    }

    // تحديث قالب
    updateTemplate(templateId, updatedData) {
        const index = this.templates.findIndex(t => t.id === templateId);
        if (index === -1) {
            throw new Error('القالب غير موجود');
        }

        this.templates[index] = {
            ...this.templates[index],
            ...updatedData,
            updatedAt: new Date().toISOString()
        };

        this.saveToStorage();
        return this.templates[index];
    }

    // حذف قالب
    deleteTemplate(templateId) {
        this.templates = this.templates.filter(t => t.id !== templateId);
        this.saveToStorage();
    }

    // الحصول على قالب بالـ ID
    getTemplateById(templateId) {
        return this.templates.find(t => t.id === templateId);
    }

    // البحث في القوالب
    searchTemplates(query) {
        return this.templates.filter(template =>
            template.name.toLowerCase().includes(query.toLowerCase()) ||
            template.type.toLowerCase().includes(query.toLowerCase())
        );
    }

    // استبدال المتغيرات في القالب
    replaceVariables(templateContent, variables) {
        let content = templateContent;
        Object.keys(variables).forEach(key => {
            content = content.replace(new RegExp(`{${key}}`, 'g'), variables[key]);
        });
        return content;
    }

    // إرسال رسالة واتساب
    sendMessage(phoneNumber, templateId, variables = {}) {
        const template = this.getTemplateById(templateId);
        if (!template) {
            throw new Error('القالب غير موجود');
        }

        const message = this.replaceVariables(template.content, variables);

        // محاكاة إرسال الرسالة
        console.log('إرسال رسالة واتساب:', message);

        // إنشاء رابط واتساب
        const whatsappUrl = `https://wa.me/${phoneNumber.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`;

        // فتح الرابط في نافذة جديدة
        window.open(whatsappUrl, '_blank');

        return message;
    }

    // حفظ البيانات في التخزين المحلي
    saveToStorage() {
        localStorage.setItem('whatsappTemplates', JSON.stringify(this.templates));
    }
}

// تهيئة نظام قوالب الواتساب
const whatsappManager = new WhatsappManager();

// تحميل صفحة قوالب الواتساب
function loadWhatsappTemplatesPage() {
    loadTemplatesTable();
}

// تحميل جدول القوالب
function loadTemplatesTable() {
    const tableBody = document.getElementById('templates-table-body');
    const templates = whatsappManager.getAllTemplates();

    if (templates.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="4" class="text-center">لا توجد قوالب</td></tr>';
        return;
    }

    tableBody.innerHTML = templates.map(template => `
        <tr>
            <td>${template.name}</td>
            <td><span class="badge bg-primary">${template.type}</span></td>
            <td>
                <div class="template-preview">
                    ${template.content.substring(0, 50)}${template.content.length > 50 ? '...' : ''}
                </div>
            </td>
            <td>
                <button class="btn btn-sm btn-primary view-template-btn" data-id="${template.id}">
                    <i class="bi bi-eye"></i>
                </button>
                <button class="btn btn-sm btn-success test-template-btn" data-id="${template.id}">
                    <i class="bi bi-send"></i>
                </button>
                <button class="btn btn-sm btn-warning edit-template-btn" data-id="${template.id}">
                    <i class="bi bi-pencil"></i>
                </button>
                <button class="btn btn-sm btn-danger delete-template-btn" data-id="${template.id}">
                    <i class="bi bi-trash"></i>
                </button>
            </td>
        </tr>
    `).join('');

    // إضافة مستمعات الأحداث
    setupTemplatesListeners();
}

// إعداد مستمعات الأحداث
function setupTemplatesListeners() {
    // عرض تفاصيل القالب
    document.querySelectorAll('.view-template-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const templateId = btn.dataset.id;
            showTemplateDetails(templateId);
        });
    });

    // اختبار القالب
    document.querySelectorAll('.test-template-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const templateId = btn.dataset.id;
            showTestTemplateModal(templateId);
        });
    });

    // تعديل القالب
    document.querySelectorAll('.edit-template-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const templateId = btn.dataset.id;
            showEditTemplateModal(templateId);
        });
    });

    // حذف القالب
    document.querySelectorAll('.delete-template-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const templateId = btn.dataset.id;
            deleteTemplate(templateId);
        });
    });
}

// إظهار نموذج إضافة قالب
function showAddTemplateModal() {
    const modal = createModal('إضافة قالب جديد');

    modal.querySelector('.modal-body').innerHTML = `
        <form id="template-form">
            <div class="mb-3">
                <label for="template-name" class="form-label">اسم القالب</label>
                <input type="text" class="form-control neumorphic-input" id="template-name" required>
            </div>
            <div class="mb-3">
                <label for="template-type" class="form-label">نوع القالب</label>
                <select class="form-control neumorphic-input" id="template-type" required>
                    <option value="إشعار">إشعار</option>
                    <option value="تأكيد">تأكيد</option>
                    <option value="تذكير">تذكير</option>
                    <option value="ترحيب">ترحيب</option>
                    <option value="شكر">شكر</option>
                </select>
            </div>
            <div class="mb-3">
                <label for="template-content" class="form-label">محتوى القالب</label>
                <textarea class="form-control neumorphic-input" id="template-content" rows="6" required
                    placeholder="استخدم المتغيرات بين {} مثل {customer_name}"></textarea>
                <div class="form-text">
                    المتغيرات المتاحة: {customer_name}, {car_model}, {car_plate}, {order_number}, {services}, {days}
                </div>
            </div>
        </form>
    `;

    const saveBtn = document.createElement('button');
    saveBtn.className = 'btn btn-primary';
    saveBtn.textContent = 'حفظ القالب';
    saveBtn.addEventListener('click', saveTemplate);

    modal.querySelector('.modal-footer').appendChild(saveBtn);

    document.body.appendChild(modal);
    const bootstrapModal = new bootstrap.Modal(modal);
    bootstrapModal.show();

    modal.addEventListener('hidden.bs.modal', () => {
        document.body.removeChild(modal);
    });
}

// إظهار نموذج تعديل قالب
function showEditTemplateModal(templateId) {
    const template = whatsappManager.getTemplateById(templateId);
    if (!template) return;

    const modal = createModal('تعديل القالب');

    modal.querySelector('.modal-body').innerHTML = `
        <form id="template-form">
            <input type="hidden" id="template-id" value="${template.id}">
            <div class="mb-3">
                <label for="template-name" class="form-label">اسم القالب</label>
                <input type="text" class="form-control neumorphic-input" id="template-name" value="${template.name}" required>
            </div>
            <div class="mb-3">
                <label for="template-type" class="form-label">نوع القالب</label>
                <select class="form-control neumorphic-input" id="template-type" required>
                    <option value="إشعار" ${template.type === 'إشعار' ? 'selected' : ''}>إشعار</option>
                    <option value="تأكيد" ${template.type === 'تأكيد' ? 'selected' : ''}>تأكيد</option>
                    <option value="تذكير" ${template.type === 'تذكير' ? 'selected' : ''}>تذكير</option>
                    <option value="ترحيب" ${template.type === 'ترحيب' ? 'selected' : ''}>ترحيب</option>
                    <option value="شكر" ${template.type === 'شكر' ? 'selected' : ''}>شكر</option>
                </select>
            </div>
            <div class="mb-3">
                <label for="template-content" class="form-label">محتوى القالب</label>
                <textarea class="form-control neumorphic-input" id="template-content" rows="6" required>${template.content}</textarea>
                <div class="form-text">
                    المتغيرات المتاحة: {customer_name}, {car_model}, {car_plate}, {order_number}, {services}, {days}
                </div>
            </div>
        </form>
    `;

    const saveBtn = document.createElement('button');
    saveBtn.className = 'btn btn-primary';
    saveBtn.textContent = 'تحديث القالب';
    saveBtn.addEventListener('click', updateTemplate);

    modal.querySelector('.modal-footer').appendChild(saveBtn);

    document.body.appendChild(modal);
    const bootstrapModal = new bootstrap.Modal(modal);
    bootstrapModal.show();

    modal.addEventListener('hidden.bs.modal', () => {
        document.body.removeChild(modal);
    });
}

// إظهار نموذج اختبار القالب
function showTestTemplateModal(templateId) {
    const template = whatsappManager.getTemplateById(templateId);
    if (!template) return;

    const modal = createModal('اختبار القالب');

    modal.querySelector('.modal-body').innerHTML = `
        <div class="mb-3">
            <label for="test-phone" class="form-label">رقم الهاتف للاختبار</label>
            <input type="text" class="form-control neumorphic-input" id="test-phone" placeholder="مثال: 966501234567">
        </div>
        <div class="mb-3">
            <h6>المتغيرات المطلوبة:</h6>
            ${template.variables.map(variable => `
                <div class="mb-2">
                    <label for="var-${variable}" class="form-label">${variable}</label>
                    <input type="text" class="form-control neumorphic-input" id="var-${variable}" placeholder="قيمة ${variable}">
                </div>
            `).join('')}
        </div>
        <div class="mb-3">
            <h6>معاينة الرسالة:</h6>
            <div class="neumorphic-card p-3" id="message-preview">
                ${template.content}
            </div>
        </div>
    `;

    const testBtn = document.createElement('button');
    testBtn.className = 'btn btn-success';
    testBtn.innerHTML = '<i class="bi bi-send"></i> إرسال الاختبار';
    testBtn.addEventListener('click', () => testTemplate(templateId));

    modal.querySelector('.modal-footer').appendChild(testBtn);

    // تحديث معاينة الرسالة عند تغيير القيم
    template.variables.forEach(variable => {
        document.getElementById(`var-${variable}`).addEventListener('input', updateMessagePreview);
    });

    document.body.appendChild(modal);
    const bootstrapModal = new bootstrap.Modal(modal);
    bootstrapModal.show();

    modal.addEventListener('hidden.bs.modal', () => {
        document.body.removeChild(modal);
    });
}

// تحديث معاينة الرسالة
function updateMessagePreview() {
    const templateId = document.querySelector('.modal').querySelector('input[type="hidden"]')?.value;
    if (!templateId) return;

    const template = whatsappManager.getTemplateById(templateId);
    if (!template) return;

    const variables = {};
    template.variables.forEach(variable => {
        const value = document.getElementById(`var-${variable}`).value;
        variables[variable] = value || `{${variable}}`;
    });

    const preview = whatsappManager.replaceVariables(template.content, variables);
    document.getElementById('message-preview').textContent = preview;
}

// حفظ قالب جديد
function saveTemplate() {
    const name = document.getElementById('template-name').value;
    const type = document.getElementById('template-type').value;
    const content = document.getElementById('template-content').value;

    if (!name || !type || !content) {
        alert('يرجى ملء جميع الحقول المطلوبة');
        return;
    }

    // استخراج المتغيرات من المحتوى
    const variables = extractVariables(content);

    const templateData = {
        name,
        type,
        content,
        variables
    };

    try {
        whatsappManager.addTemplate(templateData);
        bootstrap.Modal.getInstance(document.querySelector('.modal')).hide();
        loadTemplatesTable();
        alert('تم حفظ القالب بنجاح');
    } catch (error) {
        alert(error.message);
    }
}

// تحديث قالب
function updateTemplate() {
    const id = document.getElementById('template-id').value;
    const name = document.getElementById('template-name').value;
    const type = document.getElementById('template-type').value;
    const content = document.getElementById('template-content').value;

    if (!name || !type || !content) {
        alert('يرجى ملء جميع الحقول المطلوبة');
        return;
    }

    // استخراج المتغيرات من المحتوى
    const variables = extractVariables(content);

    const templateData = {
        name,
        type,
        content,
        variables
    };

    try {
        whatsappManager.updateTemplate(id, templateData);
        bootstrap.Modal.getInstance(document.querySelector('.modal')).hide();
        loadTemplatesTable();
        alert('تم تحديث القالب بنجاح');
    } catch (error) {
        alert(error.message);
    }
}

// اختبار القالب
function testTemplate(templateId) {
    const phoneNumber = document.getElementById('test-phone').value;
    if (!phoneNumber) {
        alert('يرجى إدخال رقم الهاتف');
        return;
    }

    const template = whatsappManager.getTemplateById(templateId);
    const variables = {};

    template.variables.forEach(variable => {
        const value = document.getElementById(`var-${variable}`).value;
        variables[variable] = value || `{${variable}}`;
    });

    try {
        whatsappManager.sendMessage(phoneNumber, templateId, variables);
        alert('تم إرسال رسالة الاختبار بنجاح');
    } catch (error) {
        alert(error.message);
    }
}

// عرض تفاصيل القالب
function showTemplateDetails(templateId) {
    const template = whatsappManager.getTemplateById(templateId);
    if (!template) return;

    const modal = createModal(`تفاصيل القالب: ${template.name}`);

    modal.querySelector('.modal-body').innerHTML = `
        <div class="row">
            <div class="col-md-12">
                <div class="mb-3">
                    <strong>الاسم:</strong> ${template.name}
                </div>
                <div class="mb-3">
                    <strong>النوع:</strong> <span class="badge bg-primary">${template.type}</span>
                </div>
                <div class="mb-3">
                    <strong>المتغيرات:</strong> ${template.variables.join(', ')}
                </div>
                <div class="mb-3">
                    <strong>المحتوى:</strong>
                    <div class="neumorphic-card p-3 mt-2">
                        <pre style="white-space: pre-wrap; font-family: inherit;">${template.content}</pre>
                    </div>
                </div>
            </div>
        </div>
    `;

    document.body.appendChild(modal);
    const bootstrapModal = new bootstrap.Modal(modal);
    bootstrapModal.show();

    modal.addEventListener('hidden.bs.modal', () => {
        document.body.removeChild(modal);
    });
}

// حذف قالب
function deleteTemplate(templateId) {
    if (confirm('هل أنت متأكد من حذف هذا القالب؟')) {
        try {
            whatsappManager.deleteTemplate(templateId);
            loadTemplatesTable();
            alert('تم حذف القالب بنجاح');
        } catch (error) {
            alert(error.message);
        }
    }
}

// استخراج المتغيرات من المحتوى
function extractVariables(content) {
    const variableRegex = /{([^}]+)}/g;
    const variables = [];
    let match;

    while ((match = variableRegex.exec(content)) !== null) {
        if (!variables.includes(match[1])) {
            variables.push(match[1]);
        }
    }

    return variables;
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

// إضافة مستمع الحدث لزر إضافة القالب
document.addEventListener('click', (e) => {
    if (e.target.id === 'add-template-btn' || e.target.closest('#add-template-btn')) {
        showAddTemplateModal();
    }
});