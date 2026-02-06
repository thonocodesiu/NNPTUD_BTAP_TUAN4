var express = require('express');
var router = express.Router();
let { RandomToken } = require('../utils/GenToken')
let { data } = require('../utils/data')
let slugify = require('slugify')
let { IncrementalId } = require('../utils/IncrementalIdHandler')

router.get('/', function (req, res, next) {
  let name = req.query.name ? req.query.name : '';
  let result = data.filter(function (e) {
    return (!e.isDeleted) &&
      e.title.toLowerCase().includes(name.toLowerCase())
  })
  res.send(result);
});

router.get('/slug/:slug', function (req, res, next) {
  let slug = req.params.slug;
  let result = data.find(
    function (e) {
      return (!e.isDeleted) && e.slug == slug;
    }
  )
  if (result) {
    res.status(200).send(result)
  } else {
    res.status(404).send({
      message: "SLUG NOT FOUND"
    })
  }
});
router.get('/:id', function (req, res, next) {
  let result = data.find(
    function (e) {
      return (!e.isDeleted) && e.id == req.params.id
    }
  );
  if (result) {
    res.status(200).send(result)
  } else {
    res.status(404).send({
      message: "ID NOT FOUND"
    })
  }
});

router.post('/', function (req, res, next) {
  let newObj = {
    id: IncrementalId(data),
    name: req.body.name,
    slug: slugify(req.body.name, {
      replacement: '-', lower: true, locale: 'vi',
    }),
    image: req.body.image,
    creationAt: new Date(Date.now()),
    updatedAt: new Date(Date.now())
  }
  res.send(newObj);
})
router.put('/:id', function (req, res, next) {
  let result = data.find(
    function (e) {
      return e.id == req.params.id
    }
  );
  if (result) {
    let body = req.body;
    let keys = Object.keys(body);
    for (const key of keys) {
      if (result[key]) {
        result[key] = body[key];
      }
    }
    res.send(result)
  } else {
    res.status(404).send({
      message: "ID NOT FOUND"
    })
  }
})
router.delete('/:id', function (req, res, next) {
  let result = data.find(
    function (e) {
      return e.id == req.params.id
    }
  );
  if (result) {
    result.isDeleted = true;
    res.send(result)
  } else {
    res.status(404).send({
      message: "ID NOT FOUND"
    })
  }
})

module.exports = router;
