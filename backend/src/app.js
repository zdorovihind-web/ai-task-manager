const express = require('express');
const cors = require('cors');
const taskRoutes = require('./routes/taskRoutes');
const errorHandler = require('./middleware/errorHandler');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => res.json({ status: 'ok' }));
app.use('/tasks', taskRoutes);

// 404
app.use((req, res) => res.status(404).json({ error: 'Маршрут не найден' }));

app.use(errorHandler);

module.exports = app;