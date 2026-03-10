const express = require('express');
const jwtAuth = require('../middlewares/jwtAuth');
const orderController = require('../controllers/orderController');

const router = express.Router();

router.post('/', jwtAuth, orderController.create);
router.get('/list', orderController.list);
router.get('/:id', orderController.getById);
router.put('/:id', jwtAuth, orderController.update);
router.delete('/:id', jwtAuth, orderController.remove);

module.exports = router;
