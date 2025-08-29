// نظام نقطة البيع للمغسلة
class POSManager {
    constructor() {
        this.selectedServices = [];
        this.deliveryFee = 5;
        this.packagingFee = 5;
    }

    // تحميل الخدمات المتاحة
    loadServices() {
        const settings = JSON.parse(localStorage.getItem('appSettings')) || {};
        return settings.services || [
            { id: 'wash_basic', name: 'غسيل خارجي عادي', price: 15, duration: 30 },
            { id: 'wash_full', name: 'غسيل شامل', price: 35, duration: 60 },
            { id: 'polish', name: 'تلميع وتلماع', price: 50, duration: 90 },
            { id: 'engine_wash', name: 'غسيل محرك', price: 25, duration: 45 },
            { id: 'interior_clean', name: 'تنظيف داخلي', price: 20, duration: 40 }
        ];
    }

    // إضافة خدمة للطلب
    addService(serviceId) {
        const services = this.loadServices();
        const service = services.find(s => s.id === serviceId);
        if (service && !this.selectedServices.find(s => s.id === serviceId)) {
            this.selectedServices.push(service);
            this.updateOrderSummary();
        }
    }

    // إزالة خدمة من الطلب
    removeService(serviceId) {
        this.selectedServices = this.selectedServices.filter(s => s.id !== serviceId);
        this.updateOrderSummary();
    }

    // حساب إجمالي الطلب
    calculateTotal() {
        let subtotal = this.selectedServices.reduce((sum, service) => sum + service.price, 0);
        const delivery = document.getElementById('delivery-checkbox')?.checked ? this.deliveryFee : 0;
        const packaging = document.getElementById('packaging-checkbox')?.checked ? this.packagingFee : 0;

        return {
            subtotal,
            delivery,
            packaging,
            total: subtotal + delivery + packaging
        };
    }

    // إنشاء طلب جديد
    createOrder(orderData) {
        const order = {
            id: Date.now(),
            orderNumber: this.generateOrderNumber(),
            ...orderData,
            services: this.selectedServices,
            total: this.calculateTotal().total,
            status: 'pending',
            createdAt: new Date().toISOString()
        };

        // حفظ الطلب في localStorage
        const orders = JSON.parse(localStorage.getItem('orders')) || [];
        orders.push(order);
        localStorage.setItem('orders', JSON.stringify(orders));

        // إضافة العميل إذا لم يكن موجوداً
        this.addCustomerIfNotExists(orderData);

        // إعادة تعيين الطلب
        this.selectedServices = [];

        return order;
    }

    // إضافة العميل إذا لم يكن موجوداً
    addCustomerIfNotExists(orderData) {
        const customers = JSON.parse(localStorage.getItem('customers')) || [];
        const existingCustomer = customers.find(c => c.phone === orderData.customerPhone);

        if (!existingCustomer) {
            const newCustomer = {
                id: Date.now(),
                name: orderData.customerName,
                phone: orderData.customerPhone,
                points: 0,
                totalPurchases: 0,
                visitCount: 1,
                createdAt: new Date().toISOString()
            };
            customers.push(newCustomer);
            localStorage.setItem('customers', JSON.stringify(customers));
        } else {
            // تحديث عدد الزيارات
            existingCustomer.visitCount = (existingCustomer.visitCount || 0) + 1;
            localStorage.setItem('customers', JSON.stringify(customers));
        }
    }

    // توليد رقم طلب تلقائي
    generateOrderNumber() {
        const date = new Date();
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const orders = JSON.parse(localStorage.getItem('orders')) || [];
        const count = orders.length + 1;
        return `ORD-${year}${month}${day}-${String(count).padStart(4, '0')}`;
    }

