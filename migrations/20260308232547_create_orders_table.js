/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
  return knex.schema.createTable('Order', (table) => {
    table.string('orderId', 100).primary();
    table.decimal('value', 14, 2).notNullable();
    table.timestamp('creationDate').notNullable();
    table.timestamp('deleted_at').nullable();
    table.timestamps(true, true);

    table.check('"value" >= 0', [], 'order_value_non_negative');
  }).then(() => {
    return knex.schema.raw('CREATE INDEX idx_Order_creationDate ON "Order"("creationDate")');
  });
};

exports.down = function (knex) {
  return knex.schema.dropTableIfExists('Order');
};
