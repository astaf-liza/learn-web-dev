import { database } from './database.js';

export function apiServerPlugin() {
  return {
    name: 'api-server',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        // Настройка заголовков для JSON
        res.setHeader('Content-Type', 'application/json');

        // Имитация задержки сети (из задания DELAY_MS)
        const DELAY_MS = 500; 
        await new Promise(resolve => setTimeout(resolve, DELAY_MS));

        // 1. Эндпоинт для получения "сегодня"
        if (req.url === '/api/booking/today') {
          return res.end(JSON.stringify(database.today));
        }

        // 2. Эндпоинт для получения слотов
        if (req.url.startsWith('/api/slots')) {
          // В реальном проекте тут парсился бы query string (дата)
          const slots = database.getSlots();
          return res.end(JSON.stringify(slots));
        }

        // Если запрос не наш — передаем дальше
        next();
      });
    }
  };
}