(() => {
  const video = document.getElementById("earth-spectrum-video");
  if (!video || typeof IntersectionObserver !== "function") return;

  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const observer = new IntersectionObserver(([entry]) => {
    if (entry.intersectionRatio < 0.25) return;

    observer.disconnect();
    if (reducedMotion.matches) return;

    video.play().catch(() => {
      // The native controls remain available if the browser blocks playback.
    });
  }, { threshold: 0.25 });

  observer.observe(video);
})();
