// نظام إدارة المصروفات
class ExpensesManager {
    constructor() {
        this.expenses = JSON.parse(localStorage.getItem('expenses')) || [];
    }

    // إضافة مصروف جديد
    addExpense(expense) {
        const newExpense = {
            id: Date.now(),
            ...expense,
            createdAt: new Date().toISOString()
        };

        this.expenses.push(newExpense);
        this.saveToStorage();
        return newExpense;
    }

    // تحديث مصروف
    updateExpense(expenseId, updatedData) {
        const index = this.expenses.findIndex(e => e.id === expenseId);
        if (index === -1) {
            throw new Error('المصروف غير موجود');
        }

        this.expenses[index] = {
            ...this.expenses[index],
            ...updatedData,
            updatedAt: new Date().toISOString()
        };

        this.saveToStorage();
        return this.expenses[index];
    }

    // حذف مصروف
    deleteExpense(expenseId) {
        this.expenses = this.expenses.filter(e => e.id !== expenseId);
        this.saveToStorage();
    }

    // الحصول على جميع المصروفات
    getAllExpenses() {
        return this.expenses;
    }

    // البحث في المصروفات
    searchExpenses(query) {
        return this.expenses.filter(expense =>
            expense.title.toLowerCase().includes(query.toLowerCase())
        );
    }

    // الحصول على إحصائيات المصروفات
    getExpensesStatistics() {
        const total = this.expenses.reduce((sum, expense) => sum + expense.amount, 0);
        const thisMonth = this.getExpensesByPeriod('month');
        const thisWeek = this.getExpensesByPeriod('week');
        const today = this.getExpensesByPeriod('day');

        // تصنيف حسب طريقة الدفع
        const byPaymentMethod = {
            cash: this.expenses.filter(e => e.paymentMethod === 'cash').reduce((sum, e) => sum + e.amount, 0),
            card: this.expenses.filter(e => e.paymentMethod === 'card').reduce((sum, e) => sum + e.amount, 0),
            transfer: this.expenses.filter(e => e.paymentMethod === 'transfer').reduce((sum, e) => sum + e.amount, 0)
        };

        return {
            total,
            thisMonth: thisMonth.reduce((sum, e) => sum + e.amount, 0),
            thisWeek: thisWeek.reduce((sum, e) => sum + e.amount, 0),
            today: today.reduce((sum, e) => sum + e.amount, 0),
            byPaymentMethod
        };
    }

    // الحصول على المصروفات حسب الفترة
    getExpensesByPeriod(period) {
        const now = new Date();
        let startDate;

        switch (period) {
            case 'day':
                startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
                break;
            case 'week':
                startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                break;
            case 'month':
                startDate = new Date(now.getFullYear(), now.getMonth(), 1);
                break;
            default:
                return this.expenses;
        }

        return this.expenses.filter(expense => {
            const expenseDate = new Date(expense.date || expense.createdAt);
            return expenseDate >= startDate;
        });
    }

    // حفظ البيانات في التخزين المحلي
    saveToStorage() {
        localStorage.setItem('expenses', JSON.stringify(this.expenses));
    }
}

// تهيئة نظام المصروفات
const expensesManager = new ExpensesManager();

// تحميل صفحة المصروفات
function loadExpensesPage() {
    loadExpensesTable();
    updateExpensesStats();
}

// تحميل جدول المصروفات
function loadExpensesTable() {
    const tableBody = document.getElementById('expenses-table-body');
    const expenses = expensesManager.getAllExpenses();

    if (expenses.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="5" class="text-center">لا توجد مصروفات</td></tr>';
        return;
    }

    tableBody.innerHTML = expenses.map(expense => `
        <tr>
            <td>${expense.title}</td>
            <td>${expense.amount} ريال</td>
            <td>${new Date(expense.date || expense.createdAt).toLocaleDateString('ar-SA')}</td>
            <td><span class="badge ${getPaymentMethodBadgeClass(expense.paymentMethod)}">${getPaymentMethodText(expense.paymentMethod)}</span></td>
            <td>
                <button class="btn btn-sm btn-primary view-expense-btn" data-id="${expense.id}">
                    <i class="bi bi-eye"></i>
                </button>
                <button class="btn btn-sm btn-danger delete-expense-btn" data-id="${expense.id}">
                    <i class="bi bi-trash"></i>
                </button>
            </td>
        </tr>
    `).join('');

    // إضافة مستمعات الأحداث
    setupExpensesListeners();
}

