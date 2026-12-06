const createApp = require('./app');

const port = process.env.PORT || 3000;
const server = createApp().listen(port, '127.0.0.1', () => {
  console.log(`TaskFlow API: http://127.0.0.1:${port}`);
});
server.on('error', (error) => {
  console.error(`Sunucu başlatılamadı: ${error.message}`);
  process.exitCode = 1;
});