    // تحديث ملخص الطلب
    updateOrderSummary() {
        const summary = document.getElementById('order-summary');
        const totals = this.calculateTotal();

        if (this.selectedServices.length === 0) {
            summary.innerHTML = '<p class="text-center">لا توجد خدمات محددة</p>';
            return;
        }

        summary.innerHTML = `
            <div class="mb-3">
                <h6>الخدمات المحددة:</h6>
                ${this.selectedServices.map(service => `
                    <div class="d-flex justify-content-between align-items-center mb-2">
                        <span>${service.name}</span>
                        <div>
                            <span>${service.price} ريال</span>
                            <button class="btn btn-sm btn-danger ms-2" onclick="posManager.removeService('${service.id}')">
                                <i class="bi bi-trash"></i>
                            </button>
                        </div>
                    </div>
                `).join('')}
            </div>
            <hr>
            <div class="mb-2">
                <div class="d-flex justify-content-between">
                    <span>المجموع الفرعي:</span>
                    <span>${totals.subtotal} ريال</span>
                </div>
                ${totals.delivery > 0 ? `
                    <div class="d-flex justify-content-between">
                        <span>التوصيل:</span>
                        <span>${totals.delivery} ريال</span>
                    </div>
                ` : ''}
                ${totals.packaging > 0 ? `
                    <div class="d-flex justify-content-between">
                        <span>التكييس:</span>
                        <span>${totals.packaging} ريال</span>
                    </div>
                ` : ''}
                <div class="d-flex justify-content-between fw-bold">
                    <span>الإجمالي:</span>
                    <span>${totals.total} ريال</span>
                </div>
            </div>
        `;
    }
}

// تهيئة نظام نقطة البيع
const posManager = new POSManager();

// تحميل صفحة نقطة البيع
function loadPOSPage() {
    loadServicesList();
    setupPOSListeners();
}

// تحميل قائمة الخدمات
function loadServicesList() {
    const services = posManager.loadServices();
    const container = document.getElementById('services-list');

    container.innerHTML = services.map(service => `
        <div class="col-md-6 mb-3">
            <div class="neumorphic-card p-3">
                <div class="d-flex justify-content-between align-items-center">
                    <div>
                        <h6 class="mb-1">${service.name}</h6>
                        <small class="text-muted">${service.duration} دقيقة</small>
                    </div>
                    <div class="text-end">
                        <div class="fw-bold text-primary">${service.price} ريال</div>
                        <button class="btn btn-sm btn-success mt-2" onclick="posManager.addService('${service.id}')">
                            <i class="bi bi-plus"></i> إضافة
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `).join('');
}

// إعداد مستمعات الأحداث
function setupPOSListeners() {
    // مستمع زر إنشاء الطلب
    document.getElementById('create-order-btn').addEventListener('click', createOrder);

    // مستمعات مربعات الاختيار
    document.getElementById('delivery-checkbox').addEventListener('change', () => posManager.updateOrderSummary());
    document.getElementById('packaging-checkbox').addEventListener('change', () => posManager.updateOrderSummary());
}

// إنشاء الطلب
function createOrder() {
    const customerName = document.getElementById('pos-customer-name').value;
    const customerPhone = document.getElementById('pos-customer-phone').value;
    const carModel = document.getElementById('pos-car-model').value;
    const carPlate = document.getElementById('pos-car-plate').value;
    const paymentMethod = document.getElementById('payment-method').value;
    const delivery = document.getElementById('delivery-checkbox').checked;
    const packaging = document.getElementById('packaging-checkbox').checked;

    if (!customerName || !carModel || !carPlate) {
        alert('يرجى ملء جميع الحقول المطلوبة');
        return;
    }

    if (posManager.selectedServices.length === 0) {
        alert('يرجى اختيار خدمة واحدة على الأقل');
        return;
    }

    const orderData = {
        customerName,
        customerPhone,
        carModel,
        carPlate,
        paymentMethod,
        delivery,
        packaging
    };

    try {
        const order = posManager.createOrder(orderData);
        alert(`تم إنشاء الطلب بنجاح!\nرقم الطلب: ${order.orderNumber}`);

        // إعادة تعيين النموذج
        document.getElementById('pos-form').reset();
        posManager.updateOrderSummary();

    } catch (error) {
        alert('حدث خطأ أثناء إنشاء الطلب: ' + error.message);
    }
}