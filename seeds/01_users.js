const bcrypt = require('bcryptjs');

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.seed = async function (knex) {
  await knex('users').del();
  const passwordHash = await bcrypt.hash('admin123', 10);
  await knex('users').insert([
    {
      username: 'admin',
      password_hash: passwordHash,
    },
  ]);
};
