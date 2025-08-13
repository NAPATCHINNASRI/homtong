// scripts.js

// โค้ดสำหรับจัดการ Local Storage และข้อมูล
const getMenuItems = () => {
    let items = localStorage.getItem('menuItems');
    return items ? JSON.parse(items) : [];
};

const saveMenuItem = (item) => {
    let items = getMenuItems();
    items.push(item);
    localStorage.setItem('menuItems', JSON.stringify(items));
};

const saveOrder = (orderData) => {
    let orders = localStorage.getItem('orders');
    orders = orders ? JSON.parse(orders) : [];
    orders.push(orderData);
    localStorage.setItem('orders', JSON.stringify(orders));
};

const getOrders = () => {
    let orders = localStorage.getItem('orders');
    return orders ? JSON.parse(orders) : [];
};

// ข้อมูลเมนูเริ่มต้นสำหรับกรณีที่ยังไม่มีข้อมูลใน Local Storage
const initializeMenuItems = () => {
    const initialMenuItems = [
        {
            id: 1,
            name: "ข้าวผัดกะเพราไก่",
            price: 50,
            calories: 715,
            ingredients: "ข้าวสวย, เนื้อไก่, ใบกะเพรา, พริก, กระเทียม, เครื่องปรุง",
            image: "https://www.maggi.co.th/sites/default/files/styles/image_tablet_portrait_708_600/public/srh_recipes/6a587d28d85fae6340c06f5f8f60e5a0.jpg?h=4f5b30f1&itok=KzpqzSyb"
        },
        {
            id: 2,
            name: "ผัดซีอิ๊วหมู",
            price: 50,
            calories: 429,
            ingredients: "เส้นใหญ่, หมู, คะน้า, ไข่, ซีอิ๊ว",
            image: "https://www.maggi.co.th/sites/default/files/styles/image_tablet_portrait_708_600/public/srh_recipes/92f9643c1f5541ffeebb0643e83179d1.jpg?h=95b96f40&itok=E3_6-buc"
        },
        {
            id: 3,
            name: "ต้มยำกุ้งน้ำข้น",
            price: 150,
            calories: 350,
            ingredients: "กุ้ง, เห็ด, ตะไคร้, ข่า, ใบมะกรูด, น้ำพริกเผา, นม",
            image: "https://assets.unileversolutions.com/recipes-v3/117756-default.jpg?im=AspectCrop=(767,489);Resize=(767,489)"
        },
        {
            id: 4,
            name: "ข้าวผัดสับปะรด",
            price: 100,
            calories: 650,
            ingredients: "ข้าว, สับปะรด, กุนเชียง, ลูกเกด, เม็ดมะม่วงหิมพานต์, ไก่หั่นเต๋า",
            image: "https://www.thammculture.com/wp-content/uploads/2021/05/Untitled-32.jpg"
        },
        {
            id: 5,
            name: "ก๋วยเตี๋ยวเรือหมูน้ำตก",
            price: 50,
            calories: 350,
            ingredients: "เส้นก๋วยเตี๋ยว, เนื้อหมู, ลูกชิ้น, ตับ, เลือด, ผักบุ้ง, น้ำซุป",
            image: "https://img.wongnai.com/p/1920x0/2020/01/20/0e4c6a1ca489437985a9636f29bec582.jpg"
        },
        {
            id: 6,
            name: "ส้มตำไทย",
            price: 50,
            calories: 69,
            ingredients: "มะละกอ, ถั่วฝักยาว, มะเขือเทศ, ถั่วลิสง, พริก, กระเทียม, น้ำปลา, มะนาว",
            image: "https://recipe.sgethai.com/wp-content/uploads/2025/04/07042025-som-tum-thai-8.webp"
        },
        {
            id: 7,
            name: "แกงเขียวหวานไก่",
            price: 100,
            calories: 459,
            ingredients: "ไก่, มะเขือ, ใบโหระพา, พริกชี้ฟ้า, พริกแกงเขียวหวาน, กะทิ",
            image: "https://recipe.sgethai.com/wp-content/uploads/2025/02/030225-chicken-green-curry-cover.webp"
        },
        {
            id: 8,
            name: "ผัดไทกุ้งสด",
            price: 90,
            calories: 600,
            ingredients: "เส้นจันท์, กุ้ง, เต้าหู้, กุยช่าย, ถั่วงอก, ไข่, ซอสผัดไท",
            image: "https://img.kapook.com/u/2015/surauch/cook2/PT1.jpg"
        },
        {
            id: 9,
            name: "ข้าวขาหมู",
            price: 60,
            calories: 210,
            ingredients: "ขาหมูพะโล้, ข้าว, ไข่ต้ม, คะน้าลวก, น้ำจิ้ม",
            image: "https://img.wongnai.com/p/1920x0/2017/06/26/16b349df2d5b471bbca679e6117f1544.jpg"
        },
        {
            id: 10,
            name: "ข้าวหน้าเป็ด",
            price: 70,
            calories: 550,
            ingredients: "เนื้อเป็ด, ข้าวสวย, คะน้าลวก, น้ำราด",
            image: "https://www.sgethai.com/wp-content/uploads/2022/10/221025-Content-%E0%B8%A7%E0%B8%B4%E0%B8%98%E0%B8%B5%E0%B8%97%E0%B8%B3-%E0%B8%82%E0%B9%89%E0%B8%B2%E0%B8%A7%E0%B8%AB%E0%B8%99%E0%B9%89%E0%B8%B2%E0%B9%80%E0%B8%9B%E0%B9%87%E0%B8%9402.jpg"
        },
        {
            id: 11,
            name: "ข้าวหมูกรอบ",
            price: 70,
            calories: 600,
            ingredients: "หมูกรอบ, ข้าวสวย, กุนเชียง, ไข่ต้ม, น้ำราด",
            image: "https://img.wongnai.com/p/1920x0/2023/05/17/d3c867e47ae94b129589468047dff17f.jpg"
        },
        {
            id: 12,
            name: "ทอดมันปลากราย",
            price: 70,
            calories: 397,
            ingredients: "เนื้อปลากราย, พริกแกง, ถั่วฝักยาว, ใบมะกรูด, น้ำจิ้ม",
            image: "https://img.wongnai.com/p/1920x0/2019/03/24/03eca72140ef425f95655aed1af68c86.jpg"
        },
        {
            id: 13,
            name: "ลาบหมู",
            price: 70,
            calories: 394,
            ingredients: "หมูสับ, ข้าวคั่ว, พริกป่น, น้ำปลา, น้ำมะนาว, หอมแดง, ผักชี",
            image: "https://assets.unileversolutions.com/recipes-v2/117606.jpg"
        },
        {
            id: 14,
            name: "พะแนงเนื้อ",
            price: 120,
            calories: 665,
            ingredients: "เนื้อวัว, พริกแกงพะแนง, กะทิ, ใบมะกรูด",
            image: "https://img.kapook.com/u/pirawan/Cooking1/panang.jpg"
        },
        {
            id: 15,
            name: "ขนมจีนน้ำยาป่า",
            price: 50,
            calories: 535,
            ingredients: "ขนมจีน, น้ำยาป่า (ปลา, พริกแกง, กระชาย), ผักสด",
            image: "https://recipe.sgethai.com/wp-content/uploads/2025/02/280525-rice-noodles-with-curry-sauce-4.webp"
        },
        {
            id: 16,
            name: "น้ำเปล่า",
            price: 15,
            calories: 0,
            ingredients: "น้ำบริสุทธิ์",
            image: "https://img.th.my-best.com/product_images/d68638208391099f2dc353bffc6ab717.jpeg?ixlib=rails-4.3.1&q=70&lossless=0&w=800&h=800&fit=clip&s=7845671ef59dc1c5f371e538e82e78c3"
        }
    ];

    const menuItems = localStorage.getItem('menuItems');
    if (!menuItems) {
        localStorage.setItem('menuItems', JSON.stringify(initialMenuItems));
    }
};

