// admin.js - ระบบหลังบ้านสำหรับจัดการเมนูและออร์เดอร์ (Final Working Code)

// ----------------------------------------------------------------------
// 0. ข้อมูลผู้ดูแลระบบ และตัวแปร Global
// ----------------------------------------------------------------------

const ADMIN_USERS = [
    { username: "admin", password: "1234" },
    { username: "manager", password: "5678" },
];

var menuItems = loadMenuData(); 

function loadOrders() {
    const ordersData = localStorage.getItem('klongpinto_orders');
    return ordersData ? JSON.parse(ordersData) : [];
}

var orders = loadOrders();
let lastOrderCount = orders.length;

function getCurrentUsername() {
    return localStorage.getItem('klongpinto_current_user') || 'Admin';
}


// ----------------------------------------------------------------------
// 1. ฟังก์ชันจัดการตัวเลือกและเมนู (CRUD Logic Workers)
// ----------------------------------------------------------------------

function createOptionGroupHtml(optionGroup, index) { /* ... โค้ดสร้าง HTML ตัวเลือก ... */
    let choicesHtml = '';
    optionGroup.choices.forEach((choice) => {
        choicesHtml += `<div class="d-flex align-items-center mb-2 p-1 choice-item" style="background-color: #f0f0f0; border-radius: 3px;"><input type="text" class="form-control form-control-sm me-2" placeholder="ชื่อตัวเลือกย่อย" value="${choice.name}"><input type="number" class="form-control form-control-sm me-2" placeholder="+ราคา" value="${choice.price_change}"><button type="button" class="btn btn-sm btn-outline-danger" onclick="this.closest('.choice-item').remove()"><i class="fas fa-minus"></i></button></div>`;
    });

    const isTextarea = optionGroup.type === 'textarea';
    return `<div class="card p-3 mb-3 option-group-card" data-group-index="${index}"><div class="d-flex justify-content-between align-items-center mb-3"><input type="text" class="form-control fw-bold me-2" placeholder="ชื่อกลุ่มตัวเลือก (เช่น เนื้อสัตว์)" value="${optionGroup.group_name}"><select class="form-select option-type-select me-2" style="width: 150px;"><option value="radio" ${optionGroup.type === 'radio' ? 'selected' : ''}>เลือก 1 อย่าง</option><option value="checkbox" ${optionGroup.type === 'checkbox' ? 'selected' : ''}>เลือกหลายอย่าง</option><option value="textarea" ${isTextarea ? 'selected' : ''}>ช่องเขียนเพิ่มเติม</option></select><button type="button" class="btn btn-danger" onclick="this.closest('.option-group-card').remove()"><i class="fas fa-trash"></i> ลบกลุ่มนี้</button></div><div class="choices-container" style="padding-left: 20px;">${choicesHtml}</div><button type="button" class="btn btn-sm btn-outline-success mt-2 add-choice-btn" style="display: ${isTextarea ? 'none' : 'block'};"><i class="fas fa-plus"></i> เพิ่มรายการย่อย</button></div>`;
}

function addChoiceItem(event) {
    const target = event.currentTarget; 
    const container = target.closest('.option-group-card').querySelector('.choices-container');
    const choiceHtml = `
        <div class="d-flex align-items-center mb-2 p-1 choice-item" style="background-color: #f0f0f0; border-radius: 3px;">
            <input type="text" class="form-control form-control-sm me-2" placeholder="ชื่อตัวเลือกย่อย" value="ตัวเลือกใหม่">
            <input type="number" class="form-control form-control-sm me-2" placeholder="+ราคา" value="0">
            <button type="button" class="btn btn-sm btn-outline-danger" onclick="this.closest('.choice-item').remove()"><i class="fas fa-minus"></i></button>
        </div>
    `;
    container.insertAdjacentHTML('beforeend', choiceHtml);
}

function addOptionGroup() {
    const container = document.getElementById('options-container');
    const newIndex = container.children.length;
    const newGroup = { group_name: '', type: 'radio', choices: [] }; // สร้างกลุ่มว่างเปล่า
    container.insertAdjacentHTML('beforeend', createOptionGroupHtml(newGroup, newIndex));
    bindOptionEventListeners();
}

function toggleChoiceButtons(event) {
    const groupCard = event.currentTarget.closest('.option-group-card');
    const type = event.currentTarget.value;
    const choicesContainer = groupCard.querySelector('.choices-container');
    const addButton = groupCard.querySelector('.add-choice-btn');
    
    if (type === 'textarea') {
        choicesContainer.innerHTML = ''; 
        if (addButton) addButton.style.display = 'none';
    } else {
        if (addButton) addButton.style.display = 'block';
        if (choicesContainer.children.length === 0) {
            addChoiceItem({ currentTarget: addButton });
        }
    }
}

