const $ = id => document.getElementById(id);
const FORMULAS = {
  libre: null,
  astrand: ['FCM = 220 - âge', a => 220 - a],
  londeree: ['FCM = 206,9 - (0,67 x âge)', a => 206.9 - 0.67 * a],
  tanaka: ['FCM = 208 - (0,7 x âge)', a => 208 - 0.7 * a],
  gellish: ['FCM = 191,5 - (0,007 x âge²)', a => 191.5 - 0.007 * a * a]
};
const ends = () => [1, 2, 3, 4].forEach(z => {
  const v = +$('h' + (z + 1)).value;
  $('e' + z).value = v > 0 ? v - 1 : ''
});

function thresholds() {
  const max = +$('hmax').value, rest = +$('hrest').value;
  if (max > 0 && rest >= 0 && max > rest) (rest ? [.6, .7, .8, .9] : [.65, .75, .85, .95]).forEach((k, i) => $('h' + (i + 2)).value = Math.round(rest + k * (max - rest)));
  ends();
}

function maxHr() {
  const f = FORMULAS[$('formula').value], age = +$('age').value;
  $('eq').textContent = f ? f[0] : '';
  $('hmax').readOnly = !!f;
  if (f) $('hmax').value = age > 0 && age <= 120 ? Math.round(f[1](age)) : '';
  thresholds();
}

$('formula').addEventListener('change', maxHr);
$('age').addEventListener('input', maxHr);
['hmax', 'hrest'].forEach(id => $(id).addEventListener('input', thresholds));
[2, 3, 4, 5].forEach(z => $('h' + z).addEventListener('input', ends));

// Seules les saisies sont enregistrées : les fins de zones et la FC max issue d'une formule se recalculent
const STORE = 'stats-seance.reglages';
const ZONES = ['h2', 'h3', 'h4', 'h5'];

function checkSettings() {
  if (FORMULAS[$('formula').value] && !$('hmax').value) return 'Indiquez votre âge dans les réglages pour calculer la FC max.';
  if (!(+$('ftp').value > 0)) return 'Renseignez votre FTP dans les réglages.';
  if (!ZONES.every((id, i) => +$(id).value > 0 && (!i || +$(id).value > +$(ZONES[i - 1]).value)))
    return 'Renseignez dans les réglages des débuts de zones cardiaques croissants (Z2 à Z5).';
  return '';
}

function saveSettings() {
  const error = checkSettings();
  if (error) {
    $('saved').textContent = error;
    return
  }
  const formula = $('formula').value;
  const data = {formula, ftp: $('ftp').value, hrest: $('hrest').value, zones: ZONES.map(id => $(id).value)};
  data[formula === 'libre' ? 'hmax' : 'age'] = $(formula === 'libre' ? 'hmax' : 'age').value;
  try {
    localStorage.setItem(STORE, JSON.stringify(data));
    $('saved').textContent = 'Réglages enregistrés.'
  } catch (e) {
    $('saved').textContent = 'Ce navigateur ne permet pas d’enregistrer les réglages.'
  }
}

function loadSettings() {
  let data = null;
  try {
    data = JSON.parse(localStorage.getItem(STORE))
  } catch (e) {
  }
  if (data) ['formula', 'ftp', 'age', 'hmax', 'hrest'].forEach(id => {
    if (data[id] !== undefined) $(id).value = data[id]
  });
  maxHr();
  // Après maxHr() pour conserver les zones ajustées à la main
  if (data?.zones) {
    ZONES.forEach((id, i) => $(id).value = data.zones[i]);
    ends()
  }
  // Premier lancement : on ouvre les réglages puisqu'il n'y a aucune valeur par défaut
  else document.querySelector('.settings details').open = true;
}

$('save').addEventListener('click', saveSettings);
document.querySelector('.settings').addEventListener('input', () => $('saved').textContent = '');
loadSettings();
