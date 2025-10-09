// frontend.js - โค้ดสำหรับหน้าร้าน 'กล่องปินโต' (Final Working Code)
 
// ----------------------------------------------------------------------
// 0. การจัดการข้อมูลเริ่มต้น
// ----------------------------------------------------------------------

var menuItems = loadMenuData(); 

// ----------------------------------------------------------------------
// 1. ฟังก์ชันแสดงผลเมนู (Render)
// ----------------------------------------------------------------------

function getStarRatingHtml(ratings) {
    if (!ratings || ratings.length === 0) {
        return '<small class="text-muted">ยังไม่มีรีวิว</small>';
    }

    const totalStars = ratings.reduce((sum, r) => sum + r.stars, 0);
    const avgRating = totalStars / ratings.length;
    const fullStars = Math.floor(avgRating);
    const halfStar = avgRating - fullStars >= 0.5 ? 1 : 0;
    const emptyStars = 5 - fullStars - halfStar;

    let starsHtml = '';
    for (let i = 0; i < fullStars; i++) starsHtml += '<i class="fas fa-star text-warning"></i>';
    if (halfStar) starsHtml += '<i class="fas fa-star-half-alt text-warning"></i>';
    for (let i = 0; i < emptyStars; i++) starsHtml += '<i class="far fa-star text-warning"></i>';

    return `${starsHtml} <small class="text-muted">(${ratings.length})</small>`;
}

