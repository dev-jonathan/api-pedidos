const express = require('express');
const authRoutes = require('./routes/auth');
const ordersRoutes = require('./routes/orders');
const docsRoutes = require('./routes/docs');
const orderRepository = require('./repositories/orderRepository');
const errorHandler = require('./middlewares/errorHandler');

const app = express();

app.use(express.json());

app.get('/', async (req, res) => {
  let dbStatus = 'OK';
  try {
    await orderRepository.db.raw('SELECT 1');
  } catch (error) {
    dbStatus = 'FAILED';
  }

  res.json({
    status: 'online',
    message: 'API de Pedidos está rodando',
    uptime: `${Math.floor(process.uptime())}s`,
    timestamp: new Date().toISOString(),
    database: dbStatus,
    version: require('../package.json').version
  });
});

app.use('/api/auth', authRoutes);
app.use('/order', ordersRoutes);
app.use('/api/docs', docsRoutes);

app.use(errorHandler);

module.exports = app;