function bindOptionEventListeners() {
    document.querySelectorAll('.add-choice-btn').forEach(btn => {
        btn.removeEventListener('click', addChoiceItem);
        btn.addEventListener('click', addChoiceItem);
    });
    document.querySelectorAll('.option-type-select').forEach(select => {
        select.removeEventListener('change', toggleChoiceButtons);
        select.addEventListener('change', toggleChoiceButtons);
    });
}

function loadMenuToModal(event) {
    const menuId = event.currentTarget.getAttribute('data-menu-id');
    const item = menuItems.find(i => i.id === menuId);
    
    const isNew = !item;
    
    document.getElementById('menuModalLabel').textContent = isNew ? 'เพิ่มเมนูใหม่' : 'แก้ไขเมนู: ' + item.name;
    document.getElementById('menu-id').value = isNew ? '' : item.id;
    document.getElementById('menu-name').value = isNew ? '' : item.name;
    document.getElementById('menu-price').value = isNew ? 0 : item.price;
    document.getElementById('menu-image').value = isNew ? '' : item.image || '';
    document.getElementById('menu-category').value = isNew ? 'ข้าวราด' : item.category || 'ข้าวราด';
    
    const optionsContainer = document.getElementById('options-container');
    optionsContainer.innerHTML = '';

    const optionsToLoad = isNew ? [] : item.options;

    optionsToLoad.forEach((option, index) => {
        optionsContainer.insertAdjacentHTML('beforeend', createOptionGroupHtml(option, index));
    });

    bindOptionEventListeners();
}

function handleMenuFormSubmit(e) {
    e.preventDefault(); 
    
    const menuId = document.getElementById('menu-id').value;
    const options = [];
    
    document.querySelectorAll('.option-group-card').forEach(groupCard => {
        const groupName = groupCard.querySelector('input[placeholder="ชื่อกลุ่มตัวเลือก (เช่น เนื้อสัตว์)"]').value;
        const groupType = groupCard.querySelector('select').value;
        const choices = [];

        if (groupType !== 'textarea') {
            groupCard.querySelectorAll('.choices-container > .choice-item').forEach(choiceDiv => {
                const nameInput = choiceDiv.querySelector('input[type="text"]').value;
                const priceElement = choiceDiv.querySelector('input[type="number"]');
                const priceInput = parseFloat(priceElement ? priceElement.value : '0') || 0; 
                if (nameInput.trim() !== '') { choices.push({ name: nameInput.trim(), price_change: priceInput }); }
            });
        }
        if (groupName.trim() !== '') { options.push({ group_name: groupName.trim(), type: groupType, choices: choices }); }
    });

    const newMenu = {
        id: menuId || 'M' + Date.now(), 
        name: document.getElementById('menu-name').value.trim(),
        price: parseFloat(document.getElementById('menu-price').value) || 0,
        image: document.getElementById('menu-image').value.trim(),
        category: document.getElementById('menu-category').value,
        options: options
    };
    
    if (menuId) {
        const index = menuItems.findIndex(i => i.id === menuId);
        if (index > -1) { menuItems[index] = newMenu; }
    } else { menuItems.push(newMenu); }
    
    localStorage.setItem('klongpinto_menu', JSON.stringify(menuItems)); 
    
    const modal = bootstrap.Modal.getInstance(document.getElementById('menuModal'));
    if (modal) { modal.hide(); }
    
    menuItems = loadMenuData(); 
    renderAdminMenu(); 
}

function deleteMenu(event) {
    if (!confirm('ยืนยันการลบเมนูนี้?')) return;
    const menuId = event.currentTarget.getAttribute('data-menu-id');
    menuItems = menuItems.filter(item => item.id !== menuId);
    localStorage.setItem('klongpinto_menu', JSON.stringify(menuItems));
    renderAdminMenu();
}

function toggleMenuStatus(event) {
    const menuId = event.currentTarget.getAttribute('data-menu-id');
    const isEnabled = event.currentTarget.checked;

    const itemIndex = menuItems.findIndex(i => i.id === menuId);
    if (itemIndex > -1) {
        // ใช้ enabled: true เป็นค่าเริ่มต้นหากไม่มี property นี้
        menuItems[itemIndex].enabled = isEnabled;
        localStorage.setItem('klongpinto_menu', JSON.stringify(menuItems));
        // ไม่ต้อง render ใหม่ เพราะสวิตช์เปลี่ยนสถานะเองแล้ว
    }
}

