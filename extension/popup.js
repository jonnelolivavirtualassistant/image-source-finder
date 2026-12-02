const drop = document.getElementById('drop');
const fileInput = document.getElementById('file');
const preview = document.getElementById('preview');
const hint = document.getElementById('hint');
const searchBtn = document.getElementById('search');
const statusEl = document.getElementById('status');
const enginesBox = document.getElementById('engines');

const MAX_SIDE = 1600; // downscale big photos so uploads stay small and fit session storage

// current selection: { kind: 'url', url } or { kind: 'data', dataUrl }
let current = null;

// Build engine checkboxes, restoring the last choice.
(async () => {
  const { selected = Object.keys(ENGINES) } = await chrome.storage.local.get('selected');
  for (const [id, e] of Object.entries(ENGINES)) {
    const label = document.createElement('label');
    label.innerHTML = `<input type="checkbox" value="${id}"> ${e.label}`;
    label.firstChild.checked = selected.includes(id);
    enginesBox.append(label);
  }
})();

function setStatus(msg) { statusEl.textContent = msg; }

function showPreview(src) {
  preview.src = src;
  preview.hidden = false;
  hint.hidden = true;
  searchBtn.disabled = false;
  setStatus('');
}

async function fileToDataUrl(file) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = new OffscreenCanvas(Math.round(bitmap.width * scale), Math.round(bitmap.height * scale));
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await canvas.convertToBlob({ type: 'image/jpeg', quality: 0.9 });
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = () => reject(r.error);
    r.readAsDataURL(blob);
  });
}

async function useFile(file) {
  if (!file?.type.startsWith('image/')) { setStatus('That is not an image file.'); return; }
  try {
    setStatus('Loading…');
    const dataUrl = await fileToDataUrl(file);
    current = { kind: 'data', dataUrl };
    showPreview(dataUrl);
  } catch (err) {
    console.error(err);
    setStatus('Could not read that image.');
  }
}

function useUrl(url) {
  current = { kind: 'url', url };
  showPreview(url);
}

// Handles both drops and pastes: files first, then image URLs (e.g. dragged from a web page).
async function handleTransfer(dt) {
  const file = [...dt.files].find((f) => f.type.startsWith('image/'))
    ?? [...dt.items].find((i) => i.kind === 'file' && i.type.startsWith('image/'))?.getAsFile();
  if (file) { await useFile(file); return; }

  const html = dt.getData('text/html');
  const fromHtml = html && new DOMParser().parseFromString(html, 'text/html').querySelector('img')?.src;
  const text = (dt.getData('text/uri-list') || dt.getData('text/plain')).split('\n')[0].trim();
  const url = fromHtml || text;
  if (/^https?:\/\//i.test(url)) { useUrl(url); return; }

  setStatus('No image found. Try saving the image and dropping the file.');
}

drop.addEventListener('click', () => fileInput.click());
drop.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fileInput.click(); } });
fileInput.addEventListener('change', () => useFile(fileInput.files[0]));

drop.addEventListener('dragover', (e) => { e.preventDefault(); drop.classList.add('over'); });
drop.addEventListener('dragleave', () => drop.classList.remove('over'));
drop.addEventListener('drop', async (e) => {
  e.preventDefault();
  drop.classList.remove('over');
  await handleTransfer(e.dataTransfer);
});
document.addEventListener('paste', async (e) => {
  e.preventDefault();
  await handleTransfer(e.clipboardData);
});

searchBtn.addEventListener('click', async () => {
  const ids = [...enginesBox.querySelectorAll('input:checked')].map((i) => i.value);
  if (!current) return;
  if (!ids.length) { setStatus('Pick at least one search engine.'); return; }

  try {
    await chrome.storage.local.set({ selected: ids });
    if (current.kind === 'url') {
      for (const [n, id] of ids.entries()) {
        await chrome.tabs.create({ url: ENGINES[id].byUrl(current.url), active: n === 0 });
      }
    } else {
      // Local image: stash it, then let search.html submit an upload form for each engine.
      const key = `img-${Date.now()}`;
      await chrome.storage.session.set({ [key]: current.dataUrl });
      for (const [n, id] of ids.entries()) {
        await chrome.tabs.create({ url: `search.html?engine=${id}&key=${key}`, active: n === 0 });
      }
    }
    setStatus(`Opened ${ids.length} search tab${ids.length > 1 ? 's' : ''}.`);
  } catch (err) {
    console.error(err);
    setStatus('Could not open search tabs.');
  }
});
