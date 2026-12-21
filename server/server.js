const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const express = require('express');
const bikes = require('./bikes');
const { loadRentals, saveRentals } = require('./storage');
const { validateRental, calculateTotal } = require('./rules');
const server = express();
const port = process.env.PORT || 3000;

server.use((request, response, next) => {
  console.log(request.method, request.url);
  next();
});
server.use(express.json());

server.get('/', (request, response) => {
  response.sendFile(path.join(__dirname, 'public', 'index.html'));
});
server.use('/site', express.static(path.join(__dirname, '..', 'client')));

server.get('/bikes', (request, response) => {
  let result = bikes;
  if (request.query.type !== undefined) {
    result = bikes.filter((bike) => bike.type === request.query.type);
  }
  response.status(200).json(result);
});

server.get('/bikes/:id', (request, response) => {
  const bike = bikes.find((item) => item.id === Number(request.params.id));
  if (!bike) return response.status(404).json({ message: 'Нет такого велосипеда' });
  response.status(200).json(bike);
});

server.get('/rentals', (request, response) => {
  response.status(200).json(loadRentals());
});

server.post('/rentals', (request, response) => {
  const data = request.body || {};
  const rentals = loadRentals();
  const error = validateRental(data, rentals);
  if (error) return response.status(error.status).json({ message: error.message });

  const bike = bikes.find((item) => item.id === data.bikeId);
  // Получаем следующий номер даже после перезапуска сервера.
  const id = rentals.reduce((maxId, rental) => Math.max(maxId, rental.id), 0) + 1;
  const rental = {
    id,
    customerName: data.customerName.trim(),
    bikeId: bike.id,
    bikeName: bike.name,
    hourCount: data.hourCount,
    isWeekend: data.isWeekend,
    needsHelmet: data.needsHelmet,
    totalPrice: calculateTotal(bike.pricePerHour, data.hourCount, data.isWeekend, data.needsHelmet)
  };
  rentals.push(rental);
  // Сохраняем до ответа клиенту. Синхронный код выполняется без пауз.
  saveRentals(rentals);
  response.status(201).json(rental);
});

server.all(['/bikes', '/bikes/:id', '/rentals'], (request, response) => {
  response.status(405).json({ message: 'Метод не поддерживается' });
});
server.use((request, response) => {
  response.status(404).json({ message: 'Маршрут не найден' });
});
server.use((error, request, response, next) => {
  console.error(error);
  if (error.type === 'entity.parse.failed') {
    return response.status(400).json({ message: 'Некорректный JSON' });
  }
  response.status(500).json({ message: 'Ошибка сервера' });
});

server.listen(port, () => console.log(`Сервер запущен: http://localhost:${port}`));