function renderAdminMenu() {
    const tableBody = document.getElementById('menu-admin-list');
    if (!tableBody) return; 
    tableBody.innerHTML = '';
    
    if (menuItems.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="6" class="text-center text-muted">ยังไม่มีรายการเมนู</td></tr>';
    }

    menuItems.forEach((item, index) => {
        // ถ้าไม่มี property 'enabled' ให้ถือว่าเปิดใช้งาน (true)
        const isEnabled = item.enabled !== false;

        const row = `
            <tr>
                <td>${index + 1}</td>
                <td><img src="${item.image ? `./images/${item.image}` : './images/default.jpg'}" alt="${item.name}" style="width: 50px; height: 50px; object-fit: cover;"></td>
                <td>${item.name}</td>
                <td>${item.price.toFixed(2)}</td>
                <td>
                    <div class="form-check form-switch"><input class="form-check-input menu-status-toggle" type="checkbox" role="switch" data-menu-id="${item.id}" ${isEnabled ? 'checked' : ''}></div>
                </td>
                <td>
                    <button class="btn btn-sm btn-warning edit-menu-btn" data-bs-toggle="modal" data-bs-target="#menuModal" data-menu-id="${item.id}">แก้ไข</button>
                    <button class="btn btn-sm btn-danger delete-menu-btn" data-menu-id="${item.id}">ลบ</button>
                </td>
            </tr>
        `;
        tableBody.insertAdjacentHTML('beforeend', row);
    });

    document.querySelectorAll('.edit-menu-btn').forEach(btn => btn.addEventListener('click', loadMenuToModal));
    document.querySelectorAll('.delete-menu-btn').forEach(btn => btn.addEventListener('click', deleteMenu));
    document.querySelectorAll('.menu-status-toggle').forEach(toggle => {
        toggle.removeEventListener('change', toggleMenuStatus);
        toggle.addEventListener('change', toggleMenuStatus);
    });
    
    const addOptionBtn = document.getElementById('add-option-btn');
    if (addOptionBtn) {
        addOptionBtn.removeEventListener('click', addOptionGroup);
        addOptionBtn.addEventListener('click', addOptionGroup);
    }
}

function renderAdminReviews() {
    const container = document.getElementById('admin-review-list');
    if (!container) return;

    menuItems = loadMenuData();
    container.innerHTML = '';

    const itemsWithReviews = menuItems.filter(item => item.ratings && item.ratings.length > 0);

    if (itemsWithReviews.length === 0) {
        container.innerHTML = '<div class="col-12"><div class="alert alert-secondary">ยังไม่มีรีวิวจากลูกค้า</div></div>';
        return;
    }

    itemsWithReviews.forEach(item => {
        const avgRating = item.ratings.reduce((sum, r) => sum + r.stars, 0) / item.ratings.length;

        let reviewsHtml = '';
        item.ratings.slice().reverse().forEach(review => {
            let starsHtml = '';
            for (let i = 0; i < 5; i++) {
                starsHtml += `<i class="fa-star ${i < review.stars ? 'fas text-warning' : 'far'}"></i>`;
            }
            reviewsHtml += `
                <div class="list-group-item">
                    <div class="d-flex w-100 justify-content-between">
                        <h6 class="mb-1">${review.user}</h6>
                        <small>${starsHtml}</small>
                    </div>
                    <p class="mb-1">${review.comment}</p>
                </div>
            `;
        });

        const cardHtml = `
            <div class="col">
                <div class="card h-100">
                    <div class="card-header">
                        <strong>${item.name}</strong>
                        <span class="float-end">คะแนนเฉลี่ย: ${avgRating.toFixed(1)} <i class="fas fa-star text-warning"></i></span>
                    </div>
                    <div class="card-body p-0">
                        <div class="list-group list-group-flush" style="max-height: 300px; overflow-y: auto;">${reviewsHtml}</div>
                    </div>
                </div>
            </div>
        `;
        container.insertAdjacentHTML('beforeend', cardHtml);
    });
}

let salesChartInstance = null; // ตัวแปรสำหรับเก็บ instance ของ chart

