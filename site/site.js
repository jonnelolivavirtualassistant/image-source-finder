// After the download starts, scroll to the install steps and highlight them.
document.getElementById('download').addEventListener('click', () => {
  const steps = document.getElementById('install');
  setTimeout(() => {
    steps.scrollIntoView({ behavior: 'smooth', block: 'start' });
    steps.classList.remove('flash');
    void steps.offsetWidth; // restart animation
    steps.classList.add('flash');
  }, 300);
});

// chrome:// links can't be opened from a web page, so offer copy-to-clipboard instead.
for (const btn of document.querySelectorAll('.copy')) {
  btn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(btn.dataset.copy);
      btn.textContent = 'Copied!';
    } catch {
      btn.textContent = 'Select & copy';
    }
    setTimeout(() => { btn.textContent = 'Copy'; }, 1500);
  });
}
