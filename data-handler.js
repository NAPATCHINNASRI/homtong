// data-handler.js

const getMenuItems = () => {
    let items = localStorage.getItem('menuItems');
    if (!items) {
        // สร้างข้อมูลเริ่มต้นถ้ายังไม่มี
        const initialData = [
            { id: 1, name: 'สเต็กเนื้อ', price: 250, calories: 500, ingredients: 'เนื้อ, มันฝรั่ง, ผักสลัด', image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=1780&auto=format&fit=crop' },
            { id: 2, name: 'สปาเก็ตตี้คาโบนาร่า', price: 180, calories: 650, ingredients: 'เส้นสปาเก็ตตี้, เบคอน, ครีมซอส', image: 'https://images.unsplash.com/photo-1595152772835-a131b782946c?q=80&w=1780&auto=format&fit=crop' }
        ];
        saveMenuItems(initialData);
        return initialData;
    }
    return JSON.parse(items);
};

const saveMenuItems = (items) => {
    localStorage.setItem('menuItems', JSON.stringify(items));
};