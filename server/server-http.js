const http = require('http');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const bikes = require('./bikes');
const port = process.env.PORT || 3000;

function sendJson(response, statusCode, data) {
  response.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
  response.end(JSON.stringify(data));
}

const server = http.createServer((request, response) => {
  console.log(request.method, request.url);
  try {
    const url = new URL(request.url, 'http://localhost');
    if (url.pathname === '/' && request.method === 'GET') {
      const page = fs.readFileSync(path.join(__dirname, 'public', 'index.html'));
      response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      return response.end(page);
    }
    if (url.pathname === '/bikes') {
      if (request.method !== 'GET') {
        return sendJson(response, 405, { message: 'Метод не поддерживается' });
      }
      return sendJson(response, 200, bikes);
    }
    sendJson(response, 404, { message: 'Маршрут не найден' });
  } catch (error) {
    console.error(error);
    sendJson(response, 500, { message: 'Ошибка сервера' });
  }
});

server.listen(port, () => console.log(`HTTP-сервер запущен: http://localhost:${port}`));