function renderDashboard() {
    const allOrders = loadOrders().filter(order => order.status === 'Delivered'); // กรองเฉพาะออร์เดอร์ที่จัดส่งแล้ว

    // --- คำนวณข้อมูลสรุป ---
    const totalSales = allOrders.reduce((sum, order) => sum + order.total, 0);
    const totalOrders = allOrders.length;
    const avgSale = totalOrders > 0 ? totalSales / totalOrders : 0;

    document.getElementById('summary-total-sales').textContent = `${totalSales.toFixed(2)} ฿`;
    document.getElementById('summary-total-orders').textContent = totalOrders;
    document.getElementById('summary-avg-sale').textContent = `${avgSale.toFixed(2)} ฿`;

    // --- เตรียมข้อมูลสำหรับกราฟ (ยอดขาย 7 วันล่าสุด) ---
    const salesByDay = {};
    for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const key = d.toISOString().split('T')[0]; // YYYY-MM-DD
        salesByDay[key] = 0;
    }

    allOrders.forEach(order => {
        const orderDate = new Date(order.timestamp);
        const key = orderDate.toISOString().split('T')[0];
        if (key in salesByDay) {
            salesByDay[key] += order.total;
        }
    });

    const chartLabels = Object.keys(salesByDay).map(dateStr => {
        const d = new Date(dateStr);
        return `${d.getDate()}/${d.getMonth() + 1}`; // Format DD/MM
    });
    const chartData = Object.values(salesByDay);

    // --- วาดกราฟ ---
    const ctx = document.getElementById('salesChart').getContext('2d');
    if (salesChartInstance) {
        salesChartInstance.destroy(); // ทำลายกราฟเก่าก่อนวาดใหม่
    }
    salesChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: chartLabels,
            datasets: [{
                label: 'ยอดขาย (บาท)',
                data: chartData,
                backgroundColor: 'rgba(74, 124, 89, 0.7)',
                borderColor: 'rgba(74, 124, 89, 1)',
                borderWidth: 1
            }]
        },
        options: {
            scales: {
                y: { beginAtZero: true }
            }
        }
    });
}

// ----------------------------------------------------------------------
// 2. ฟังก์ชันจัดการออร์เดอร์ (Order Logic & Rendering)
// ----------------------------------------------------------------------

function isToday(timestamp) {
    const today = new Date();
    const date = new Date(timestamp);
    return date.getDate() === today.getDate() && date.getMonth() === today.getMonth() && date.getFullYear() === today.getFullYear();
}

function filterOrdersByTime(ordersList, filterType) {
    if (filterType === 'all') {
        return ordersList;
    }
    
    if (filterType === 'today') {
        return ordersList.filter(order => isToday(order.timestamp));
    }
    
    if (filterType === 'yesterday') {
        const now = new Date();
        const yesterday = new Date(now);
        yesterday.setDate(now.getDate() - 1);
        
        return ordersList.filter(order => {
            const orderDate = new Date(order.timestamp);
            return orderDate.getDate() === yesterday.getDate() &&
                   orderDate.getMonth() === yesterday.getMonth() &&
                   orderDate.getFullYear() === yesterday.getFullYear();
        });
    }

    return ordersList;
}

function showDailySummary() {
    const allOrders = loadOrders();
    const todayOrders = filterOrdersByTime(allOrders, 'today');
    const totalSales = todayOrders.reduce((sum, order) => sum + order.total, 0);
    const completedOrders = todayOrders.filter(order => order.status === 'Delivered').length;
    const pendingOrders = todayOrders.filter(order => order.status === 'Pending' || order.status === 'Processing').length;

    let summaryMsg = `
        **สรุปยอดขายวันนี้:**
        - จำนวนออร์เดอร์ทั้งหมด: ${todayOrders.length} รายการ
        - ยอดขายรวม: ${totalSales.toFixed(2)} บาท
        - ออร์เดอร์ที่เสร็จสมบูรณ์: ${completedOrders} รายการ
        - ออร์เดอร์ที่รอดำเนินการ: ${pendingOrders} รายการ
    `;
    
    alert(summaryMsg.replace(/^-/gm, '\u2022').replace(/\*\*/g, ''));
}

function getStatusBadge(status) {
    switch(status) {
        case 'Pending': return '<span class="badge bg-warning text-dark">รอยืนยัน</span>';
        case 'Processing': return '<span class="badge bg-primary">กำลังทำ</span>';
        case 'Ready': return '<span class="badge bg-info">พร้อมส่ง</span>';
        case 'Delivered': return '<span class="badge bg-success">จัดส่งแล้ว</span>';
        default: return '<span class="badge bg-secondary">ไม่ทราบสถานะ</span>';
    }
}

function getNextStatus(currentStatus) {
    switch(currentStatus) {
        case 'Pending': return 'Processing';
        case 'Processing': return 'Ready';
        case 'Ready': return 'Delivered';
        default: return 'Pending';
    }
}

