const express = require('express');
const path = require('node:path');
const logger = require('./middleware/logger');
const createTaskRouter = require('./routes/tasks');
const createTaskStore = require('./services/taskStore');

function createApp({ dataFile = path.join(__dirname, '../data/tasks.json'), requestLogger = logger } = {}) {
  const app = express();
  app.disable('x-powered-by');
  app.use(requestLogger);
  app.use(express.json({ limit: '100kb' }));
  app.get('/', (req, res) => res.json({ name: 'TaskFlow API', tasks: '/tasks' }));
  app.use('/tasks', createTaskRouter(createTaskStore(dataFile)));
  app.use((req, res) => res.status(404).json({ error: 'Endpoint bulunamadı.' }));
  app.use((error, req, res, next) => {
    if (res.headersSent) return next(error);
    if (error.type === 'entity.parse.failed') {
      return res.status(400).json({ error: 'Geçerli JSON göndermelisiniz.' });
    }
    if (error.type === 'entity.too.large') {
      return res.status(413).json({ error: 'İstek gövdesi 100 KB sınırını aşıyor.' });
    }
    console.error(error);
    res.status(500).json({ error: 'Sunucu hatası. Lütfen tekrar deneyin.' });
  });
  return app;
}

module.exports = createApp;
