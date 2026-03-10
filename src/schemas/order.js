const { z } = require('zod');

const orderItemSchema = z.object({
  idItem: z.union([z.string().max(50).regex(/^\d+$/, 'idItem must be numeric'), z.number().int().positive()]).optional(),
  productId: z.union([z.string().max(50).regex(/^\d+$/, 'productId must be numeric'), z.number().int().positive()]).optional(),
  quantidadeItem: z.number().int().min(1).max(1000000).optional(),
  quantity: z.number().int().min(1).max(1000000).optional(),
  valorItem: z.number().min(0).max(999999999.99).optional(),
  price: z.number().min(0).max(999999999.99).optional(),
}).refine(data => {
  return (data.idItem !== undefined || data.productId !== undefined) &&
         (data.quantidadeItem !== undefined || data.quantity !== undefined) &&
         (data.valorItem !== undefined || data.price !== undefined);
}, {
  message: "Each item must have a product ID, quantity, and price (either in PT-BR or EN formats)"
});

const orderBodySchema = z.object({
  numeroPedido: z.string().min(1).max(100).optional(),
  orderId: z.string().min(1).max(100).optional(),
  valorTotal: z.number().min(0).max(9999999999.99).optional(),
  value: z.number().min(0).max(9999999999.99).optional(),
  dataCriacao: z.string().datetime({ message: 'Invalid datetime format' }).optional(),
  creationDate: z.string().datetime({ message: 'Invalid datetime format' }).optional(),
  items: z.array(orderItemSchema).min(1, 'at least one item required').max(1000, 'Too many items in a single order'),
}).refine(data => {
  return (data.numeroPedido !== undefined || data.orderId !== undefined) &&
         (data.valorTotal !== undefined || data.value !== undefined) &&
         (data.dataCriacao !== undefined || data.creationDate !== undefined);
}, {
  message: "Order must have a number/ID, total value, and creation date (either in PT-BR or EN formats)"
});

module.exports = {
  orderBodySchema,
  orderItemSchema,
};
