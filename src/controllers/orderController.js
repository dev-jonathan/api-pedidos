const orderService = require('../services/orderService');
const { orderBodySchema } = require('../schemas/order');

async function create(req, res, next) {
  try {
    const parsed = orderBodySchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Validation failed', details: parsed.error.flatten() });
    }
    const result = await orderService.createOrder(parsed.data);
    if (result.isFailure) {
      return res.status(result.code).json({ error: result.error });
    }
    return res.status(201).json(result.getValue());
  } catch (err) {
    next(err);
  }
}

async function getById(req, res, next) {
  try {
    const result = await orderService.getById(req.params.id);
    if (result.isFailure) {
      return res.status(result.code).json({ error: result.error });
    }
    return res.status(200).json(result.getValue());
  } catch (err) {
    next(err);
  }
}

async function list(req, res, next) {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 10));
    const result = await orderService.listOrders(page, limit);
    return res.status(200).json(result.getValue());
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  try {
    const parsed = orderBodySchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Validation failed', details: parsed.error.flatten() });
    }
    const result = await orderService.updateOrder(req.params.id, parsed.data);
    if (result.isFailure) {
      return res.status(result.code).json({ error: result.error });
    }
    return res.status(200).json(result.getValue());
  } catch (err) {
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    const result = await orderService.deleteOrder(req.params.id);
    if (result.isFailure) {
      return res.status(result.code).json({ error: result.error });
    }
    return res.status(204).send();
  } catch (err) {
    next(err);
  }
}

module.exports = {
  create,
  getById,
  list,
  update,
  remove,
};
