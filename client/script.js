const form = document.querySelector('#rental-form');
const fields = document.querySelector('#rental-fields');
const typeSelect = document.querySelector('#bike-type');
const bikeSelect = document.querySelector('#bike-id');
const submitButton = form.querySelector('button[type="submit"]');
const rentalMessage = document.querySelector('#rental-message');
// Через /site/ API находится на том же сервере. Live Server и файл используют порт 3000.
const apiBase = location.pathname.startsWith('/site/') ? '' : 'http://localhost:3000';
let bikes = [];
let loading = false;
let submitting = false;
let connected = false;

function updateBikeOptions() {
  const selectedId = bikeSelect.value;
  const freeBikes = bikes.filter((bike) => bike.type === typeSelect.value && bike.isAvailable);
  bikeSelect.replaceChildren();
  for (const bike of freeBikes) {
    const option = document.createElement('option');
    option.value = bike.id;
    option.textContent = `${bike.name} — ${bike.pricePerHour} ₽/час`;
    bikeSelect.append(option);
  }
  if (freeBikes.length === 0) {
    const option = document.createElement('option');
    option.value = '';
    option.textContent = 'Нет велосипедов этого типа в наличии';
    bikeSelect.append(option);
  }
  if (freeBikes.some((bike) => String(bike.id) === selectedId)) {
    bikeSelect.value = selectedId;
  }
  submitButton.disabled = freeBikes.length === 0;
}

function updateCards() {
  for (const card of document.querySelectorAll('[data-bike-id]')) {
    const bike = bikes.find((item) => item.id === Number(card.dataset.bikeId));
    const status = card.querySelector('.status');
    status.hidden = !connected || !bike;
    if (!bike) continue;
    status.textContent = bike.isAvailable ? 'Есть в наличии' : 'Нет в наличии';
    status.className = bike.isAvailable ? 'status status-free' : 'status status-busy';
  }
}

async function loadBikes() {
  if (loading || submitting) return;
  loading = true;
  submitButton.disabled = true;
  try {
    const response = await fetch(`${apiBase}/bikes`, { cache: 'no-store' });
    if (!response.ok) throw new Error('Не удалось загрузить велосипеды');
    const result = await response.json();
    // Проверяем, что запущена актуальная Express-версия сервера.
    if (!Array.isArray(result) || result.some((bike) => typeof bike.isAvailable !== 'boolean')) {
      throw new Error('Перезапустите Express-сервер');
    }
    bikes = result;
    if (!connected) rentalMessage.textContent = '';
    connected = true;
    updateCards();
    updateBikeOptions();
    fields.disabled = false;
  } catch (error) {
    connected = false;
    fields.disabled = true;
    updateCards();
    rentalMessage.textContent = 'Сервис проката временно недоступен. Соединение восстановится автоматически.';
  } finally {
    loading = false;
  }
}

typeSelect.addEventListener('change', updateBikeOptions);

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (loading || submitting || fields.disabled || !form.reportValidity()) return;
  const data = {
    customerName: document.querySelector('#client-name').value.trim(),
    phone: document.querySelector('#client-phone').value,
    bikeId: Number(bikeSelect.value),
    hourCount: Number(document.querySelector('#rent-hours').value),
    isWeekend: document.querySelector('#day-weekend').checked,
    needsHelmet: document.querySelector('#need-helmet').checked,
    comment: document.querySelector('#client-comment').value
  };
  submitting = true;
  fields.disabled = true;
  rentalMessage.textContent = 'Отправляем заявку…';
  try {
    const response = await fetch(`${apiBase}/rentals`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    const result = await response.json();
    if (!response.ok) {
      rentalMessage.textContent = result.message;
    } else {
      rentalMessage.textContent = `Заявка №${result.id} принята. ${result.bikeName}. К оплате: ${result.totalPrice} ₽.`;
      form.reset();
    }
  } catch (error) {
    rentalMessage.textContent = 'Не удалось получить подтверждение. Заявка могла сохраниться. Проверьте список заявок перед повторной отправкой.';
  } finally {
    submitting = false;
  }
  await loadBikes();
});

loadBikes();
window.addEventListener('focus', loadBikes);
setInterval(() => {
  if (!document.hidden) loadBikes();
}, 15000);
