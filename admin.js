// admin.js

// กำหนดผู้ใช้และรหัสผ่าน
const ADMIN_USERNAME = 'admin';
const ADMIN_PASSWORD = '1234';

// Helper functions for Local Storage
const getMenuItems = () => {
    let items = localStorage.getItem('menuItems');
    return items ? JSON.parse(items) : [];
};

const getOrders = () => {
    let orders = localStorage.getItem('orders');
    return orders ? JSON.parse(orders) : [];
};

const saveMenuItems = (items) => {
    localStorage.setItem('menuItems', JSON.stringify(items));
};

const saveOrders = (orders) => {
    localStorage.setItem('orders', JSON.stringify(orders));
};

// ฟังก์ชันสำหรับจัดการ Login
const handleLogin = (event) => {
    event.preventDefault();
    const usernameInput = document.getElementById('username').value;
    const passwordInput = document.getElementById('password').value;
    const loginError = document.getElementById('login-error');

    if (usernameInput === ADMIN_USERNAME && passwordInput === ADMIN_PASSWORD) {
        localStorage.setItem('isAuthenticated', 'true');
        showAdminDashboard();
    } else {
        loginError.textContent = 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง';
    }
};

// ฟังก์ชันสำหรับจัดการ Logout
const handleLogout = () => {
    localStorage.removeItem('isAuthenticated');
    window.location.reload();
};

// ฟังก์ชันสำหรับสลับหน้าจอ (Login/Dashboard)
const showAdminDashboard = () => {
    const loginPage = document.getElementById('login-page');
    const adminDashboard = document.getElementById('admin-dashboard');
    if (loginPage && adminDashboard) {
        loginPage.classList.add('hidden');
        adminDashboard.classList.remove('hidden');
        renderAdminMenu();
        renderAdminOrders();
        switchTab('menu');
    }
};

// ฟังก์ชันสำหรับสลับ Tab
const switchTab = (tabName) => {
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.add('hidden');
    });
    const targetTab = document.getElementById(`${tabName}-tab`);
    if (targetTab) {
        targetTab.classList.remove('hidden');
    }

    document.querySelectorAll('.tab-button').forEach(btn => {
        btn.classList.remove('active');
    });
    const activeBtn = document.querySelector(`[data-tab="${tabName}"]`);
    if (activeBtn) {
        activeBtn.classList.add('active');
    }
};

// ฟังก์ชันสำหรับแสดงรายการเมนูในหน้าแอดมิน
const renderAdminMenu = (view = 'list') => {
    const menuList = document.getElementById('menu-list-admin');
    if (!menuList) return;
    menuList.innerHTML = '';
    const items = getMenuItems();

    // กำหนด class เพื่อเปลี่ยนการแสดงผล
    menuList.className = view === 'grid' ? 'menu-grid-admin' : 'menu-table-container';

    if (items.length === 0) {
        menuList.innerHTML = '<p>ไม่มีเมนูอาหาร</p>';
        return;
    }

    items.forEach(item => {
        if (view === 'grid') {
            const itemCard = document.createElement('div');
            itemCard.className = 'menu-item-card-admin';
            itemCard.innerHTML = `
                <img src="${item.image}" alt="${item.name}">
                <div class="card-body">
                    <h3>${item.name}</h3>
                    <p>${item.price} บาท</p>
                    <div class="menu-actions">
                        <button class="btn btn-primary edit-btn" data-item-id="${item.id}">แก้ไข</button>
                        <button class="btn btn-danger delete-btn" data-item-id="${item.id}">ลบ</button>
                    </div>
                </div>
            `;
            menuList.appendChild(itemCard);
        } else { // 'list' view
            const itemRow = document.createElement('div');
            itemRow.className = 'menu-item-row';
            itemRow.innerHTML = `
                <span>${item.name}</span>
                <span>${item.price} บาท</span>
                <div class="menu-actions">
                    <button class="btn btn-primary edit-btn" data-item-id="${item.id}">แก้ไข</button>
                    <button class="btn btn-danger delete-btn" data-item-id="${item.id}">ลบ</button>
                </div>
            `;
            menuList.appendChild(itemRow);
        }
    });
};

