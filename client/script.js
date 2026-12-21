const DISCOUNT_MEDIUM = 0.1;
const DISCOUNT_LONG = 0.2;
const WEEKEND_SURCHARGE = 100;
const HELMET_PRICE = 50;
const MIN_NAME_LENGTH = 2;
const MIN_HOURS = 1;
const MAX_HOURS = 8;
const MEDIUM_HOURS_THRESHOLD = 2;
const LONG_HOURS_THRESHOLD = 4;
const CERTIFICATE_AMOUNT = 1000;

const bikes = [
  {
    name: 'Городской Classic',
    type: 'городской',
    pricePerHour: 150,
    isAvailable: false
  },
  {
    name: 'Городской Comfort',
    type: 'городской',
    pricePerHour: 200,
    isAvailable: false
  },
  {
    name: 'Горный Trail',
    type: 'горный',
    pricePerHour: 250,
    isAvailable: true
  },
  {
    name: 'Горный Pro',
    type: 'горный',
    pricePerHour: 350,
    isAvailable: false
  },
  {
    name: 'Детский Junior',
    type: 'детский',
    pricePerHour: 100,
    isAvailable: true
  },
  {
    name: 'Детский Mini',
    type: 'детский',
    pricePerHour: 80,
    isAvailable: true
  }
];

let freeCount = 0;

for (let index = 0; index < bikes.length; index++) {
  const bike = bikes[index];
  const status = bike.isAvailable ? 'свободен' : 'занят';

  if (bike.isAvailable) {
    freeCount++;
  }

  console.log(`${index + 1}. ${bike.name} - ${bike.pricePerHour} ₽/ч - ${status}`);
}

console.log(`Свободно велосипедов: ${freeCount}\n`);

function findFreeBike(type) {
  return bikes.find((bike) => bike.type === type && bike.isAvailable);
}

function getDiscount(hours) {
  if (hours >= LONG_HOURS_THRESHOLD) {
    return DISCOUNT_LONG;
  }
  if (hours >= MEDIUM_HOURS_THRESHOLD) {
    return DISCOUNT_MEDIUM;
  }
  return 0;
}

function calculateTotal(pricePerHour, hours, isWeekend, hasHelmet) {
  const basePrice = pricePerHour * hours;
  const discount = getDiscount(hours);
  let total = basePrice * (1 - discount);

  if (isWeekend) {
    total += WEEKEND_SURCHARGE;
  }

  if (hasHelmet) {
    total += HELMET_PRICE;
  }

  return total;
}

function validateBooking(clientName, type, hours) {
  if (clientName.trim().length < MIN_NAME_LENGTH) {
    return `Ошибка: имя клиента должно содержать не менее ${MIN_NAME_LENGTH} символов.`;
  }

  const numericHours = Number(hours);

  if (Number.isInteger(numericHours) === false || numericHours < MIN_HOURS || numericHours > MAX_HOURS) {
    return `Ошибка: количество часов должно быть целым числом от ${MIN_HOURS} до ${MAX_HOURS}.`;
  }

  const freeBike = findFreeBike(type);
  if (freeBike === undefined) {
    return 'Ошибка: свободных велосипедов выбранного типа нет.';
  }

  return '';
}

function processBooking(clientName, type, hoursInput, isWeekend, hasHelmet) {
  const hours = Number(hoursInput);

  const error = validateBooking(clientName, type, hours);
  if (error !== '') {
    return error;
  }

  const bike = findFreeBike(type);
  const totalPrice = calculateTotal(bike.pricePerHour, hours, isWeekend, hasHelmet);

  return `Клиент: ${clientName}, велосипед: ${bike.name}, итого к оплате: ${totalPrice} ₽`;
}

console.log('Подарочный сертификат');
const classicBike = bikes.find((bike) => bike.name === 'Городской Classic');
let balance = CERTIFICATE_AMOUNT;
let paidHours = 0;
let spentAmount = 0;

while (balance >= classicBike.pricePerHour) {
  paidHours++;
  spentAmount += classicBike.pricePerHour;
  balance -= classicBike.pricePerHour;

  console.log(`Час ${paidHours}: сумма ${spentAmount} ₽, остаток ${balance} ₽`);
}

console.log(`Итого полных часов: ${paidHours}, остаток сертификата: ${balance} ₽`);

console.log('\nПроверка');
console.log('1.', processBooking('Ольга', 'городской', '3', false, false));
console.log('2.', processBooking('Денис', 'горный', '5', true, true));
console.log('3.', processBooking('Аня', 'детский', '2', false, true));
console.log('4.', processBooking('', 'горный', '2', false, false));
console.log('5.', processBooking('Игорь', 'горный', '10', false, false));
console.log('6.', processBooking('Светлана', 'тандем', '1', false, false));