// สร้าง Array สำหรับเก็บรายการในตะกร้าสินค้า
let cartItems = [];

// ฟังก์ชันสำหรับแสดงผลเมนูอาหารทั้งหมด
const renderMenu = () => {
    const menuList = document.getElementById('menu-list');
    if (!menuList) return;
    menuList.innerHTML = '';
    const items = getMenuItems();

    items.forEach(item => {
        const card = document.createElement('div');
        card.className = 'menu-item-card';
        card.innerHTML = `
            <img src="${item.image}" alt="${item.name}">
            <div class="card-body">
                <h3>${item.name}</h3>
                <p>${item.price} บาท</p>
            </div>
        `;
        card.addEventListener('click', () => showItemDetails(item));
        menuList.appendChild(card);
    });
};

// ฟังก์ชันสำหรับแสดงรายละเอียดเมนูใน Modal
const showItemDetails = (item) => {
    const modal = document.getElementById('item-modal');
    const modalDetails = document.getElementById('modal-details');
    if (!modal || !modalDetails) return;

    modalDetails.innerHTML = `
        <img src="${item.image}" alt="${item.name}" class="modal-image">
        <h3>${item.name}</h3>
        <p class="modal-price">ราคา: <span>${item.price} บาท</span></p>
        <p><strong>แคลอรี่:</strong> ${item.calories || 'ไม่ระบุ'} kcal</p>
        <p><strong>ส่วนประกอบ:</strong> ${item.ingredients || 'ไม่ระบุ'}</p>
        <button class="btn btn-primary add-to-cart-btn" data-item-id="${item.id}">เพิ่มลงตะกร้า</button>
    `;
    modal.style.display = 'block';
};