function updateOrderStatus(event) {
    const orderIdString = event.currentTarget.getAttribute('data-order-id');
    const orderIndex = orders.findIndex(o => o.id.toString() === orderIdString);
    
    if (orderIndex === -1) { return; }

    const currentStatus = orders[orderIndex].status;
    const newStatus = getNextStatus(currentStatus);
    
    if (currentStatus === 'Delivered') { return; }
    
    const userName = getCurrentUsername();
    const updateTime = new Date().toLocaleString();

    const newStatusEntry = { status: newStatus, user: userName, timestamp: updateTime };

    if (!orders[orderIndex].statusHistory) {
        orders[orderIndex].statusHistory = [{ status: currentStatus, user: 'System/Order Placement', timestamp: updateTime }];
    }
    
    orders[orderIndex].status = newStatus;
    orders[orderIndex].statusHistory.push(newStatusEntry); 
    
    localStorage.setItem('klongpinto_orders', JSON.stringify(orders));

    const modalElement = document.getElementById('orderDetailModal');
    if (modalElement && bootstrap.Modal.getInstance(modalElement)) {
        bootstrap.Modal.getInstance(modalElement).hide(); 
    }
    
    renderOrders();
}

// ใน admin.js - ฟังก์ชัน printOrderDetails() ที่ได้รับการแก้ไขแล้ว

function printOrderDetails() {
    const detailContent = document.getElementById('detail-order-items');
    const totalDisplay = document.getElementById('detail-order-total');

    if (!detailContent || !totalDisplay) return alert('ไม่พบรายละเอียดคำสั่งซื้อ');

    let printContent = `
        <html>
        <head>
            <title>ใบเสร็จ - กล่องปินโต</title>
            
            <style>
                @import url('https://fonts.googleapis.com/css2?family=Prompt:wght@400;600&display=swap');
                
                body { 
                    font-family: 'Prompt', sans-serif; /* กำหนดฟอนต์ที่ทันสมัย */
                    margin: 0; 
                    padding: 20px; 
                    font-size: 11pt; 
                }
                .receipt-header { text-align: center; margin-bottom: 15px; border-bottom: 2px solid #333; padding-bottom: 10px; }
                .receipt-header h3 { margin: 0; }
                .total-line { font-size: 14pt; font-weight: bold; margin-top: 15px; border-top: 2px solid #333; padding-top: 10px; text-align: right; }
                .modal-body { padding: 0 !important; text-align: left; }
                @media print { 
                    /* บังคับให้แสดงสีพื้นหลัง */
                    .list-group-item { background-color: #f8f9fa !important; -webkit-print-color-adjust: exact; }
                }
            </style>
        </head>
        <body>
            <div class="receipt-header">
                <h3>ร้านกล่องปินโต (Klong Pinto)</h3>
                <p>ใบเสร็จคำสั่งซื้อ (ORDER)</p>
            </div>
            
            ${detailContent.innerHTML}

            <div class="total-line">
                ยอดรวมสุทธิ: ${totalDisplay.textContent} ฿
            </div>
        </body>
        </html>
    `;

    const printWindow = window.open('', '_blank', 'height=600,width=800');
    printWindow.document.write(printContent);
    printWindow.document.close();
    
    // สั่งพิมพ์ทันที
    printWindow.onload = function() {
        printWindow.print();
    };
}
function showOrderDetail(event) {
    const orderId = event.currentTarget.getAttribute('data-order-id');
    const order = orders.find(o => o.id.toString() === orderId);
    if (!order) return;

    document.getElementById('detail-order-id').textContent = order.orderId.toString().slice(-5);
    document.getElementById('detail-order-total').textContent = order.total.toFixed(2);
    
    let itemsHtml = `
        <p class="mb-1"><strong>ชื่อลูกค้า:</strong> ${order.customer?.name || 'ไม่ระบุ'}</p>
        <p class="mb-1"><strong>เบอร์โทร:</strong> ${order.customer?.phone || 'ไม่มีข้อมูล'}</p>
        <p class="mb-1"><strong>ที่อยู่จัดส่ง:</strong> ${order.customer?.address || 'ไม่มีข้อมูล'}</p>
        <hr>
        <p><strong>เวลาสั่ง:</strong> ${new Date(order.timestamp).toLocaleTimeString()} (${new Date(order.timestamp).toLocaleDateString()})</p>
        <p><strong>วิธีชำระ:</strong> ${order.paymentMethod}</p>
        <p><strong>สถานะปัจจุบัน:</strong> ${getStatusBadge(order.status)}</p>
        <hr>
        <h6>รายการสินค้า:</h6>
        <ul class="list-group list-group-flush mb-4">
    `;

    order.items.forEach(item => {
        let optionsDetail = Object.entries(item.options).map(([key, val]) => {
            return val.trim() ? `${key}: ${val}` : null; 
        }).filter(n => n).join(', ');

        itemsHtml += `
            <li class="list-group-item d-flex justify-content-between align-items-center" style="background-color: var(--color-light-cream);">
                <div>
                    <strong>${item.name}</strong> <span class="badge bg-primary rounded-pill ms-1">x${item.quantity || 1}</span>
                    <small class="d-block text-muted">${optionsDetail}</small>
                </div>
                <span class="badge bg-secondary rounded-pill">${(item.unitPrice * (item.quantity || 1)).toFixed(2)} ฿</span>
            </li>
        `;
    });
    itemsHtml += '</ul>';
    
    let historyHtml = '<h6>ประวัติสถานะ:</h6>';
    const history = order.statusHistory || [{ status: order.status, user: 'System', timestamp: order.timestamp }];
    
    history.slice().reverse().forEach(entry => { 
        historyHtml += `<p class="mb-1" style="font-size: 0.9em;">
            <span class="badge bg-secondary me-1">${entry.status}</span> 
            โดย <strong>${entry.user}</strong> เมื่อ ${new Date(entry.timestamp).toLocaleTimeString()}
        </p>`;
    });

    document.getElementById('detail-order-items').innerHTML = itemsHtml + historyHtml;

    // NEW: Show payment slip if it exists
    const slipContainer = document.getElementById('detail-slip-info');
    const slipImageThumbnail = document.getElementById('slip-image-thumbnail');
    const slipImageLink = document.getElementById('slip-image-link');

    if (order.paymentSlip && slipContainer && slipImageThumbnail && slipImageLink) {
        slipImageThumbnail.src = order.paymentSlip;
        slipImageLink.href = order.paymentSlip;
        slipContainer.classList.remove('d-none');
    } else if (slipContainer) {
        slipContainer.classList.add('d-none');
    }
    const updateBtn = document.getElementById('update-status-btn');
    updateBtn.removeEventListener('click', updateOrderStatus);
    
    updateBtn.setAttribute('data-order-id', order.id);
    
    const nextStatus = getNextStatus(order.status);
    updateBtn.textContent = `เปลี่ยนสถานะเป็น '${nextStatus}'`;
    updateBtn.className = `btn btn-${order.status === 'Delivered' ? 'secondary' : 'warning'}`;
    updateBtn.disabled = order.status === 'Delivered';
    
    updateBtn.addEventListener('click', updateOrderStatus);

    const printBtn = document.getElementById('print-order-btn');
    if (printBtn) {
        printBtn.removeEventListener('click', printOrderDetails);
        printBtn.addEventListener('click', printOrderDetails);
    }
}

