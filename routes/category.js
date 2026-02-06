var express = require('express');
var router = express.Router();
let { data } = require('../utils/data_category'); // Giả định đây là mảng categories
let { data: products } = require('../utils/data');
let slugify = require('slugify');
let { IncrementalId } = require('../utils/IncrementalIdHandler');

// 1. GET ALL (kèm Search & Filter)
// GET: /api/v1/categories?name=...
router.get('/', function (req, res, next) {

    res.send(data);
});

// 2. GET BY SLUG
// GET: /api/v1/categories/slug/clothes
router.get('/slug/:slug', function (req, res, next) {
  let slug = req.params.slug;
  let result = data.find(e => !e.isDeleted && e.slug === slug);

  if (result) {
    res.status(200).json(result);
  } else {
    res.status(404).json({ message: "CATEGORY SLUG NOT FOUND" });
  }
});

// GET: /api/v1/categories/{id}/products
router.get('/:id/products', function (req, res, next) {
  let result = products.filter(e => !e.isDeleted && e.category && e.category.id == req.params.id);
  res.status(200).json(result);
});

// 3. GET BY ID
// GET: /api/v1/categories/7
router.get('/:id', function (req, res, next) {
  let result = data.find(e => !e.isDeleted && e.id == req.params.id);

  if (result) {
    res.status(200).json(result);
  } else {
    res.status(404).json({ message: "CATEGORY ID NOT FOUND" });
  }
});

// 4. CREATE (Post)
router.post('/', function (req, res, next) {
  const { name, image } = req.body;

  if (!name) {
    return res.status(400).json({ message: "Name is required" });
  }

  let newCategory = {
    id: IncrementalId(data),
    name: name,
    slug: slugify(name, { replacement: '-', lower: true, locale: 'vi' }),
    image: image || "https://pravatar.cc/",
    creationAt: new Date(),
    updatedAt: new Date(),
    isDeleted: false
  };

  data.push(newCategory); // Lưu vào mảng tạm
  res.status(201).json(newCategory);
});

// 5. EDIT (Put)
router.put('/:id', function (req, res, next) {
  let result = data.find(e => e.id == req.params.id && !e.isDeleted);

  if (result) {
    let body = req.body;
    
    // Cập nhật các trường cho phép
    if (body.name) {
      result.name = body.name;
      result.slug = slugify(body.name, { replacement: '-', lower: true, locale: 'vi' });
    }
    if (body.image) result.image = body.image;
    
    result.updatedAt = new Date();
    
    res.json(result);
  } else {
    res.status(404).json({ message: "CATEGORY NOT FOUND TO EDIT" });
  }
});

// 6. DELETE (Soft Delete)
router.delete('/:id', function (req, res, next) {
  let result = data.find(e => e.id == req.params.id);

  if (result) {
    result.isDeleted = true;
    result.updatedAt = new Date();
    res.json({ message: "Deleted successfully", data: result });
  } else {
    res.status(404).json({ message: "ID NOT FOUND TO DELETE" });
  }
});

module.exports = router;