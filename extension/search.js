// Opened by the popup as search.html?engine=<id>&key=<storage key>.
// Reads the stashed image and submits it to the engine with a real form POST,
// so the browser navigates straight to the results page (no CORS involved).
(async () => {
  const msg = document.getElementById('msg');
  const params = new URLSearchParams(location.search);
  const engine = ENGINES[params.get('engine')];
  const key = params.get('key');

  try {
    if (!engine || !key) throw new Error('Missing engine or image.');
    const { [key]: dataUrl } = await chrome.storage.session.get(key);
    if (!dataUrl) throw new Error('Image expired. Search again from the popup.');

    await pruneOldImages(key);

    const { action, field, as } = engine.upload();
    const form = document.createElement('form');
    form.method = 'POST';
    form.action = action;
    form.enctype = 'multipart/form-data';

    if (as === 'base64') {
      const input = document.createElement('input');
      input.type = 'hidden';
      input.name = field;
      input.value = dataUrl.split(',')[1];
      form.append(input);
    } else {
      const blob = await (await fetch(dataUrl)).blob();
      const dt = new DataTransfer();
      dt.items.add(new File([blob], 'image.jpg', { type: blob.type }));
      const input = document.createElement('input');
      input.type = 'file';
      input.name = field;
      input.files = dt.files;
      form.append(input);
    }

    document.body.append(form);
    msg.textContent = `Opening ${engine.label}…`;
    form.submit();
  } catch (err) {
    console.error(err);
    msg.textContent = err.message;
  }
})();

// Drop stashed images older than 10 minutes (keys look like img-<timestamp>).
async function pruneOldImages(keep) {
  const all = await chrome.storage.session.get(null);
  const stale = Object.keys(all).filter(
    (k) => k.startsWith('img-') && k !== keep && Date.now() - Number(k.slice(4)) > 10 * 60 * 1000
  );
  if (stale.length) await chrome.storage.session.remove(stale);
}