function renderOrders() {
    orders = loadOrders();
    const orderTableBody = document.getElementById('order-list-table');
    const orderSummary = document.getElementById('order-summary');
    if (!orderTableBody) return; 

    // รับค่า Filter ปัจจุบัน
    const statusFilter = document.getElementById('status-filter')?.value || 'All';
    const timeFilter = document.getElementById('time-filter')?.value || 'all';

    let pendingCount = 0;
    let filteredOrders = orders;

    // 1. กรองตามวัน/เวลา
    filteredOrders = filterOrdersByTime(filteredOrders, timeFilter);

    // 2. กรองตามสถานะ
    if (statusFilter !== 'All') {
        filteredOrders = filteredOrders.filter(order => order.status === statusFilter);
    }
    // ------------------------------------

    orderTableBody.innerHTML = '';
    let totalOrdersDisplayed = filteredOrders.length;

    if (totalOrdersDisplayed === 0) {
        orderTableBody.innerHTML = '<tr><td colspan="7" class="text-center text-muted">ยังไม่มีคำสั่งซื้อที่ตรงตามเงื่อนไข</td></tr>';
        orderSummary.textContent = `สรุป: ${totalOrdersDisplayed} ออร์เดอร์`;
        return;
    }

    filteredOrders.forEach(order => {
        if (order.status !== 'Delivered') {
            pendingCount++;
        }
        
        const statusBadge = getStatusBadge(order.status);
        const customerName = order.customer?.name || 'ไม่ระบุ';
        
        let paymentDisplay = order.paymentMethod;
        if (order.paymentMethod === 'Transfer' && order.paymentInfo) {
            paymentDisplay += ` <span class="badge bg-info text-dark">${order.paymentInfo}</span>`;
        }
        
        const rowHtml = `
            <tr data-order-id="${order.id}">
                <td>#${order.orderId.toString().slice(-5)}</td>
                <td>${customerName}</td> 
                <td>${new Date(order.timestamp).toLocaleTimeString()}</td>
                <td>${order.total.toFixed(2)} ฿</td>
                <td>${paymentDisplay}</td>
                <td>${statusBadge}</td>
                <td>
                    <button class="btn btn-sm btn-info view-detail-btn" 
                            data-bs-toggle="modal" 
                            data-bs-target="#orderDetailModal" 
                            data-order-id="${order.id}">รายละเอียด</button>
                    
                    <button class="btn btn-sm btn-outline-warning ms-2 update-status-btn" 
                            data-order-id="${order.id}" 
                            ${order.status === 'Delivered' ? 'disabled' : ''}>
                        ถัดไป
                    </button>
                </td>
            </tr>
        `;
        orderTableBody.insertAdjacentHTML('beforeend', rowHtml);
    });

    orderSummary.textContent = `สรุป: มี ${pendingCount} ออร์เดอร์ที่รอการดำเนินการ (จากทั้งหมด ${totalOrdersDisplayed} รายการ)`;
    
    // ผูก Event Listener
    document.querySelectorAll('.view-detail-btn').forEach(btn => {
        btn.removeEventListener('click', showOrderDetail);
        btn.addEventListener('click', showOrderDetail);
    });

    document.querySelectorAll('.update-status-btn').forEach(btn => {
        btn.removeEventListener('click', updateOrderStatus);
        btn.addEventListener('click', updateOrderStatus);
    });
    
    // ผูก Listener ให้ Filter Controls อีกครั้งเมื่อ render เสร็จ
    document.getElementById('status-filter')?.addEventListener('change', renderOrders);
    document.getElementById('time-filter')?.addEventListener('change', renderOrders);
    document.getElementById('show-summary-btn')?.removeEventListener('click', showDailySummary);
    document.getElementById('show-summary-btn')?.addEventListener('click', showDailySummary);
}


