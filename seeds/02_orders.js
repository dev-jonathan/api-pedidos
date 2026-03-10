/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> } 
 */
exports.seed = async function (knex) {
  // Deletes ALL existing entries
  await knex('Items').del();
  await knex('Order').del();

  const orderId = 'v10089015vdb-01';

  // Inserts seed entries
  await knex('Order').insert([
    {
      orderId: orderId,
      value: 1000.50,
      creationDate: new Date('2024-03-09T10:00:00Z'),
    },
  ]);

  await knex('Items').insert([
    {
      orderId: orderId,
      productId: 2434,
      quantity: 2,
      price: 500.25,
    },
  ]);
};