// تحديث إحصائيات المصروفات
function updateExpensesStats() {
    const stats = expensesManager.getExpensesStatistics();
    const container = document.getElementById('expenses-stats');

    container.innerHTML = `
        <div class="row">
            <div class="col-md-3">
                <div class="neumorphic-card stat-card">
                    <i class="bi bi-calendar-day icon-lg text-primary"></i>
                    <div class="stat-number">${stats.today.toFixed(2)}</div>
                    <div class="stat-label">اليوم</div>
                </div>
            </div>
            <div class="col-md-3">
                <div class="neumorphic-card stat-card">
                    <i class="bi bi-calendar-week icon-lg text-info"></i>
                    <div class="stat-number">${stats.thisWeek.toFixed(2)}</div>
                    <div class="stat-label">هذا الأسبوع</div>
                </div>
            </div>
            <div class="col-md-3">
                <div class="neumorphic-card stat-card">
                    <i class="bi bi-calendar-month icon-lg text-warning"></i>
                    <div class="stat-number">${stats.thisMonth.toFixed(2)}</div>
                    <div class="stat-label">هذا الشهر</div>
                </div>
            </div>
            <div class="col-md-3">
                <div class="neumorphic-card stat-card">
                    <i class="bi bi-cash-coin icon-lg text-success"></i>
                    <div class="stat-number">${stats.total.toFixed(2)}</div>
                    <div class="stat-label">الإجمالي</div>
                </div>
            </div>
        </div>
        <div class="row mt-4">
            <div class="col-md-12">
                <h6>توزيع المصروفات حسب طريقة الدفع:</h6>
                <div class="row">
                    <div class="col-md-4">
                        <div class="neumorphic-card p-3 text-center">
                            <i class="bi bi-cash text-success fs-2"></i>
                            <h5>${stats.byPaymentMethod.cash.toFixed(2)} ريال</h5>
                            <small>نقداً</small>
                        </div>
                    </div>
                    <div class="col-md-4">
                        <div class="neumorphic-card p-3 text-center">
                            <i class="bi bi-credit-card text-primary fs-2"></i>
                            <h5>${stats.byPaymentMethod.card.toFixed(2)} ريال</h5>
                            <small>بطاقة ائتمان</small>
                        </div>
                    </div>
                    <div class="col-md-4">
                        <div class="neumorphic-card p-3 text-center">
                            <i class="bi bi-bank text-info fs-2"></i>
                            <h5>${stats.byPaymentMethod.transfer.toFixed(2)} ريال</h5>
                            <small>تحويل بنكي</small>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
}

// إعداد مستمعات الأحداث
function setupExpensesListeners() {
    // عرض تفاصيل المصروف
    document.querySelectorAll('.view-expense-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const expenseId = parseInt(btn.dataset.id);
            showExpenseDetails(expenseId);
        });
    });

    // حذف مصروف
    document.querySelectorAll('.delete-expense-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const expenseId = parseInt(btn.dataset.id);
            deleteExpense(expenseId);
        });
    });

    // إضافة مستمع لنموذج المصروف
    const expenseForm = document.getElementById('expense-form');
    if (expenseForm) {
        expenseForm.addEventListener('submit', saveExpense);
    }
}

// حفظ مصروف جديد
function saveExpense(e) {
    e.preventDefault();

    const title = document.getElementById('expense-title').value;
    const amount = parseFloat(document.getElementById('expense-amount').value);
    const date = document.getElementById('expense-date').value;
    const paymentMethod = document.getElementById('expense-payment-method').value;
    const description = document.getElementById('expense-description').value;

    if (!title || isNaN(amount) || !date) {
        alert('يرجى ملء جميع الحقول المطلوبة');
        return;
    }

    const expenseData = {
        title,
        amount,
        date,
        paymentMethod,
        description: description || null
    };

    try {
        expensesManager.addExpense(expenseData);
        document.getElementById('expense-form').reset();
        loadExpensesTable();
        updateExpensesStats();
        alert('تم حفظ المصروف بنجاح');
    } catch (error) {
        alert(error.message);
    }
}

// عرض تفاصيل المصروف
function showExpenseDetails(expenseId) {
    const expense = expensesManager.getAllExpenses().find(e => e.id === expenseId);
    if (!expense) return;

    const modal = createModal(`تفاصيل المصروف: ${expense.title}`);

    modal.querySelector('.modal-body').innerHTML = `
        <div class="row">
            <div class="col-md-12">
                <div class="mb-3">
                    <strong>العنوان:</strong> ${expense.title}
                </div>
                <div class="mb-3">
                    <strong>المبلغ:</strong> ${expense.amount} ريال
                </div>
                <div class="mb-3">
                    <strong>التاريخ:</strong> ${new Date(expense.date || expense.createdAt).toLocaleDateString('ar-SA')}
                </div>
                <div class="mb-3">
                    <strong>طريقة الدفع:</strong> ${getPaymentMethodText(expense.paymentMethod)}
                </div>
                ${expense.description ? `
                    <div class="mb-3">
                        <strong>الوصف:</strong>
                        <p>${expense.description}</p>
                    </div>
                ` : ''}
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

// حذف مصروف
function deleteExpense(expenseId) {
    if (confirm('هل أنت متأكد من حذف هذا المصروف؟')) {
        try {
            expensesManager.deleteExpense(expenseId);
            loadExpensesTable();
            updateExpensesStats();
            alert('تم حذف المصروف بنجاح');
        } catch (error) {
            alert(error.message);
        }
    }
}

// دوال مساعدة
function getPaymentMethodText(method) {
    const methodMap = {
        'cash': 'نقداً',
        'card': 'بطاقة ائتمان',
        'transfer': 'تحويل بنكي'
    };
    return methodMap[method] || method;
}

function getPaymentMethodBadgeClass(method) {
    const classMap = {
        'cash': 'bg-success',
        'card': 'bg-primary',
        'transfer': 'bg-info'
    };
    return classMap[method] || 'bg-secondary';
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