function renderMenu() {
    var menuList = document.getElementById('menu-list');
    
    const searchInput = document.getElementById('menu-search-input');
    const searchTerm = searchInput ? searchInput.value.toLowerCase().trim() : '';

    const filteredMenuItems = menuItems.filter(item => {
        if (!item || !item.name) return false;
        return item.name.toLowerCase().includes(searchTerm);
    });

    menuList.innerHTML = ''; 
    
    if (!filteredMenuItems || filteredMenuItems.length === 0) {
        if (searchTerm) {
            menuList.innerHTML = `<div class="col-12 text-center text-muted"><h4>ไม่พบเมนู '${searchTerm}'</h4><p>กรุณาลองใช้คำค้นหาอื่น</p></div>`;
        } else {
            menuList.innerHTML = '<div class="col-12 text-center text-muted"><h4>ไม่มีรายการอาหารในเมนู</h4><p>โปรดเพิ่มเมนูผ่านระบบหลังร้าน</p></div>';
        }
        return;
    }

    try { 
        filteredMenuItems.forEach(function(item) {
            if (!item || !item.name || !item.price) return; 

            var priceDisplay = (item.price && !isNaN(item.price)) ? item.price.toFixed(2) : '0.00';
            var imagePath = item.image ? `./images/${item.image}` : './images/default.jpg';
            var itemName = item.name || 'ไม่มีชื่อเมนู';

            const ratingHtml = getStarRatingHtml(item.ratings);

             var cardHtml = `
            <div class="col">
                <div class="card card-custom h-100">
                    <img src="${imagePath}" class="card-img-top menu-img" alt="${itemName}">
                    <div class="card-body d-flex flex-column">
                        <div class="text-center mb-2">${ratingHtml}</div>
                        <h5 class="card-title text-center text-success mb-3">${itemName}</h5>

                        <div class="price-and-order-section mt-auto">
                            <p class="price-display">${priceDisplay} ฿</p> 
                            
                            <button class="btn btn-success order-btn" 
                                    data-menu-id="${item.id}"
                                    title="สั่ง ${itemName}"> 
                                <i class="fas fa-plus-circle me-1"></i> สั่งเลย
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        menuList.insertAdjacentHTML('beforeend', cardHtml);
    });

        document.querySelectorAll('.order-btn').forEach(function(button) {
            button.removeEventListener('click', handleOrderClick);
            button.addEventListener('click', handleOrderClick);
        });

    } catch (e) {
        console.error("CRITICAL RENDER ERROR: ไม่สามารถวาด Card เมนูได้:", e);
        menuList.innerHTML = '<div class="col-12 text-center text-danger"><h4>เกิดข้อผิดพลาดในการแสดงเมนู</h4></div>';
    }
}

// ----------------------------------------------------------------------
// 2. ฟังก์ชันจัดการการสั่งและ Modal
// ----------------------------------------------------------------------

function handleOrderClick(event) {
    const menuId = event.currentTarget.getAttribute('data-menu-id');
    const selectedItem = menuItems.find(item => item.id === menuId);
    if (!selectedItem) return;

    const dishNameElement = document.getElementById('dishName');
    if (dishNameElement) {
        dishNameElement.textContent = selectedItem.name;
    } else {
        console.error("ERROR: Cannot find 'dishName' element.");
        return;
    }
    
    const formContainer = document.getElementById('customOrderForm');
    formContainer.innerHTML = '';
    
    const basePrice = selectedItem.price;

    selectedItem.options.forEach(optionGroup => {
        let groupHtml = `<div class="mb-3 p-3 option-group-frontend" data-group-name="${optionGroup.group_name}" style="border: 1px dashed var(--color-light-green); border-radius: 5px;">
                            <h6 class="text-success">${optionGroup.group_name}</h6>`;

        if (optionGroup.type === 'textarea') {
            groupHtml += `<textarea class="form-control" name="${optionGroup.group_name}" rows="2" placeholder="ช่องเขียนเพิ่มเติม..."></textarea>`;
        } else {
            if (optionGroup.choices && Array.isArray(optionGroup.choices)) {
                optionGroup.choices.forEach((choice, index) => {
                    const inputType = optionGroup.type; 
                    const priceText = choice.price_change > 0 ? ` (+${choice.price_change.toFixed(2)} ฿)` : '';
                    
                    groupHtml += `
                        <div class="form-check">
                            <input class="form-check-input option-input" type="${inputType}" 
                                   name="${optionGroup.group_name}" 
                                   id="${menuId}-${optionGroup.group_name}-${index}" 
                                   value="${choice.name}"
                                   data-price-change="${choice.price_change}"
                                   ${inputType === 'radio' && index === 0 ? 'checked' : ''}>
                            <label class="form-check-label" for="${menuId}-${optionGroup.group_name}-${index}">
                                ${choice.name}${priceText}
                            </label>
                        </div>
                    `;
                });
            }
        }
        groupHtml += '</div>';
        formContainer.insertAdjacentHTML('beforeend', groupHtml);
    });
    
    formContainer.querySelectorAll('.option-input').forEach(input => {
        input.addEventListener('change', () => calculateModalPrice(basePrice));
    });
    
    calculateModalPrice(basePrice);

    // แสดงรีวิว
    renderReviews(menuId);
    setupReviewSubmission(menuId);

    const addToCartBtn = document.getElementById('addToCartBtn');
    if (addToCartBtn) {
        addToCartBtn.removeEventListener('click', addToCartHandler);
        addToCartBtn.setAttribute('data-menu-id', menuId); 
        addToCartBtn.addEventListener('click', addToCartHandler);
    }

    // แก้ไข: จัดการ Modal ให้ถูกต้อง ไม่สร้างซ้ำซ้อน
    const modalElement = document.getElementById('orderModal');
    const orderModal = bootstrap.Modal.getOrCreateInstance(modalElement);
    orderModal.show();
}

function calculateModalPrice(basePrice) {
    var totalPrice = basePrice;
    const form = document.getElementById('customOrderForm');
    
    form.querySelectorAll('.option-input:checked').forEach(input => {
        totalPrice += parseFloat(input.getAttribute('data-price-change')) || 0;
    });
    
    document.getElementById('currentPrice').textContent = totalPrice.toFixed(2);
    return totalPrice;
}

function renderReviews(menuId) {
    const item = menuItems.find(i => i.id === menuId);
    const reviewList = document.getElementById('review-list');
    const reviewCount = document.getElementById('review-count');
    reviewList.innerHTML = '';

    if (!item || !item.ratings || item.ratings.length === 0) {
        reviewList.innerHTML = '<p class="text-muted">ยังไม่มีรีวิวสำหรับเมนูนี้</p>';
        reviewCount.textContent = '0';
        return;
    }

    reviewCount.textContent = item.ratings.length;

    item.ratings.slice().reverse().forEach(review => {
        let starsHtml = '';
        for (let i = 0; i < 5; i++) {
            starsHtml += `<i class="${i < review.stars ? 'fas' : 'far'} fa-star text-warning"></i>`;
        }
        const reviewHtml = `
            <div class="border-bottom pb-2 mb-2">
                <strong>${review.user || 'ผู้ไม่ประสงค์ออกนาม'}</strong>
                <div class="mb-1">${starsHtml}</div>
                <p class="mb-0 text-muted" style="font-size: 0.9em;">${review.comment}</p>
            </div>
        `;
        reviewList.insertAdjacentHTML('beforeend', reviewHtml);
    });
}

function setupReviewSubmission(menuId) {
    const starsContainer = document.getElementById('review-stars');
    const stars = starsContainer.querySelectorAll('i');
    let currentRating = 0;

    stars.forEach(star => {
        star.onmouseover = () => {
            stars.forEach(s => {
                s.className = parseInt(s.dataset.value) <= parseInt(star.dataset.value) ? 'fas fa-star' : 'far fa-star';
            });
        };
        star.onmouseout = () => {
            stars.forEach(s => {
                s.className = parseInt(s.dataset.value) <= currentRating ? 'fas fa-star' : 'far fa-star';
            });
        };
        star.onclick = () => {
            currentRating = parseInt(star.dataset.value);
        };
    });

    const submitBtn = document.getElementById('submit-review-btn');
    const newOnClick = () => {
        const user = document.getElementById('review-user').value.trim();
        const comment = document.getElementById('review-comment').value.trim();

        if (currentRating === 0) {
            alert('กรุณาให้คะแนนดาวก่อนครับ');
            return;
        }
        if (!comment) {
            alert('กรุณาใส่ความคิดเห็น');
            return;
        }

        const itemIndex = menuItems.findIndex(i => i.id === menuId);
        if (itemIndex > -1) {
            if (!menuItems[itemIndex].ratings) {
                menuItems[itemIndex].ratings = [];
            }
            menuItems[itemIndex].ratings.push({ user: user || 'ผู้ไม่ประสงค์ออกนาม', stars: currentRating, comment: comment });
            localStorage.setItem('klongpinto_menu', JSON.stringify(menuItems));
            
            renderReviews(menuId); // อัปเดตรายการรีวิว
            renderMenu(); // อัปเดตดาวบนการ์ดเมนู
            document.getElementById('review-comment').value = '';
            document.getElementById('review-user').value = '';
        }
    };
    submitBtn.replaceWith(submitBtn.cloneNode(true)); // ลบ listener เก่า
    document.getElementById('submit-review-btn').addEventListener('click', newOnClick);
}

// ----------------------------------------------------------------------
// 3. ฟังก์ชันตะกร้าสินค้า (Cart Logic และ Checkout)
// ----------------------------------------------------------------------

function addToCartHandler() {
    const menuId = document.getElementById('addToCartBtn').getAttribute('data-menu-id');
    const selectedItem = menuItems.find(item => item.id === menuId);
    if (!selectedItem) return;

    const unitPrice = calculateModalPrice(selectedItem.price);
    const form = document.getElementById('customOrderForm');
    const options = {};
    
    form.querySelectorAll('.option-input:checked, textarea').forEach(element => {
        if (element.tagName === 'TEXTAREA') {
            if (element.value.trim()) {
                options['หมายเหตุ'] = element.value.trim();
            }
        } else {
            const groupName = element.name;
            if (options[groupName]) {
                 options[groupName] += `, ${element.value}`; 
            } else {
                 options[groupName] = element.value; 
            }
        }
    });

    // --- LOGIC CHANGE: Group identical items ---
    // สร้าง "ลายเซ็น" ที่ไม่ซ้ำกันสำหรับรายการนี้จาก menuId และ options
    const optionsSignature = JSON.stringify(Object.keys(options).sort().reduce(
      (obj, key) => { 
        obj[key] = options[key]; 
        return obj;
      }, 
      {}
    ));
    const signature = `${menuId}_${optionsSignature}`;

    const existingCartItem = cart.find(item => item.signature === signature);

    if (existingCartItem) {
        existingCartItem.quantity++;
    } else {
        const cartItem = {
            signature: signature,
            menuId: menuId,
            name: selectedItem.name,
            unitPrice: unitPrice,
            options: options,
            quantity: 1
        };
        cart.push(cartItem);
    }
    localStorage.setItem('klongpinto_cart', JSON.stringify(cart));
    updateCartDisplay();
    
    const modalElement = document.getElementById('orderModal');
    const modal = bootstrap.Modal.getOrCreateInstance(modalElement);
    if (modal) modal.hide();
}

function updateCartDisplay() {
    const cartCount = document.getElementById('cart-count');
    const cartList = document.getElementById('cart-items-list');
    const cartTotalPrice = document.getElementById('cart-total-price');
    
    // FIX: แก้ไขการอ้างอิงปุ่มให้แม่นยำขึ้น
    const checkoutBtn = document.querySelector('#cartCanvas .btn-success.w-100'); 
    const customerInfoCard = document.getElementById('customer-info-form'); 
    
    if (!cartCount || !cartList || !cartTotalPrice || !checkoutBtn) {
        return;
    }
    
    // ตรวจสอบสถานะตะกร้าเพื่อซ่อน/แสดงปุ่มและฟอร์ม
    if (cart.length === 0) {
        checkoutBtn.disabled = true;
        if (customerInfoCard) customerInfoCard.classList.add('d-none');
    } else {
        checkoutBtn.disabled = false;
        if (customerInfoCard) customerInfoCard.classList.remove('d-none');
    }

    cartCount.textContent = cart.length;
    cartList.innerHTML = '';
    var total = 0; 

    if (cart.length === 0) {
        cartList.innerHTML = '<p class="text-center text-muted mt-3">ตะกร้าสินค้าว่างเปล่า</p>';
    }

    cart.forEach(item => {
        total += item.unitPrice * item.quantity;
        var optionDetails = Object.entries(item.options).map(([key, value]) => `<li><small class="text-muted">${key}: ${value}</small></li>`).join('');

        const itemHtml = `
            <div class="d-flex justify-content-between align-items-start py-2 border-bottom">
                <div>
                    <strong class="text-success">${item.name}</strong>
                    <ul class="list-unstyled mb-1 ms-2" style="font-size: 0.85rem;">${optionDetails}</ul>
                    <div class="d-flex align-items-center">
                        <button class="btn btn-sm btn-outline-secondary" onclick="changeCartItemQuantity('${item.signature}', -1)">-</button>
                        <span class="mx-2 fw-bold">${item.quantity}</span>
                        <button class="btn btn-sm btn-outline-secondary" onclick="changeCartItemQuantity('${item.signature}', 1)">+</button>
                    </div>
                </div>
                <div class="text-end">
                    <span class="d-block fw-bold">${(item.unitPrice * item.quantity).toFixed(2)} ฿</span>
                    <button class="btn btn-sm btn-link text-danger mt-1" onclick="removeItemFromCart('${item.signature}')" title="ลบรายการนี้">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `;
        cartList.insertAdjacentHTML('beforeend', itemHtml);
    });
    
    cartTotalPrice.textContent = total.toFixed(2);
}

window.changeCartItemQuantity = function(signature, change) {
    const itemIndex = cart.findIndex(item => item.signature === signature);
    if (itemIndex > -1) {
        cart[itemIndex].quantity += change;
        if (cart[itemIndex].quantity <= 0) {
            cart.splice(itemIndex, 1); // ถ้ารายการเป็น 0 หรือน้อยกว่า ให้ลบออก
        }
        localStorage.setItem('klongpinto_cart', JSON.stringify(cart));
        updateCartDisplay();
    }
}

window.removeItemFromCart = function(signature) {
    cart = cart.filter(item => item.signature !== signature);
    localStorage.setItem('klongpinto_cart', JSON.stringify(cart));
    updateCartDisplay();
}

function openPaymentModal() {
    const customerName = document.getElementById('customerName')?.value; 
    const customerPhone = document.getElementById('customerPhone')?.value;
    const customerAddress = document.getElementById('customerAddress')?.value;
    const alertDiv = document.getElementById('customer-info-alert');
    const customerInfoCard = document.getElementById('customer-info-form');

    // 1. ตรวจสอบความสมบูรณ์ของตะกร้าและข้อมูลลูกค้า
    if (cart.length === 0) {
        alert("ตะกร้าสินค้าว่างเปล่า! กรุณาสั่งอาหารก่อนค่ะ");
        return;
    }
    
    if (!customerName || customerName.trim() === '' ||
        !customerPhone || customerPhone.trim() === '' || 
        !customerAddress || customerAddress.trim() === '') {
        
        if (alertDiv) { alertDiv.classList.remove('d-none'); }
        if (customerInfoCard) { customerInfoCard.style.border = '2px solid red'; } 
        return;
    } else {
        if (alertDiv) { alertDiv.classList.add('d-none'); }
        if (customerInfoCard) { customerInfoCard.style.border = ''; }
    }
    
    const total = cart.reduce((sum, item) => sum + item.finalPrice, 0);

    // 2. บันทึกข้อมูลลูกค้าลงใน Object Cart ชั่วคราว
    cart.customer = {
        name: customerName.trim(),
        phone: customerPhone.trim(),
        address: customerAddress.trim()
    };

    // 3. ปิด Offcanvas และเปิด Payment Modal
    const offcanvasElement = document.getElementById('cartCanvas');
    const offcanvas = bootstrap.Offcanvas.getOrCreateInstance(offcanvasElement);
    if (offcanvas) {
        offcanvas.hide();
    }

    document.getElementById('payment-total').textContent = total.toFixed(2);
    const paymentModalElement = document.getElementById('paymentModal');
    const paymentModal = bootstrap.Modal.getOrCreateInstance(paymentModalElement);
    paymentModal.show(); 
}

function confirmPayment() {
    const paymentMethod = document.querySelector('input[name="paymentOption"]:checked').value;
    const orderTime = new Date();
    const orderId = 'P' + Math.floor(10000 + Math.random() * 90000);
    const total = cart.reduce((sum, item) => sum + (item.unitPrice * item.quantity), 0); 

    const customerInfo = cart.customer || { name: 'ไม่ระบุ', address: 'ไม่ระบุ', phone: 'ไม่ระบุ' }; 

    // 1. สร้าง Object ออร์เดอร์ที่สมบูรณ์และถูกต้อง
    const newOrder = {
        id: orderTime.getTime(), 
        orderId: orderId,
        timestamp: orderTime.toISOString(),
        total: total,
        paymentMethod: paymentMethod,
        items: [...cart], // ใช้ตะกร้าทั้งหมด
        customer: customerInfo, 
        status: 'Pending' 
    };

    // --- LOGIC CHANGE: แยกขั้นตอนการทำงาน ---
    if (paymentMethod === 'Transfer') {
        // ถ้าโอนเงิน: ให้แสดงหน้าอัปโหลดสลิปก่อน โดยยังไม่สร้างออร์เดอร์
        const paymentModalElement = document.getElementById('paymentModal');
        const paymentModal = bootstrap.Modal.getInstance(paymentModalElement);
        if (paymentModal) {
            paymentModal.hide();
        }

        // เมื่อ paymentModal ปิดแล้ว ให้แสดง successModal ที่มีส่วนอัปโหลด
        paymentModalElement.addEventListener('hidden.bs.modal', () => {
            // ส่งข้อมูลออร์เดอร์ชั่วคราวไปให้ฟังก์ชัน showSuccess
            showSuccess(total, paymentMethod, newOrder); 
        }, { once: true });

    } else {
        // ถ้าจ่ายเงินสด: สร้างออร์เดอร์และบันทึกทันที (ขั้นตอนเดิม)
        const paymentModalElement = document.getElementById('paymentModal');
        const paymentModal = bootstrap.Modal.getInstance(paymentModalElement);
        if (paymentModal) {
            // รอให้ modal ปิดก่อน แล้วค่อยแสดงใบเสร็จ
            paymentModalElement.addEventListener('hidden.bs.modal', () => saveOrderAndShowReceipt(newOrder), { once: true });
            paymentModal.hide();
        }
    }
}

function saveOrderAndShowReceipt(newOrder, finalTotal, finalPaymentMethod) {
    const total = finalTotal || newOrder.total;
    const paymentMethod = finalPaymentMethod || newOrder.paymentMethod;
    const customerInfo = newOrder.customer;
    const orderTime = new Date(newOrder.timestamp);

    // 2. บันทึกออร์เดอร์ลงใน Local Storage
    const currentOrders = JSON.parse(localStorage.getItem('klongpinto_orders') || '[]');
    currentOrders.unshift(newOrder); 
    localStorage.setItem('klongpinto_orders', JSON.stringify(currentOrders));

    // 4. สร้างรายละเอียดใบเสร็จ HTML
    let receiptItemsHtml = newOrder.items.map(item => { 
        let optionsDetail = Object.entries(item.options)
            .filter(([, value]) => value.trim() !== '')
            .map(([, value]) => `<span class="badge text-bg-light me-1">${value}</span>`)
            .join('');

        return `
            <tr>
                <td><strong class="d-block">${item.name} (x${item.quantity})</strong></td>
                <td class="text-end">${(item.unitPrice * item.quantity).toFixed(2)}</td>
            </tr>
            <tr style="font-size: 0.85em;">
                <td colspan="2" class="text-muted ps-3 py-1">${optionsDetail}</td>
            </tr>
        `;
    }).join('');
    
    const paymentText = paymentMethod === 'Cash' ? 'เงินสด (ปลายทาง)' : (paymentMethod === 'Transfer' ? 'โอนเงิน (แจ้งโอนแล้ว)' : 'ไม่ระบุ');

    const receiptHtml = `
        <p class="mb-1"><strong>ชื่อลูกค้า:</strong> <span class="fw-bold">${customerInfo.name}</span></p>
        <p class="mb-1"><strong>เบอร์โทร:</strong> <span class="fw-bold">${customerInfo.phone}</span></p>
        <p class="mb-1"><strong>ที่อยู่จัดส่ง:</strong> ${customerInfo.address}</p>
        <p class="mb-1"><strong>เลขที่สั่งซื้อ:</strong> <span class="text-primary fw-bold">#${newOrder.orderId}</span></p>
        <p class="mb-3"><strong>เวลาสั่งซื้อ:</strong> ${orderTime.toLocaleTimeString()} (${orderTime.toLocaleDateString()})</p>
        
        <table class="table table-sm" style="font-size: 0.95em;">
            <thead>
                <tr class="table-success">
                    <th>รายการอาหาร</th>
                    <th class="text-end">ราคา (บาท)</th>
                </tr>
            </thead>
            <tbody>
                ${receiptItemsHtml}
            </tbody>
            <tfoot>
                <tr>
                    <td><strong class="fs-5 text-success">ยอดรวมสุทธิ</strong></td>
                    <td class="text-end"><strong class="fs-5 text-success">${total.toFixed(2)} ฿</strong></td>
                </tr>
            </tfoot>
        </table>
        <p class="mt-3 mb-0"><strong>วิธีชำระ:</strong> <span class="badge text-bg-success fs-6">${paymentText}</span></p>
    `;

    document.getElementById('receipt-details').innerHTML = receiptHtml; 

    // ล้างตะกร้าสินค้า
    cart = [];
    cart.customer = null;
    localStorage.setItem('klongpinto_cart', JSON.stringify(cart));
    updateCartDisplay();
    
    // แสดงหน้าต่างยืนยัน (สำหรับเงินสด) หรือซ่อนส่วนอัปโหลด (สำหรับโอนเงิน)
    const successModalElement = document.getElementById('successModal');
    const successModal = bootstrap.Modal.getOrCreateInstance(successModalElement);
    const slipContainer = document.getElementById('slip-upload-container');
    
    if (slipContainer) slipContainer.classList.add('d-none');
    if (successModal) successModal.show();
}

function showSuccess(finalTotal, finalPaymentMethod, tempOrder) {
    const successModalElement = document.getElementById('successModal');
    const successModal = bootstrap.Modal.getOrCreateInstance(successModalElement);

    const slipContainer = document.getElementById('slip-upload-container');
    const slipOrderId = document.getElementById('slip-order-id');
    const slipTotalAmount = document.getElementById('slip-total-amount');
    const uploadBtn = document.getElementById('upload-slip-btn');

    if (finalPaymentMethod === 'Transfer') {
        if(slipContainer) slipContainer.classList.remove('d-none');
        if(slipOrderId) slipOrderId.textContent = `#${tempOrder.orderId}`;
        if(slipTotalAmount) slipTotalAmount.textContent = finalTotal.toFixed(2);

        // ส่ง object order ชั่วคราวไปกับปุ่ม
        if(uploadBtn) {
            uploadBtn.tempOrder = tempOrder;
            uploadBtn.disabled = false;
            uploadBtn.innerHTML = '<i class="fas fa-upload me-2"></i> ยืนยันการแจ้งโอน';
        }
        document.getElementById('slip-file-input').disabled = false;
        document.getElementById('slip-file-input').value = ''; // เคลียร์ค่าไฟล์เก่า
        document.getElementById('slip-upload-success').classList.add('d-none');
        document.getElementById('receipt-details').innerHTML = ''; // ซ่อนใบเสร็จชั่วคราว
    }
    if(successModal) successModal.show();
}

function handleCheckout() {
    openPaymentModal();
}

function handleSlipUpload() {
    const fileInput = document.getElementById('slip-file-input');
    const file = fileInput.files[0];
    const orderToSave = this.tempOrder; // รับออร์เดอร์ชั่วคราวจากปุ่ม

    if (!file) {
        alert('กรุณาเลือกไฟล์สลิปก่อนครับ');
        return;
    }
    if (!orderToSave) {
        alert('เกิดข้อผิดพลาด: ไม่พบรหัสออร์เดอร์');
        return;
    }

    this.disabled = true; // ป้องกันการกดซ้ำ
    this.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i> กำลังอัปโหลด...';

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = function () {
        const base64Slip = reader.result;
        orderToSave.paymentSlip = base64Slip;
        orderToSave.paymentInfo = "แจ้งโอนแล้ว";

        // ณ จุดนี้ ทำการบันทึกออร์เดอร์และแสดงใบเสร็จ
        saveOrderAndShowReceipt(orderToSave);

        document.getElementById('slip-upload-success').classList.remove('d-none');
        document.getElementById('upload-slip-btn').innerHTML = '<i class="fas fa-check me-2"></i> อัปโหลดสำเร็จ';
        fileInput.disabled = true;
    };
    reader.onerror = function (error) {
        console.error('Error reading file:', error);
        alert('เกิดข้อผิดพลาดในการอ่านไฟล์');
    };
}

// ----------------------------------------------------------------------
// 4. การเริ่มต้น (Initialization)
// ----------------------------------------------------------------------

document.addEventListener('DOMContentLoaded', function() {
    menuItems = loadMenuData(); 
    renderMenu(); // วาดเมนู
    updateCartDisplay();
    
    // FIX: ผูก Listener แค่ครั้งเดียวตอนเริ่มต้น
    const confirmPaymentBtn = document.getElementById('confirmPaymentBtn');
    if (confirmPaymentBtn) {
        confirmPaymentBtn.addEventListener('click', confirmPayment);
    }
    
    const checkoutBtn = document.querySelector('#cartCanvas .btn-success.w-100');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', handleCheckout);
    }

    const uploadSlipBtn = document.getElementById('upload-slip-btn');
    if (uploadSlipBtn) {
        uploadSlipBtn.addEventListener('click', handleSlipUpload);
    }

    const searchInput = document.getElementById('menu-search-input');
    if (searchInput) {
        searchInput.addEventListener('input', renderMenu);
    }
});