// ฟังก์ชันสำหรับแสดงรายการคำสั่งซื้อ
const renderAdminOrders = () => {
    const ordersList = document.getElementById('orders-list-admin');
    if (!ordersList) return;
    ordersList.innerHTML = '';
    const orders = getOrders();

    if (orders.length === 0) {
        ordersList.innerHTML = '<p>ไม่มีคำสั่งซื้อที่รอดำเนินการ</p>';
        return;
    }

    orders.forEach(order => {
        const orderRow = document.createElement('div');
        orderRow.className = 'order-row';
        orderRow.innerHTML = `
            <div class="order-info">
                <strong>ID:</strong> ${order.id} | <strong>เวลา:</strong> ${order.timestamp}
            </div>
            <div class="order-info">
                <strong>ยอดรวม:</strong> ${order.total} บาท
            </div>
            <div class="order-status-container">
                <strong>สถานะ:</strong> <span class="order-status ${getStatusClass(order.status)}">${order.status}</span>
            </div>
            <div class="order-actions">
                <button class="btn btn-sm btn-info update-status-btn" data-order-id="${order.id}" data-new-status="กำลังดำเนินการ">กำลังดำเนินการ</button>
                <button class="btn btn-sm btn-success update-status-btn" data-order-id="${order.id}" data-new-status="เสร็จแล้ว">เสร็จแล้ว</button>
                <button class="delete-order-btn" data-order-id="${order.id}">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-trash-fill" viewBox="0 0 16 16">
                        <path d="M2.5 1a1 1 0 0 0-1 1v1a1 1 0 0 0 1 1H3v9a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2V4h.5a1 1 0 0 0 1-1V2a1 1 0 0 0-1-1H10a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1zm3 4a.5.5 0 0 1 .5.5v7a.5.5 0 0 1-1 0v-7a.5.5 0 0 1 .5-.5M8 5a.5.5 0 0 1 .5.5v7a.5.5 0 0 1-1 0v-7a.5.5 0 0 1 .5-.5m3 .5v7a.5.5 0 0 1-1 0v-7a.5.5 0 0 1 1 0"/>
                    </svg>
                </button>
            </div>
        `;
        ordersList.appendChild(orderRow);
    });
};

// ฟังก์ชันสำหรับกำหนด class ตามสถานะ
const getStatusClass = (status) => {
    switch (status) {
        case 'รอดำเนินการ':
            return 'status-pending';
        case 'กำลังดำเนินการ':
            return 'status-in-progress';
        case 'เสร็จแล้ว':
            return 'status-completed';
        default:
            return '';
    }
};

// ฟังก์ชันสำหรับอัปเดตสถานะคำสั่งซื้อ
const updateOrderStatus = (orderId, newStatus) => {
    let orders = getOrders();
    const orderIndex = orders.findIndex(o => o.id == orderId);
    if (orderIndex > -1) {
        orders[orderIndex].status = newStatus;
        saveOrders(orders);
        renderAdminOrders();
    }
};

// ฟังก์ชันสำหรับลบคำสั่งซื้อ
const deleteOrder = (orderId) => {
    if (confirm('คุณต้องการลบคำสั่งซื้อนี้ใช่หรือไม่?')) {
        let orders = getOrders();
        orders = orders.filter(o => o.id != orderId);
        saveOrders(orders);
        renderAdminOrders();
    }
};

// ฟังก์ชันสำหรับเปิด Modal แก้ไขเมนูและเติมข้อมูล
const showEditMenuModal = (itemId) => {
    const items = getMenuItems();
    const item = items.find(i => i.id == itemId);
    if (!item) return;

    const editModal = document.getElementById('edit-modal');
    if (!editModal) return;

    document.getElementById('edit-item-id').value = item.id;
    document.getElementById('edit-item-name').value = item.name;
    document.getElementById('edit-item-price').value = item.price;
    document.getElementById('edit-item-calories').value = item.calories || '';
    document.getElementById('edit-item-ingredients').value = item.ingredients || '';
    document.getElementById('edit-item-image').value = item.image || '';

    editModal.classList.remove('hidden');
};

// ฟังก์ชันสำหรับอัปเดตข้อมูลเมนู
const updateMenuItem = (updatedItem) => {
    let items = getMenuItems();
    const itemIndex = items.findIndex(i => i.id == updatedItem.id);
    if (itemIndex > -1) {
        items[itemIndex] = updatedItem;
        saveMenuItems(items);
        renderAdminMenu();
    }
};

