// Only play visible videos, saving battery and respecting motion preferences.
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const videos = [...document.querySelectorAll('video')];
const visibleVideos = new Set();
function updatePlayback() {
  for (const video of videos) {
    video.muted = true;
    if (visibleVideos.has(video) && !document.hidden && !reducedMotion.matches) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  }
}
const videoObserver = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (entry.isIntersecting) visibleVideos.add(entry.target);
    else visibleVideos.delete(entry.target);
  }
  updatePlayback();
}, { threshold:0.1 });
videos.forEach(video => videoObserver.observe(video));
document.addEventListener('visibilitychange', updatePlayback);
reducedMotion.addEventListener('change', updatePlayback);

// Keep the experience-to-photo arrow attached as the layout wraps or fonts load.
const arrowCanvas = document.querySelector('.experience-photo-arrow');
const arrowSource = document.getElementById('qahwah-experience');
const arrowTarget = document.querySelector('#qahwah-photo .polaroid');
if (arrowCanvas && arrowSource && arrowTarget) {
  const main = arrowCanvas.parentElement;
  function positionLatteArrow() {
    const bounds = main.getBoundingClientRect();
    const source = arrowSource.getBoundingClientRect();
    const target = arrowTarget.getBoundingClientRect();
    const lane = bounds.width - 5;
    const startX = Math.min(source.right - bounds.left + 12, lane - 16);
    const startY = source.top - bounds.top + source.height / 2;
    const endX = target.right - bounds.left + 9;
    const endY = target.top - bounds.top + target.height * 0.6;
    arrowCanvas.setAttribute('viewBox', `0 0 ${bounds.width} ${bounds.height}`);
    arrowCanvas.querySelector('.latte-connector').setAttribute('d',
      `M ${startX} ${startY} C ${lane} ${startY + 8}, ${lane} ${startY - 35}, ${lane} ${startY - 90} L ${lane} ${endY + 50} Q ${lane} ${endY}, ${endX} ${endY}`);
  }
  const arrowObserver = new ResizeObserver(positionLatteArrow);
  arrowObserver.observe(main);
  window.addEventListener('resize', positionLatteArrow);
  document.fonts.ready.then(positionLatteArrow);
  positionLatteArrow();
}
