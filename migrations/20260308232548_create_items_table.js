/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
  return knex.schema.createTable('Items', (table) => {
    table.increments('id').primary();
    table.string('orderId', 100).notNullable().references('orderId').inTable('Order').onDelete('CASCADE');
    table.integer('productId').notNullable();
    table.integer('quantity').notNullable();
    table.decimal('price', 14, 2).notNullable();
    table.timestamps(true, true);

    table.check('"quantity" > 0', [], 'item_quantity_positive');
    table.check('"price" >= 0', [], 'item_price_non_negative');
  }).then(() => {
    return knex.schema.raw('CREATE INDEX idx_Items_orderId ON "Items"("orderId")');
  }).then(() => {
    return knex.schema.raw('CREATE INDEX idx_Items_productId ON "Items"("productId")');
  });
};

exports.down = function (knex) {
  return knex.schema.dropTableIfExists('Items');
};
