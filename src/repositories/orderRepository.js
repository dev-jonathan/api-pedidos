const knex = require('knex');
const knexfile = require('../../knexfile');

const db = knex(knexfile);

function _rowToOrder(row) {
  if (!row) return null;
  return {
    orderId: row.orderId,
    value: parseFloat(row.value),
    creationDate: row.creationDate,
    deletedAt: row.deleted_at,
    items: row.items || [],
  };
}

async function create(trx, order) {
  const [inserted] = await trx('Order').insert({
    orderId: order.orderId,
    value: order.value,
    creationDate: order.creationDate,
  }).returning('*');
  return _rowToOrder(inserted);
}

async function createItems(trx, orderId, items) {
  const rows = items.map((item) => ({
    orderId: orderId,
    productId: item.productId,
    quantity: item.quantity,
    price: item.price,
  }));
  await trx('Items').insert(rows);
}

async function findByIdWith(executor, orderId) {
  const order = await executor('Order')
    .where({ orderId: orderId })
    .whereNull('deleted_at')
    .first();
  if (!order) return null;
  const items = await executor('Items').where({ orderId: orderId }).select('*');
  return _rowToOrder({
    ...order,
    items: items.map((i) => ({
      id: i.id,
      productId: i.productId,
      quantity: i.quantity,
      price: parseFloat(i.price),
    })),
  });
}

async function findById(orderId) {
  return findByIdWith(db, orderId);
}

async function findByIdWithTrx(trx, orderId) {
  return findByIdWith(trx, orderId);
}

async function list(page = 1, limit = 10) {
  const offset = (page - 1) * limit;
  const baseQuery = db('Order').whereNull('deleted_at');
  
  const [rows, countResult] = await Promise.all([
    baseQuery.clone().orderBy('creationDate', 'desc').limit(limit).offset(offset).select('*'),
    baseQuery.clone().count('* as total').first(),
  ]);

  const total = parseInt(countResult?.total || 0, 10);
  const orders = [];
  for (const row of rows) {
    const items = await db('Items').where({ orderId: row.orderId }).select('*');
    orders.push(_rowToOrder({
      ...row,
      items: items.map((i) => ({
        id: i.id,
        productId: i.productId,
        quantity: i.quantity,
        price: parseFloat(i.price),
      })),
    }));
  }
  return { orders, total, page, limit };
}

async function update(trx, orderId, order) {
  const [updated] = await trx('Order')
    .where({ orderId: orderId })
    .whereNull('deleted_at')
    .update({
      value: order.value,
      creationDate: order.creationDate,
    })
    .returning('*');
  return updated ? _rowToOrder(updated) : null;
}

async function deleteItemsByOrderId(trx, orderId) {
  await trx('Items').where({ orderId: orderId }).del();
}

async function softDelete(orderId) {
  const [updated] = await db('Order')
    .where({ orderId: orderId })
    .whereNull('deleted_at')
    .update({ deleted_at: db.fn.now() })
    .returning('*');
  return !!updated;
}

module.exports = {
  create,
  createItems,
  findById,
  findByIdWithTrx,
  list,
  update,
  deleteItemsByOrderId,
  softDelete,
  db,
};
