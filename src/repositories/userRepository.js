const knex = require('knex');
const knexfile = require('../../knexfile');

const db = knex(knexfile);

async function findByUsername(username) {
  return db('users').where({ username }).first();
}

module.exports = {
  findByUsername,
};
