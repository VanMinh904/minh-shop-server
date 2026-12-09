export const products = [
  { id: 1, name: "Nike Air Force 1 07 White", price: 2650000, category: "Sneaker", stock: 18 },
  { id: 2, name: "Nike Dunk Low Retro Panda", price: 2950000, category: "Sneaker", stock: 15 },
  { id: 3, name: "Adidas Ultraboost Light", price: 4200000, category: "Giày chạy bộ", stock: 14 },
  { id: 4, name: "Clarks Tilden Cap Oxford", price: 3150000, category: "Giày tây", stock: 9 },
  { id: 5, name: "MinhShoe Derby Da Bò Nâu", price: 1850000, category: "Giày tây", stock: 16 },
  { id: 6, name: "Vớ Cổ Trung Thể Thao (Combo 3)", price: 195000, category: "Phụ kiện", stock: 40 },
];

let nextId = products.length + 1;
export const generateId = () => nextId++;