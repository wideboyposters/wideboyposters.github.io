/* =========================================================
   STATE
========================================================= */
let posters = [];
let activeIndex = 0;

/* gesture */
let touchStartX = 0;
let touchStartY = 0;

let savedScrollY = 0;

let lastTap = 0;
let suppressSwipe = false;

/* config */
const SWIPE_THRESHOLD = 50;

/* =========================================================
   ELEMENTS
========================================================= */
const previewModal = document.getElementById('previewModal');
const previewImage = document.getElementById('previewImage');

/* =========================================================
   INIT
========================================================= */
async function init() {
  try {
    const res = await fetch('./posters.json');
    posters = await res.json();
    render();
  } catch (err) {
    console.error('Failed to load posters:', err);
  }
}

init();

/* =========================================================
   RENDER GRID
========================================================= */
function render() {
  const grid = document.getElementById('productGrid');

  if (!posters.length) {
    grid.innerHTML = `<p class="text-center opacity-60">No posters found</p>`;
    return;
  }

  grid.innerHTML = posters.map((p, i) => createCard(p, i)).join('');
}

function createCard(p, index) {
  return `
    <div class="break-inside-avoid mb-0">
      <div class="bg-white p-3">
        <div class="bg-black p-2">
          <img
            src="${p.image}"
            data-index="${index}"
            class="poster cursor-pointer w-full"
            loading="lazy"
          />
        </div>
      </div>

      <div class="mt-0 bg-white text-black px-3">
        <div class="flex justify-between text-sm px-1">
          <p class="text-lg">${p.title}</p>
          <p class="text-lg font-bold">£${p.price}</p>
        </div>

        <div class="flex items-center justify-between font-semibold pt-1.5 pb-3 ml-1">
          <p class="text-purple-500">${p.print}</p>
          <p><img src="icons/cart.svg" class="w-7 h-auto"/></p>
        </div>
      </div>
    </div>
  `;
}

/* =========================================================
   MODAL CONTROL
========================================================= */
function openModal(index) {
  activeIndex = index;

  savedScrollY = window.scrollY; // capture position

  previewModal.classList.remove('hidden');
  previewModal.classList.add('show');
  document.body.classList.add('modal-open');

  updateModal();
}

function closeModal() {
  previewModal.classList.add('hidden');
  previewModal.classList.remove('show');
  document.body.classList.remove('modal-open');

  previewImage.src = '';

  window.scrollTo(0, savedScrollY); // restore position
}

/* =========================================================
   IMAGE UPDATE
========================================================= */
function updateModal() {
  const poster = posters[activeIndex];
  if (!poster) return;

  previewImage.src = poster.image;
}

/* =========================================================
   NAVIGATION
========================================================= */
function nextImage() {
  activeIndex = (activeIndex + 1) % posters.length;
  updateModal();
}

function prevImage() {
  activeIndex = (activeIndex - 1 + posters.length) % posters.length;
  updateModal();
}

/* =========================================================
   EVENTS (CLICK)
========================================================= */
document.addEventListener('click', (e) => {
  const poster = e.target.closest('.poster');
  if (poster) openModal(Number(poster.dataset.index));
});

document.getElementById('closePreview')
  .addEventListener('click', closeModal);

/* =========================================================
   KEYBOARD
========================================================= */
document.addEventListener('keydown', (e) => {
  const open = !previewModal.classList.contains('hidden');
  if (!open) return;

  switch (e.key) {
    case 'Escape':
      closeModal();
      break;
    case 'ArrowRight':
      nextImage();
      break;
    case 'ArrowLeft':
      prevImage();
      break;
  }
});

/* =========================================================
   TOUCH (SWIPE ONLY)
========================================================= */
previewModal.addEventListener('touchstart', (e) => {
  const t = e.changedTouches[0];

  touchStartX = t.clientX;
  touchStartY = t.clientY;
}, { passive: true });

previewModal.addEventListener('touchend', (e) => {
  if (suppressSwipe) return;

  const t = e.changedTouches[0];

  const dx = t.clientX - touchStartX;
  const dy = t.clientY - touchStartY;

  if (
    Math.abs(dx) < SWIPE_THRESHOLD &&
    Math.abs(dy) < SWIPE_THRESHOLD
  ) return;

  /* horizontal swipe */
  if (Math.abs(dx) > Math.abs(dy)) {
    dx < 0 ? nextImage() : prevImage();
    return;
  }

  /* vertical swipe */
if (dy > 0) {
  closeModal();   // swipe down closes
  return;
}

nextImage();       // swipe up goes next

}, { passive: true });