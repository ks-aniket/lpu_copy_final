const express = require('express');
const cors = require('cors');
const morgan = require('morgan');

const dataRoutes = require('./routes/dataRoutes');
const visualizationRoutes = require('./routes/visualizationRoutes');
const errorHandler = require('./middleware/errorHandler');

const app = express();

app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use(morgan('dev'));

app.get('/health', (request, response) => {
  response.json({ status: 'ok' });
});

app.use('/api/data', dataRoutes);
app.use('/api/visualization', visualizationRoutes);

app.use(errorHandler);

module.exports = app;