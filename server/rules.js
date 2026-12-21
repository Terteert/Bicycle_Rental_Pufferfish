const bikes = require('./bikes');

// Порядок проверок совпадает с заданием преподавателя.
function validateRental(data, rentals) {
  if (typeof data.customerName !== 'string' || data.customerName.trim().length < 2) {
    return { status: 400, message: 'Укажите имя клиента' };
  }
  if (!Number.isInteger(data.hourCount) || data.hourCount < 1 || data.hourCount > 8) {
    return { status: 400, message: 'Число часов: целое от 1 до 8' };
  }
  const bike = bikes.find((item) => item.id === data.bikeId);
  if (!bike) {
    return { status: 400, message: 'Нет такого велосипеда' };
  }
  if (!bike.isFree || rentals.some((rental) => rental.bikeId === bike.id)) {
    return { status: 409, message: 'Велосипед уже занят' };
  }
  if (typeof data.isWeekend !== 'boolean' || typeof data.needsHelmet !== 'boolean') {
    return { status: 400, message: 'isWeekend и needsHelmet должны быть true или false' };
  }
  return null;
}

function calculateTotal(pricePerHour, hourCount, isWeekend, needsHelmet) {
  let discount = 0;
  if (hourCount >= 4) {
    discount = 0.2;
  } else if (hourCount >= 2) {
    discount = 0.1;
  }
  let total = pricePerHour * hourCount * (1 - discount);
  if (isWeekend) total += 100;
  if (needsHelmet) total += 50;
  return Math.round(total * 100) / 100;
}

module.exports = { validateRental, calculateTotal };