// ----------------------------------------------------------------------
// 4. ฟังก์ชัน Polling และ View Control (Manager Group)
// ----------------------------------------------------------------------

function checkForNewOrders() {
    const currentOrders = loadOrders();
    const currentCount = currentOrders.length;
    const soundElement = document.getElementById('new-order-sound');

    if (currentCount > lastOrderCount) {
        console.log("!!! NEW ORDER DETECTED !!!");
        
        if (soundElement) {
            soundElement.pause();
            soundElement.currentTime = 0;
            soundElement.play().catch(e => console.warn("Sound play blocked:", e));
        }
        
        orders = currentOrders;
        
        const ordersView = document.getElementById('orders-view-content'); 
        if (ordersView && !ordersView.classList.contains('d-none')) {
            renderOrders(); 
        }
        
        lastOrderCount = currentCount;

    } else if (currentCount < lastOrderCount) {
        lastOrderCount = currentCount;
    }
}

function checkLoginStatus() {
    return localStorage.getItem('klongpinto_admin_logged_in') === 'true';
}

function handleLogin(event) {
    const usernameInput = document.getElementById('adminUsername').value;
    const passwordInput = document.getElementById('adminPassword').value;
    const errorMsg = document.getElementById('login-error-message');

    const selectedUser = ADMIN_USERS.find(user => {
        return user.username === usernameInput && user.password === passwordInput;
    });

    if (selectedUser) {
        localStorage.setItem('klongpinto_admin_logged_in', 'true');
        localStorage.setItem('klongpinto_current_user', selectedUser.username);
        errorMsg.classList.add('d-none');
        showAdminView(); 
    } else {
        errorMsg.classList.remove('d-none');
    }
}

function handleLogout() {
    localStorage.removeItem('klongpinto_admin_logged_in');
    localStorage.removeItem('klongpinto_current_user');
    window.location.reload(); 
}

function showAdminView() {
    const loginView = document.getElementById('login-view');
    const dashboardView = document.getElementById('admin-dashboard-view');
    
    if (loginView) loginView.classList.add('d-none');
    if (dashboardView) dashboardView.classList.remove('d-none');
    
    const usernameDisplay = document.getElementById('current-username-display');
    if (usernameDisplay) {
        usernameDisplay.textContent = getCurrentUsername();
    }
    
    showDashboardView(); // เปลี่ยนหน้าเริ่มต้นเป็นหน้าสรุปยอดขาย
    
    const menuModalElement = document.getElementById('menuModal');
    if (menuModalElement) {
        new bootstrap.Modal(menuModalElement);
    }
    setInterval(checkForNewOrders, 10000); 
}

function showLoginForm() {
    const loginView = document.getElementById('login-view');
    const dashboardView = document.getElementById('admin-dashboard-view');
    
    if (loginView) loginView.classList.remove('d-none');
    if (dashboardView) dashboardView.classList.add('d-none');
}

