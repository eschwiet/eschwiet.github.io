(() => {
  const controls = document.querySelector('.feature-controls');
  if (!controls) return;
  const photo = document.querySelector('.feature-art');
  const image = photo.querySelector('img');
  const title = document.querySelector('.feature-title');
  const citation = document.querySelector('.feature-source a');
  const source = document.querySelector('.feature-source');
  const tail = source.lastChild;
  const count = controls.querySelector('.feature-current');
  const frames = [
    ['k2-18b.jpg', 'A temperate sub-Neptune: K2-18 b', 'An artist’s impression of the blue-hued sub-Neptune K2-18 b.', 'K2-18 b artist’s concept', 'https://science.nasa.gov/asset/webb/exoplanet-k2-18-b-illustration/', 'NASA, ESA, CSA, Joseph Olmsted (STScI)'],
    ['nitrous-oxide-worlds.jpg', 'Three worlds, one possible biosignature', 'Three illustrated worlds show how different planetary environments can produce nitrous oxide.', 'Schwieterman et al. (2022), Fig. 13', 'https://doi.org/10.3847/1538-4357/ac8cfb', 'concept artwork: Sohail Wasif'],
    ['voyager-pale-blue-dot.jpg', 'Voyager’s Pale Blue Dot', 'Earth is a tiny blue speck in the bright shaft to the right of center in a Voyager 1 photograph.', 'Voyager 1, 1990 (reprocessed 2020)', 'https://science.nasa.gov/photojournal/pale-blue-dot-revisited/', 'NASA/JPL-Caltech'],
    ['outer-habitable-zone.jpg', 'At the outer edge of the habitable zone', 'Two illustrated planets, one frozen and one with an open ocean, beside a habitable-zone diagram and modeled reflectance spectra.', 'Pidhorodetska et al. (2026), Fig. 8', 'https://doi.org/10.3847/1538-4357/ae9869', 'concept artwork: Sohail Wasif'],
    ['technosignatures.jpg', 'What technology might look like from afar', 'A hypothetical planetary system with city lights, spacecraft, and example atmospheric, optical, and radio signals.', 'Haqq-Misra et al. (2022), Fig. 1', 'https://doi.org/10.1016/j.actaastro.2022.05.040', 'concept artwork: Sohail Wasif'],
    ['pale-orange-dot-nasa.jpg', 'Early Earth as a pale orange dot', 'An artist imagines a hazy Archean Earth as a pale orange planet against a star field.', 'Archean Earth artist’s concept', 'https://astrobiology.nasa.gov/news/early-earth-warm-or-cold/', 'NASA Goddard / Francis Reddy'],
    ['trappist.jpg', 'Seven rocky worlds around a red star', 'An artist’s concept of the TRAPPIST-1 system.', 'TRAPPIST-1 artist’s concept', 'https://science.nasa.gov/asset/webb/trappist-1-system-artists-concept/', 'NASA, ESA, CSA, Joseph Olmsted (STScI)'],
  ];
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const canHover = matchMedia("(hover: hover)");
  const feature = photo.closest(".feature");
  const motionButton = controls.querySelector("[data-motion]");
  const status = feature.querySelector("[data-feature-status]");
  const dwell = 3000, manualDwell = 10000;
  let current = 0, target = 0, serial = 0, timer, hovered = false, keyboardFocus = false;
  let nextAt = Date.now() + dwell;
  let stopped = false;
  const blocked = () => stopped || motion.matches || hovered || keyboardFocus || document.hidden;
  function sync() {
    clearTimeout(timer);
    motionButton.hidden = motion.matches;
    const label = stopped ? "Play" : "Pause";
    motionButton.textContent = label;
    motionButton.setAttribute("aria-label", label + " automatic slideshow rotation");
    if (!blocked()) timer = setTimeout(() => change(1, false), Math.max(0, nextAt - Date.now()));
  }
  async function change(delta, manual) {
    clearTimeout(timer);
    if (manual) nextAt = Date.now() + manualDwell;
    target = (target + delta + frames.length) % frames.length;
    const desired = target, ticket = ++serial;
    const [file, name, alt, reference, href, credit] = frames[desired];
    const loaded = new Image();
    loaded.src = "assets/" + file;
    try { await loaded.decode(); }
    catch { if (ticket === serial) { target = current; nextAt = Date.now() + dwell; sync(); } return; }
    if (ticket !== serial) return;
    if (!manual && blocked()) { target = current; sync(); return; }
    const old = image.cloneNode(false);
    old.className = "feature-outgoing";
    old.alt = "";
    old.setAttribute("aria-hidden", "true");
    if (!motion.matches && typeof old.animate === "function") {
      photo.querySelector(".feature-outgoing")?.remove();
      photo.append(old);
      old.animate([{opacity:1},{opacity:0}], {duration:620,easing:"ease-in-out"}).finished.catch(() => {}).finally(() => old.remove());
    }
    current = desired;
    photo.href = loaded.src;
    image.src = loaded.src;
    image.alt = alt;
    photo.setAttribute("aria-label", "View full image: " + name);
    title.textContent = name;
    citation.href = href;
    citation.textContent = reference;
    tail.nodeValue = " · " + credit;
    count.textContent = (current + 1) + " of " + frames.length;
    if (manual && status) status.textContent = "Image " + count.textContent + ": " + name;
    if (!manual) nextAt = Date.now() + dwell;
    sync();
  }
  controls.querySelector("[data-prev]").addEventListener("click", () => change(-1,true));
  controls.querySelector("[data-next]").addEventListener("click", () => change(1,true));
  controls.addEventListener("keydown", e => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    keyboardFocus = true;
    change(e.key === "ArrowLeft" ? -1 : 1,true);
  });
  motionButton.addEventListener("click", () => {
    stopped = !stopped;
    if (!stopped) nextAt = Date.now() + dwell;
    status.textContent = stopped ? "Automatic rotation stopped." : "Automatic rotation resumes when you leave the controls.";
    sync();
  });
  // Hover the image or caption to examine it; a pointer resting on an arrow
  // does not block the requested 10-second return to automatic rotation.
  const figure = photo.closest("figure");
  figure.addEventListener("pointerenter", () => { if (canHover.matches) { hovered = true; sync(); } });
  figure.addEventListener("pointerleave", () => { hovered = false; sync(); });
  feature.addEventListener("pointerdown", () => { keyboardFocus = false; sync(); });
  feature.addEventListener("focusin", e => { keyboardFocus = e.target.matches(":focus-visible"); sync(); });
  feature.addEventListener("focusout", e => { if (!feature.contains(e.relatedTarget)) { keyboardFocus = false; sync(); } });
  motion.addEventListener("change", () => { if (motion.matches) {
    photo.querySelector(".feature-outgoing")?.remove();
  } else { nextAt = Date.now() + dwell; } sync(); });
  document.addEventListener("visibilitychange", sync);
  controls.hidden = false;
  sync();
})();
