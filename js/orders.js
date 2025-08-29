// نظام إدارة الطلبات
class OrdersManager {
    constructor() {
        this.orders = JSON.parse(localStorage.getItem('orders')) || [];
    }

    // الحصول على جميع الطلبات
    getAllOrders() {
        return this.orders;
    }

    // الحصول على طلب بالـ ID
    getOrderById(orderId) {
        return this.orders.find(o => o.id === orderId);
    }

    // تحديث حالة الطلب
    updateOrderStatus(orderId, status) {
        const order = this.getOrderById(orderId);
        if (order) {
            order.status = status;
            order.updatedAt = new Date().toISOString();
            this.saveToStorage();

            // إرسال إشعار واتساب إذا كان الطلب مكتملاً
            if (status === 'completed') {
                this.sendCompletionNotification(order);
            }
        }
    }

    // إرسال إشعار واتساب عند اكتمال الطلب
    sendCompletionNotification(order) {
        if (order.customerPhone) {
            const message = `مرحباً ${order.customerName}،\n\nسيارتك ${order.carModel} (لوحة: ${order.carPlate}) جاهزة للاستلام!\n\nمغسلة موتر سبا\n📞 966501234567`;

            // محاكاة إرسال رسالة واتساب
            console.log('إرسال رسالة واتساب:', message);

            // في التطبيق الحقيقي، يمكن استخدام WhatsApp Business API
            // أو إنشاء رابط wa.me
            const whatsappUrl = `https://wa.me/${order.customerPhone.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`;
            window.open(whatsappUrl, '_blank');
        }
    }

    // البحث في الطلبات
    searchOrders(query) {
        return this.orders.filter(order =>
            order.orderNumber.toLowerCase().includes(query.toLowerCase()) ||
            order.customerName.toLowerCase().includes(query.toLowerCase()) ||
            order.carPlate.toLowerCase().includes(query.toLowerCase())
        );
    }

    // الحصول على إحصائيات الطلبات
    getOrderStatistics() {
        const total = this.orders.length;
        const pending = this.orders.filter(o => o.status === 'pending').length;
        const completed = this.orders.filter(o => o.status === 'completed').length;
        const delivered = this.orders.filter(o => o.status === 'delivered').length;

        return {
            total,
            pending,
            completed,
            delivered
        };
    }

    // حفظ البيانات في التخزين المحلي
    saveToStorage() {
        localStorage.setItem('orders', JSON.stringify(this.orders));
    }
}

// تهيئة نظام الطلبات
const ordersManager = new OrdersManager();

// تحميل صفحة الطلبات
function loadOrdersPage() {
    loadOrdersTable();
    updateOrdersStats();
}

// تحميل جدول الطلبات
function loadOrdersTable() {
    const tableBody = document.getElementById('orders-table-body');
    const orders = ordersManager.getAllOrders();

    if (orders.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="7" class="text-center">لا توجد طلبات</td></tr>';
        return;
    }

    tableBody.innerHTML = orders.map(order => `
        <tr>
            <td>${order.orderNumber}</td>
            <td>${order.customerName}</td>
            <td>${order.carModel}</td>
            <td>${order.carPlate}</td>
            <td>
                <span class="badge ${getStatusBadgeClass(order.status)}">
                    ${getStatusText(order.status)}
                </span>
            </td>
            <td>${new Date(order.createdAt).toLocaleDateString('ar-SA')}</td>
            <td>
                <button class="btn btn-sm btn-primary view-order-btn" data-id="${order.id}">
                    <i class="bi bi-eye"></i>
                </button>
                <button class="btn btn-sm btn-success complete-order-btn" data-id="${order.id}">
                    <i class="bi bi-check-circle"></i>
                </button>
                <button class="btn btn-sm btn-info deliver-order-btn" data-id="${order.id}">
                    <i class="bi bi-truck"></i>
                </button>
            </td>
        </tr>
    `).join('');

    // إضافة مستمعات الأحداث
    setupOrdersListeners();
}

// تحديث إحصائيات الطلبات
function updateOrdersStats() {
    const stats = ordersManager.getOrderStatistics();

    document.getElementById('pending-orders').textContent = stats.pending;
    document.getElementById('completed-orders').textContent = stats.completed;
    document.getElementById('delivered-orders').textContent = stats.delivered;
    document.getElementById('total-cars').textContent = stats.total;
}