function showDashboardView(e) {
    if (e) e.preventDefault();
    const views = ['menu-manage-view-content', 'orders-view-content', 'reviews-view-content'];
    views.forEach(id => document.getElementById(id)?.classList.add('d-none'));
    
    const dashboardView = document.getElementById('dashboard-view-content');
    if (dashboardView) dashboardView.classList.remove('d-none');

    renderDashboard();
}

function showMenuManageView(e) {
    if (e) e.preventDefault();
    const views = ['orders-view-content', 'reviews-view-content', 'dashboard-view-content'];
    views.forEach(id => document.getElementById(id)?.classList.add('d-none'));

    const menuView = document.getElementById('menu-manage-view-content');
    if (menuView) menuView.classList.remove('d-none');

    renderAdminMenu(); 
}

function showOrdersView(e) {
    if (e) e.preventDefault();
    const views = ['menu-manage-view-content', 'reviews-view-content', 'dashboard-view-content'];
    views.forEach(id => document.getElementById(id)?.classList.add('d-none'));

    const ordersView = document.getElementById('orders-view-content');
    if (ordersView) ordersView.classList.remove('d-none');
    
    renderOrders(); 
}

function showReviewsView(e) {
    if (e) e.preventDefault();
    const views = ['menu-manage-view-content', 'orders-view-content', 'dashboard-view-content'];
    views.forEach(id => document.getElementById(id)?.classList.add('d-none'));

    const reviewsView = document.getElementById('reviews-view-content');
    if (reviewsView) reviewsView.classList.remove('d-none');

    renderAdminReviews();
}

function clearAllOrders() {
    const confirmation = prompt("การกระทำนี้จะลบออร์เดอร์ทั้งหมดอย่างถาวรและไม่สามารถกู้คืนได้! หากต้องการยืนยัน พิมพ์ 'DELETE' แล้วกด OK");
    
    if (confirmation === 'DELETE') {
        localStorage.removeItem('klongpinto_orders');
        orders = []; // อัปเดตตัวแปรในหน่วยความจำ
        lastOrderCount = 0; // รีเซ็ตตัวนับออร์เดอร์
        renderOrders(); // วาดตารางใหม่
        alert('ข้อมูลออร์เดอร์ทั้งหมดถูกลบเรียบร้อยแล้ว');
    } else {
        alert('การลบข้อมูลถูกยกเลิก');
    }
}

// ----------------------------------------------------------------------
// 5. การเริ่มต้น (Initialization)
// ----------------------------------------------------------------------

document.addEventListener('DOMContentLoaded', () => {
    // 1. ตรวจสอบสถานะ Login ทันที
    if (checkLoginStatus()) {
        showAdminView(); 
    } else {
        showLoginForm();
    }

    // 2. ผูก Event Listener ให้ปุ่ม Login โดยตรง
    const loginSubmitBtn = document.getElementById('login-submit-button');
    if (loginSubmitBtn) {
        loginSubmitBtn.addEventListener('click', handleLogin);
    }
    
    // 3. ผูก Event Listener ให้ปุ่ม Logout
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', handleLogout);
    }

    // 4. ผูก Listener สำหรับ Sidebar Navigation
    const menuLink = document.getElementById('menu-link');
    const ordersLink = document.getElementById('orders-link');
    const reviewsLink = document.getElementById('reviews-link');
    const dashboardLink = document.getElementById('dashboard-link');
    
    if (menuLink) {
        menuLink.addEventListener('click', showMenuManageView);
    }
    if (ordersLink) {
        ordersLink.addEventListener('click', showOrdersView);
    }
    if (reviewsLink) {
        reviewsLink.addEventListener('click', showReviewsView);
    }
    if (dashboardLink) {
        dashboardLink.addEventListener('click', showDashboardView);
    }

    // 5. ผูก Listener สำหรับ Modal การจัดการเมนู 
    const saveMenuBtn = document.getElementById('saveMenuBtn');
    const menuForm = document.getElementById('menu-form');

    if (saveMenuBtn) {
        saveMenuBtn.addEventListener('click', handleMenuFormSubmit);
    }
    if (menuForm) {
        menuForm.addEventListener('submit', handleMenuFormSubmit);
    }

    // 6. ผูก Listener ให้ปุ่มล้างข้อมูลออร์เดอร์
    const clearOrdersBtn = document.getElementById('clear-all-orders-btn');
    if (clearOrdersBtn) {
        clearOrdersBtn.addEventListener('click', clearAllOrders);
    }
});