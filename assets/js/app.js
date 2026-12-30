$('f').addEventListener('submit', async e => {
  e.preventDefault();
  $('msg').textContent = '';
  try {
    const file = $('file').files[0];
    if (!file) throw new Error('Choisissez un fichier GPX ou FIT.');
    const error = checkSettings();
    if (error) throw new Error(error);
    const ftp = +$('ftp').value, hrz = ZONES.map(id => +$(id).value);
    const r = compute(/\.fit$/i.test(file.name) ? parseFit(await file.arrayBuffer()) : parseGpx(await file.text()), ftp, hrz);
    const name = $('name').value.trim() || file.name.replace(/\.(gpx|fit)$/i, '');
    await Promise.all([document.fonts.ready, LOGO.decode()]);
    draw(name, r);
    $('c').dataset.name = name;
    $('out').hidden = false;
    $('out').scrollIntoView({behavior: 'smooth', block: 'nearest'});
  } catch (err) {
    $('out').hidden = true;
    $('msg').textContent = err.message
  }
});
$('dl').addEventListener('click', () => $('c').toBlob(blob => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = ($('c').dataset.name.replace(/[^\p{L}\p{N} _.-]+/gu, '').trim() || 'seance') + '.png';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}));
// Préremplit le nom de la séance, s'il est vide, avec le nom du fichier
$('file').addEventListener('change', () => {
  const file = $('file').files[0];
  if (file && !$('name').value.trim())
    $('name').value = file.name.replace(/\.(gpx|fit)$/i, '').replace(/_/g, ' ');
});