// إعداد مستمعات الأحداث
function setupOrdersListeners() {
    // عرض تفاصيل الطلب
    document.querySelectorAll('.view-order-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const orderId = parseInt(btn.dataset.id);
            showOrderDetails(orderId);
        });
    });

    // إكمال الطلب
    document.querySelectorAll('.complete-order-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const orderId = parseInt(btn.dataset.id);
            if (confirm('هل أنت متأكد من إكمال هذا الطلب؟')) {
                ordersManager.updateOrderStatus(orderId, 'completed');
                loadOrdersTable();
                updateOrdersStats();
            }
        });
    });

    // تسليم الطلب
    document.querySelectorAll('.deliver-order-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const orderId = parseInt(btn.dataset.id);
            if (confirm('هل تم تسليم السيارة للعميل؟')) {
                ordersManager.updateOrderStatus(orderId, 'delivered');
                loadOrdersTable();
                updateOrdersStats();
            }
        });
    });
}

// عرض تفاصيل الطلب
function showOrderDetails(orderId) {
    const order = ordersManager.getOrderById(orderId);
    if (!order) return;

    const modal = createModal(`تفاصيل الطلب: ${order.orderNumber}`);

    modal.querySelector('.modal-body').innerHTML = `
        <div class="row">
            <div class="col-md-6">
                <h5>معلومات العميل</h5>
                <p><strong>الاسم:</strong> ${order.customerName}</p>
                <p><strong>رقم الهاتف:</strong> ${order.customerPhone || 'غير محدد'}</p>
                <p><strong>نوع السيارة:</strong> ${order.carModel}</p>
                <p><strong>رقم اللوحة:</strong> ${order.carPlate}</p>
            </div>
            <div class="col-md-6">
                <h5>معلومات الطلب</h5>
                <p><strong>رقم الطلب:</strong> ${order.orderNumber}</p>
                <p><strong>التاريخ:</strong> ${new Date(order.createdAt).toLocaleDateString('ar-SA')}</p>
                <p><strong>طريقة الدفع:</strong> ${getPaymentMethodText(order.paymentMethod)}</p>
                <p><strong>الحالة:</strong> <span class="badge ${getStatusBadgeClass(order.status)}">${getStatusText(order.status)}</span></p>
            </div>
        </div>

        <div class="row mt-4">
            <div class="col-md-12">
                <h5>الخدمات المطلوبة</h5>
                <div class="table-responsive">
                    <table class="table table-bordered">
                        <thead>
                            <tr>
                                <th>الخدمة</th>
                                <th>السعر</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${order.services.map(service => `
                                <tr>
                                    <td>${service.name}</td>
                                    <td>${service.price} ريال</td>
                                </tr>
                            `).join('')}
                            ${order.delivery ? `
                                <tr>
                                    <td>توصيل</td>
                                    <td>5 ريال</td>
                                </tr>
                            ` : ''}
                            ${order.packaging ? `
                                <tr>
                                    <td>تكييس</td>
                                    <td>5 ريال</td>
                                </tr>
                            ` : ''}
                        </tbody>
                        <tfoot>
                            <tr>
                                <th>الإجمالي</th>
                                <th>${order.total} ريال</th>
                            </tr>
                        </tfoot>
                    </table>
                </div>
            </div>
        </div>
    `;

    // إضافة زر إرسال إشعار واتساب
    const whatsappBtn = document.createElement('button');
    whatsappBtn.className = 'btn btn-success';
    whatsappBtn.innerHTML = '<i class="bi bi-whatsapp"></i> إرسال إشعار واتساب';
    whatsappBtn.addEventListener('click', () => {
        ordersManager.sendCompletionNotification(order);
    });

    modal.querySelector('.modal-footer').appendChild(whatsappBtn);

    document.body.appendChild(modal);
    const bootstrapModal = new bootstrap.Modal(modal);
    bootstrapModal.show();

    modal.addEventListener('hidden.bs.modal', () => {
        document.body.removeChild(modal);
    });
}

// دوال مساعدة للنصوص والألوان
function getStatusText(status) {
    const statusMap = {
        'pending': 'قيد التنفيذ',
        'completed': 'مكتملة',
        'delivered': 'تم التسليم'
    };
    return statusMap[status] || status;
}

function getStatusBadgeClass(status) {
    const classMap = {
        'pending': 'bg-warning',
        'completed': 'bg-success',
        'delivered': 'bg-info'
    };
    return classMap[status] || 'bg-secondary';
}

function getPaymentMethodText(method) {
    const methodMap = {
        'cash': 'نقداً',
        'card': 'بطاقة ائتمان',
        'transfer': 'تحويل بنكي'
    };
    return methodMap[method] || method;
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