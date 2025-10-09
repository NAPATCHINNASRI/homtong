// data.js - (ฉบับแก้ไขการสร้าง Key แบบบังคับรัน IIFE)

(function() { // ฟังก์ชันที่ทำงานเองทันทีเมื่อไฟล์โหลด

    // ข้อมูลเมนูเริ่มต้น (ย้ายเข้ามาอยู่ใน IIFE)
    const initialMenuItems = [
        {
            id: 'M001',
            name: 'กะเพราหมูกรอบ',
            price: 70.00,
            enabled: true,
            image: 'images/friedrice.jpg', 
            category: 'ข้าวราด',
            options: [ { group_name: "ระดับความเผ็ด", type: "radio", choices: [ { name: "เผ็ดน้อย", price_change: 0 } ] } ],
            ratings: [
                { user: "ลูกค้า A", stars: 5, comment: "หมูกรอบมากครับ อร่อยสุดๆ" },
                { user: "ลูกค้า B", stars: 4, comment: "รสชาติดี แต่เผ็ดไปหน่อย" }
            ]
        },
        {
            id: 'M002',
            name: 'ข้าวผัดกุ้ง',
            price: 85.00,
            enabled: true,
            image: 'images/friedrice.jpg', 
            category: 'ข้าวผัด',
            options: [ { group_name: "เพิ่มปริมาณ", type: "radio", choices: [ { name: "ธรรมดา", price_change: 0 } ] } ],
            ratings: [
                { user: "ลูกค้า C", stars: 5, comment: "กุ้งสด ตัวใหญ่ ข้าวผัดหอมมาก" }
            ]
        }
    ];

    // ฟังก์ชันโหลดข้อมูลเมนูจาก LocalStorage หรือคืนค่าเริ่มต้น
  window.loadMenuData = function() { // *** ประกาศเป็น Global (window.loadMenuData) เพื่อให้ frontend.js เรียกได้ ***
        const data = localStorage.getItem('klongpinto_menu');
        
        if (data) {
            return JSON.parse(data);
        }
        
        // หากไม่พบ Key ให้สร้างข้อมูลเริ่มต้น
        try {
            localStorage.setItem('klongpinto_menu', JSON.stringify(initialMenuItems));
        } catch (e) {
            console.error("FATAL ERROR: LocalStorage write failed.", e);
        }
        
        return initialMenuItems; 
    }

    // ตัวแปรตะกร้า (ประกาศเป็น Global เพื่อให้ frontend.js ใช้งานได้)
    window.cart = JSON.parse(localStorage.getItem('klongpinto_cart')) || [];
})();