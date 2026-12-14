(() => {
  const video = document.getElementById("earth-spectrum-video");
  if (!video) return;

  const phoneLayout = matchMedia("(max-width: 48rem)");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const figure = video.closest(".earth-motion");
  const preview = figure.querySelector(".earth-video-preview");
  const actions = figure.querySelector(".earth-video-actions");
  const playbackButton = actions.querySelector("button");
  let hasPlayed = false;

  function updateControls() {
    video.controls = !phoneLayout.matches;
    actions.hidden = !phoneLayout.matches;
    preview.hidden = !phoneLayout.matches || hasPlayed;
    playbackButton.textContent = video.paused ? "Play animation" : "Pause animation";
  }

  playbackButton.addEventListener("click", () => {
    if (video.paused) {
      video.play().catch(updateControls);
    } else {
      video.pause();
    }
  });
  video.addEventListener("play", updateControls);
  video.addEventListener("pause", updateControls);
  video.addEventListener("playing", () => {
    hasPlayed = true;
    updateControls();
  }, { once: true });
  phoneLayout.addEventListener("change", updateControls);
  updateControls();

  if (typeof IntersectionObserver !== "function" || reducedMotion.matches) return;

  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting || entry.intersectionRatio < 0.25) return;

    observer.disconnect();
    if (!reducedMotion.matches && video.paused && video.currentTime === 0) {
      video.play().catch(updateControls);
    }
  }, { threshold: 0.25 });

  video.addEventListener("play", () => observer.disconnect(), { once: true });
  observer.observe(video);
})();
