const orderRepository = require("../repositories/orderRepository");
const Result = require("../shared/Result");

function mapOrderToDto(order) {
  if (!order) return null;
  return {
    orderId: order.orderId,
    value: parseFloat(order.value),
    creationDate: order.creationDate,
    items: order.items.map((item) => ({
      productId: item.productId,
      quantity: item.quantity,
      price: parseFloat(item.price),
    })),
  };
}

function mapDtoToOrder(dto) {
  const orderId = dto.orderId || dto.numeroPedido;
  const value = dto.value !== undefined ? dto.value : dto.valorTotal;
  const creationDateStr = dto.creationDate || dto.dataCriacao;

  return {
    orderId: orderId,
    value: value,
    creationDate: new Date(creationDateStr),
    items: (dto.items || []).map((item) => ({
      productId: parseInt(String(item.productId || item.idItem), 10),
      quantity:
        item.quantity !== undefined ? item.quantity : item.quantidadeItem,
      price: item.price !== undefined ? item.price : item.valorItem,
    })),
  };
}

function validateBusinessRules(order) {
  // Rule 1: Product IDs must be unique in an order
  const itemIds = order.items.map((i) => String(i.productId));
  const uniqueIds = new Set(itemIds);
  if (itemIds.length !== uniqueIds.size) {
    return Result.fail(
      "Pedido contém itens duplicados (idItem/productId duplicado).",
    );
  }

  // Rule 2: Total value must match sum of items
  const calculatedTotal = order.items.reduce((sum, item) => {
    return sum + item.quantity * item.price;
  }, 0);

  if (Math.abs(calculatedTotal - order.value) > 0.01) {
    return Result.fail(
      `O valor total (${order.value}) não coincide com a soma dos itens (${calculatedTotal.toFixed(2)}).`,
    );
  }

  return Result.ok();
}

async function createOrder(dto) {
  const order = mapDtoToOrder(dto);
  const businessValidation = validateBusinessRules(order);
  if (businessValidation.isFailure) return businessValidation;

  try {
    const result = await orderRepository.db.transaction(async (trx) => {
      await orderRepository.create(trx, {
        orderId: order.orderId,
        value: order.value,
        creationDate: order.creationDate,
      });
      await orderRepository.createItems(trx, order.orderId, order.items);
      const finalOrder = await orderRepository.findByIdWithTrx(
        trx,
        order.orderId,
      );
      return mapOrderToDto(finalOrder);
    });
    return Result.ok(result, 201);
  } catch (error) {
    if (error.code === "23505") {
      return Result.fail(
        `Já existe um pedido com o número ${order.orderId}.`,
        409,
      );
    }
    throw error;
  }
}

async function getById(orderId) {
  const order = await orderRepository.findById(orderId);
  if (!order) return Result.fail("Pedido não encontrado.", 404);
  return Result.ok(mapOrderToDto(order));
}

async function listOrders(page = 1, limit = 10) {
  const result = await orderRepository.list(page, limit);
  const dto = {
    ...result,
    orders: result.orders.map(mapOrderToDto),
  };
  return Result.ok(dto);
}

async function updateOrder(orderId, dto) {
  const order = mapDtoToOrder(dto);
  const businessValidation = validateBusinessRules(order);
  if (businessValidation.isFailure) return businessValidation;

  const result = await orderRepository.db.transaction(async (trx) => {
    const updated = await orderRepository.update(trx, orderId, {
      value: order.value,
      creationDate: order.creationDate,
    });
    if (!updated) return null;
    await orderRepository.deleteItemsByOrderId(trx, orderId);
    await orderRepository.createItems(trx, orderId, order.items);
    const finalOrder = await orderRepository.findByIdWithTrx(trx, orderId);
    return mapOrderToDto(finalOrder);
  });

  if (!result)
    return Result.fail("Pedido não encontrado para atualização.", 404);
  return Result.ok(result);
}

async function deleteOrder(orderId) {
  const deleted = await orderRepository.softDelete(orderId);
  if (!deleted) return Result.fail("Pedido não encontrado para exclusão.", 404);
  return Result.ok(null, 204);
}

module.exports = {
  createOrder,
  getById,
  listOrders,
  updateOrder,
  deleteOrder,
};
