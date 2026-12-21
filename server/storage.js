const fs = require('fs');
const path = require('path');
const file = path.join(__dirname, 'data', 'rentals.json');

function loadRentals() {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function saveRentals(rentals) {
  // Сначала записываем целый новый файл, затем заменяем основной.
  fs.writeFileSync(file + '.tmp', JSON.stringify(rentals, null, 2), 'utf8');
  fs.renameSync(file + '.tmp', file);
}

module.exports = { loadRentals, saveRentals };