// ฟังก์ชันสำหรับลบเมนู
const deleteMenuItem = (itemId) => {
    if (confirm('คุณต้องการลบเมนูนี้ใช่หรือไม่?')) {
        let items = getMenuItems();
        items = items.filter(i => i.id != itemId);
        saveMenuItems(items);
        renderAdminMenu();
    }
};

// เมื่อหน้าเว็บโหลดเสร็จ
document.addEventListener('DOMContentLoaded', () => {
    const isAuthenticated = localStorage.getItem('isAuthenticated');
    if (isAuthenticated === 'true') {
        showAdminDashboard();
    } else {
        const loginPage = document.getElementById('login-page');
        if (loginPage) {
            loginPage.classList.remove('hidden');
        }
    }

    // Event Listener สำหรับ Login Form
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }

    // Event Listener สำหรับ Logout Button
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', handleLogout);
    }

    // Event Listener สำหรับ Tab
    document.querySelectorAll('.tab-button').forEach(btn => {
        btn.addEventListener('click', (event) => {
            const tabName = event.target.dataset.tab;
            switchTab(tabName);
        });
    });

    // Event Listener สำหรับปุ่มสลับมุมมอง
    const gridViewBtn = document.getElementById('grid-view-btn');
    const listViewBtn = document.getElementById('list-view-btn');

    if (gridViewBtn) {
        gridViewBtn.addEventListener('click', () => {
            renderAdminMenu('grid');
            gridViewBtn.classList.add('active');
            listViewBtn.classList.remove('active');
        });
    }
    if (listViewBtn) {
        listViewBtn.addEventListener('click', () => {
            renderAdminMenu('list');
            listViewBtn.classList.add('active');
            gridViewBtn.classList.remove('active');
        });
    }

    // Event Listener สำหรับฟอร์มเพิ่มเมนู
    const addMenuForm = document.getElementById('add-menu-form');
    if (addMenuForm) {
        addMenuForm.addEventListener('submit', (event) => {
            event.preventDefault();
            const newItem = {
                id: new Date().getTime(),
                name: document.getElementById('item-name').value,
                price: parseFloat(document.getElementById('item-price').value),
                calories: parseFloat(document.getElementById('item-calories').value) || null,
                ingredients: document.getElementById('item-ingredients').value,
                image: document.getElementById('item-image').value || 'https://via.placeholder.com/150'
            };
            let items = getMenuItems();
            items.push(newItem);
            saveMenuItems(items);
            renderAdminMenu();
            addMenuForm.reset();
            alert('บันทึกเมนูเรียบร้อยแล้ว!');
        });
    }

    // Event Listener สำหรับปุ่มแก้ไขและลบ (ใช้ event delegation)
    document.addEventListener('click', (event) => {
        if (event.target.closest('.edit-btn')) {
            const itemId = event.target.closest('.edit-btn').dataset.itemId;
            showEditMenuModal(itemId);
        }
        if (event.target.closest('.delete-btn')) {
            const itemId = event.target.closest('.delete-btn').dataset.itemId;
            deleteMenuItem(itemId);
        }
        if (event.target.closest('.update-status-btn')) {
            const orderId = event.target.closest('.update-status-btn').dataset.orderId;
            const newStatus = event.target.closest('.update-status-btn').dataset.newStatus;
            updateOrderStatus(orderId, newStatus);
        }
        if (event.target.closest('.delete-order-btn')) {
            const orderId = event.target.closest('.delete-order-btn').dataset.orderId;
            deleteOrder(orderId);
        }
        if (event.target.classList.contains('close-btn')) {
            event.target.closest('.modal').classList.add('hidden');
        }
    });

    // Event Listener สำหรับฟอร์มแก้ไขเมนู
    const editMenuForm = document.getElementById('edit-menu-form');
    if (editMenuForm) {
        editMenuForm.addEventListener('submit', (event) => {
            event.preventDefault();
            const updatedItem = {
                id: document.getElementById('edit-item-id').value,
                name: document.getElementById('edit-item-name').value,
                price: parseFloat(document.getElementById('edit-item-price').value),
                calories: parseFloat(document.getElementById('edit-item-calories').value) || null,
                ingredients: document.getElementById('edit-item-ingredients').value,
                image: document.getElementById('edit-item-image').value || 'https://via.placeholder.com/150'
            };
            updateMenuItem(updatedItem);
            document.getElementById('edit-modal').classList.add('hidden');
            alert('แก้ไขเมนูเรียบร้อยแล้ว!');
        });
    }
});