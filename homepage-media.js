const demoLoaders = new WeakMap();
const demoPreloader = 'IntersectionObserver' in window
  ? new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        demoLoaders.get(entry.target)();
        demoPreloader.unobserve(entry.target);
      });
    }, { rootMargin: '400px 0px' })
  : null;

document.querySelectorAll('.gif-player').forEach(player => {
  const trigger = player.querySelector('.gif-trigger');
  const duration = Number(player.dataset.duration);
  let gifRequest;
  let active = false;

  function loadGif() {
    if (!gifRequest) {
      gifRequest = fetch(player.dataset.gif)
        .then(response => {
          if (!response.ok) throw new Error(`Demo request returned ${response.status}`);
          return response.blob();
        })
        .catch(error => {
          gifRequest = undefined;
          throw error;
        });
    }
    return gifRequest;
  }

  // A failed prefetch can be retried when someone plays the demo.
  demoLoaders.set(player, () => loadGif().catch(() => {}));
  demoPreloader?.observe(player);

  trigger.addEventListener('click', async () => {
    if (active) return;
    active = true;
    trigger.setAttribute('aria-busy', 'true');

    let objectUrl;
    const animation = new Image();
    animation.className = 'demo-animation';
    animation.alt = '';

    function reset() {
      player.classList.remove('is-playing');
      trigger.removeAttribute('aria-busy');
      animation.remove();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      active = false;
    }

    try {
      // A fresh image URL restarts playback even when the bytes are cached.
      objectUrl = URL.createObjectURL(await loadGif());
      animation.src = objectUrl;
      await animation.decode();
      player.append(animation);
      player.classList.add('is-playing');
      trigger.removeAttribute('aria-busy');

      // Start the viewing time after the loaded animation reaches the screen.
      requestAnimationFrame(() => {
        requestAnimationFrame(() => setTimeout(reset, duration));
      });
    } catch (error) {
      gifRequest = undefined;
      reset();
      console.warn('Could not play the Visor demo:', error);
    }
  });
});

if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.remove('is-pending');
      entry.target.classList.add('is-visible');
      revealObserver.unobserve(entry.target);
    });
  }, { threshold: 0.2 });

  document.querySelectorAll('.reveal').forEach(section => {
    if (section.getBoundingClientRect().top < window.innerHeight) return;
    revealObserver.observe(section);
    section.classList.add('is-pending');
  });
}
