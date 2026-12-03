const homePage = document.getElementById('homePage');
const interiorPages = document.getElementById('interiorPages');
const siteNav = document.getElementById('siteNav');
const projectsPage = document.getElementById('projectsPage');
const resumePage = document.getElementById('resumePage');
const viewProjectsButton = document.getElementById('viewProjectsButton');
const navButtons = Array.from(document.querySelectorAll('.nav-button'));
const navIndicator = document.querySelector('.nav-indicator');

function isVideoSource(src) {
  return /\.(mp4|webm|ogg)(\?.*)?$/i.test(src);
}

function createSlide(item) {
  const el = document.createElement(isVideoSource(item.src) ? 'video' : 'img');
  el.className = 'carousel__slide';
  if (el.tagName === 'VIDEO') {
    el.src = item.src;
    el.preload = 'metadata';
    el.playsInline = true;
    el.controls = true;
  } else {
    el.src = item.src;
    el.alt = item.alt || item.caption || 'Engineering project image';
    el.loading = 'lazy';
    // If a referenced file is missing, show a helpful message rather than a broken image.
    el.addEventListener('error', () => {
      const missing = document.createElement('div');
      missing.className = 'carousel__missing';
      missing.textContent = 'Image not found: ' + item.src;
      el.replaceWith(missing);
    });
  }
  return el;
}

function setupCarousel(carousel) {
  const track = carousel.querySelector('.carousel__track');
  const caption = carousel.querySelector('.carousel__caption');
  const progress = carousel.querySelector('.carousel__progress-bar');
  const previous = carousel.querySelector('.carousel__control--left');
  const next = carousel.querySelector('.carousel__control--right');
  const items = Array.from(carousel.querySelectorAll('.carousel__sources [data-src]'))
    .map((node) => ({
      src: node.dataset.src,
      caption: node.dataset.caption || '',
      alt: node.dataset.alt || ''
    }))
    .filter((item) => item.src);

  if (!track) return;

  if (items.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'carousel__placeholder';
    empty.innerHTML = '<span class="carousel__placeholder-icon" aria-hidden="true">▧</span><span>Project images coming soon</span>';
    track.replaceWith(empty);
    previous?.classList.add('hidden');
    next?.classList.add('hidden');
    progress?.parentElement?.classList.add('hidden');
    if (caption) caption.textContent = 'Photos, CAD screenshots, or diagrams will appear here.';
    return;
  }

  let index = 0;
  items.forEach((item) => track.appendChild(createSlide(item)));
  // A duplicate first slide enables a seamless forward loop.
  if (items.length > 1) track.appendChild(createSlide(items[0]));

  const render = (animate = true) => {
    track.style.transition = animate ? 'transform 550ms ease' : 'none';
    track.style.transform = `translateX(-${index * 100}%)`;
    if (caption) caption.textContent = items[index % items.length].caption || `Image ${index % items.length + 1} of ${items.length}`;
    if (progress) {
      progress.style.width = `${100 / items.length}%`;
      progress.style.transform = `translateX(${(index % items.length) * 100}%)`;
    }
  };

  if (items.length === 1) {
    previous?.classList.add('hidden');
    next?.classList.add('hidden');
    progress?.parentElement?.classList.add('hidden');
    render(false);
    return;
  }

  let animating = false;
  next?.addEventListener('click', () => {
    if (animating) return;
    animating = true;
    index += 1;
    render();
  });
  previous?.addEventListener('click', () => {
    if (animating) return;
    if (index === 0) {
      index = items.length;
      render(false);
      // Force layout so the next transition animates from the duplicate slide.
      track.getBoundingClientRect();
    }
    animating = true;
    index -= 1;
    render();
  });
  track.addEventListener('transitionend', (event) => {
    if (event.target !== track || event.propertyName !== 'transform') return;
    if (index === items.length) {
      index = 0;
      render(false);
    }
    animating = false;
  });
  render(false);
}

document.querySelectorAll('.project__carousel').forEach(setupCarousel);

function updateNavIndicator(activeButton) {
  if (!navIndicator || !activeButton) return;
  navIndicator.style.width = `${activeButton.offsetWidth}px`;
  navIndicator.style.left = `${activeButton.offsetLeft}px`;
}

function setPage(page) {
  const onHome = page === 'home';
  homePage.classList.toggle('hidden', !onHome);
  interiorPages.classList.toggle('hidden', onHome);
  siteNav.classList.toggle('hidden', onHome);
  projectsPage.classList.toggle('hidden', page !== 'projects');
  resumePage.classList.toggle('hidden', page !== 'resume');
  navButtons.forEach((button) => {
    button.classList.toggle('nav-button--active', button.dataset.page === page);
    button.setAttribute('aria-current', button.dataset.page === page ? 'page' : 'false');
  });
  updateNavIndicator(navButtons.find((button) => button.dataset.page === page));
  window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
}

viewProjectsButton?.addEventListener('click', () => setPage('projects'));
document.getElementById('viewResumeButton')?.addEventListener('click', () => setPage('resume'));
navButtons.forEach((button) => button.addEventListener('click', () => setPage(button.dataset.page)));
window.addEventListener('resize', () => {
  updateNavIndicator(document.querySelector('.nav-button--active'));
});
setPage('home');
