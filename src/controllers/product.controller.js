import { products, generateId } from "../data/products.js";

// GET /api/products?keyword=nike&category=Sneaker
export function getAll(req, res) {
  const { keyword = "", category } = req.query;
  const kw = String(keyword).toLowerCase();

  const result = products.filter(
    (p) =>
      p.name.toLowerCase().includes(kw) &&
      (!category || p.category === category)
  );

  res.json(result);
}

// GET /api/products/:id
export function getById(req, res) {
  const product = products.find((p) => p.id === Number(req.params.id));
  if (!product) {
    return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
  }
  res.json(product);
}

// POST /api/products
export function create(req, res) {
  const { name, price, category, stock = 0 } = req.body ?? {};

  if (
    typeof name !== "string" ||
    !name.trim() ||
    typeof price !== "number" ||
    Number.isNaN(price) ||
    price < 0 ||
    typeof category !== "string" ||
    !category.trim() ||
    typeof stock !== "number" ||
    Number.isNaN(stock) ||
    stock < 0
  ) {
    return res
      .status(400)
      .json({ message: "Thiếu name, category hoặc price/stock không hợp lệ" });
  }

  const product = {
    id: generateId(),
    name: name.trim(),
    price,
    category: category.trim(),
    stock,
  };

  products.push(product);
  res.status(201).json(product);
}

// PUT /api/products/:id
export function update(req, res) {
  const index = products.findIndex((p) => p.id === Number(req.params.id));
  if (index === -1) {
    return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
  }

  const current = products[index];
  const { name, price, category, stock = current.stock } = req.body ?? {};

  if (
    typeof name !== "string" ||
    !name.trim() ||
    typeof price !== "number" ||
    Number.isNaN(price) ||
    price < 0 ||
    typeof category !== "string" ||
    !category.trim() ||
    typeof stock !== "number" ||
    Number.isNaN(stock) ||
    stock < 0
  ) {
    return res
      .status(400)
      .json({ message: "Thiếu name, category hoặc price/stock không hợp lệ" });
  }

  products[index] = {
    id: current.id,
    name: name.trim(),
    price,
    category: category.trim(),
    stock,
  };

  res.json(products[index]);
}

// PATCH /api/products/:id/stock
export function updateStock(req, res) {
  const index = products.findIndex((p) => p.id === Number(req.params.id));
  if (index === -1) {
    return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
  }

  const body = req.body ?? {};
  const keys = Object.keys(body);
  const { stock } = body;

  if (
    keys.length !== 1 ||
    !Object.prototype.hasOwnProperty.call(body, "stock") ||
    typeof stock !== "number" ||
    Number.isNaN(stock) ||
    stock < 0
  ) {
    return res
      .status(400)
      .json({ message: 'Chỉ nhận { "stock": số } với stock >= 0' });
  }

  products[index] = {
    ...products[index],
    stock,
  };

  res.json(products[index]);
}

// DELETE /api/products/:id
export function remove(req, res) {
  const index = products.findIndex((p) => p.id === Number(req.params.id));
  if (index === -1) {
    return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
  }

  products.splice(index, 1);
  res.status(204).end();
}

// GET /api/categories
export function getCategories(req, res) {
  const categories = Array.from(
    new Set(products.map((p) => p.category).filter(Boolean))
  );
  res.json(categories);
}