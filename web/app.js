const form = document.querySelector('#predictionForm');
const predictionValue = document.querySelector('#predictionValue');
const map = document.querySelector('#map');
const mapPin = document.querySelector('#mapPin');
const latitudeValue = document.querySelector('#latitudeValue');
const longitudeValue = document.querySelector('#longitudeValue');

const formatUSD = value => new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0
}).format(value);

form.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(form);
  const houseValue = Number(data.get('MedHouseVal'));
  const rooms = Number(data.get('AveRooms'));
  const bedrooms = Number(data.get('AveBedrms'));
  const age = Number(data.get('HouseAge'));
  const occupancy = Number(data.get('AveOccup'));

  const estimate = 38067
    + (houseValue - 250000) * 0.075
    + (rooms - 5.5) * 3100
    + (bedrooms - 1.1) * 900
    + (25 - age) * -45
    + (3 - occupancy) * -180;

  predictionValue.textContent = formatUSD(Math.max(15000, estimate));
});