// ฟังก์ชันสำหรับเพิ่มเมนูลงในตะกร้า
const addToCart = (item) => {
    const existingItem = cartItems.find(cartItem => cartItem.id === item.id);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cartItems.push({ ...item, quantity: 1 });
    }
    renderCart();
};

// ฟังก์ชันสำหรับแสดง Modal ตะกร้าสินค้า
const renderCart = () => {
    const cartItemsContainer = document.getElementById('cart-items');
    const cartTotalPrice = document.getElementById('cart-total-price');
    if (!cartItemsContainer || !cartTotalPrice) return;

    cartItemsContainer.innerHTML = '';
    let total = 0;

    cartItems.forEach(item => {
        const cartItemDiv = document.createElement('div');
        cartItemDiv.className = 'cart-item';
        cartItemDiv.innerHTML = `
            <span>${item.name} x ${item.quantity}</span>
            <span>${item.price * item.quantity} บาท</span>
        `;
        cartItemsContainer.appendChild(cartItemDiv);
        total += item.price * item.quantity;
    });

    cartTotalPrice.textContent = total;
};

// ฟังก์ชันสำหรับเปิด Modal ตะกร้าสินค้า
const openCartModal = () => {
    renderCart();
    const cartModal = document.getElementById('cart-modal');
    if (cartModal) {
        cartModal.style.display = 'block';
    }
};

// ฟังก์ชันสำหรับสร้างคำสั่งซื้อเมื่อลูกค้ากดปุ่มยืนยัน
const confirmOrder = () => {
    if (cartItems.length === 0) {
        alert('กรุณาเลือกเมนูอย่างน้อย 1 รายการ');
        return;
    }

    const orderId = new Date().getTime();
    const orderData = {
        id: orderId,
        items: cartItems,
        total: cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0),
        status: 'รอดำเนินการ',
        timestamp: new Date().toLocaleString()
    };

    saveOrder(orderData);
    alert('ยืนยันคำสั่งซื้อเรียบร้อยแล้ว! 🚀');

    cartItems = [];
    renderCart();

    const cartModal = document.getElementById('cart-modal');
    if (cartModal) {
        cartModal.style.display = 'none';
    }
};

// เมื่อหน้าเว็บโหลดเสร็จ
document.addEventListener('DOMContentLoaded', () => {
    initializeMenuItems();
    renderMenu();

    // Event Listener สำหรับปุ่ม "เพิ่มลงตะกร้า"
    document.addEventListener('click', (event) => {
        if (event.target.classList.contains('add-to-cart-btn')) {
            const modal = document.getElementById('item-modal');
            const itemId = parseInt(event.target.dataset.itemId);
            const item = getMenuItems().find(menuItem => menuItem.id === itemId);
            if (item) {
                addToCart(item);
                alert(`เพิ่ม ${item.name} ลงในตะกร้าแล้ว! 🛒`);
                if (modal) modal.style.display = 'none';
            }
        }
    });

    // Event Listener สำหรับปุ่ม "ตะกร้าสินค้า" ในส่วนหัว
    const cartBtn = document.getElementById('cart-btn');
    if (cartBtn) {
        cartBtn.addEventListener('click', (event) => {
            event.preventDefault();
            openCartModal();
        });
    }

    // Event Listener สำหรับปุ่มปิด Modal
    const closeBtns = document.querySelectorAll('.close-btn');
    closeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const modal = btn.closest('.modal');
            if (modal) {
                modal.style.display = 'none';
            }
        });
    });

    // ปิด Modal เมื่อคลิกนอก Modal
    window.onclick = (event) => {
        const itemModal = document.getElementById('item-modal');
        const cartModal = document.getElementById('cart-modal');
        if (event.target === itemModal) {
            itemModal.style.display = 'none';
        }
        if (event.target === cartModal) {
            cartModal.style.display = 'none';
        }
    };
    
    // Event Listener สำหรับปุ่ม "ยืนยันการสั่งซื้อ" ใน Modal ตะกร้าสินค้า
    const confirmOrderBtn = document.getElementById('confirm-order-btn');
    if (confirmOrderBtn) {
        confirmOrderBtn.addEventListener('click', confirmOrder);
    }
});