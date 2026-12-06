const footerContainer = document.getElementById('footer-container');
const isLocalPreview = ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname);

function adaptPreviewLinks(root) {
  if (!isLocalPreview) return;

  // Python's static preview serves flat pages by filename. Keep the clean GitHub Pages URLs in the HTML.
  root.querySelectorAll('a[href^="/"]').forEach(link => {
    const url = new URL(link.href);
    if (url.origin === window.location.origin && /^\/[^/.]+$/.test(url.pathname)) {
      link.href = `${url.pathname}.html${url.search}${url.hash}`;
    }
  });
}

adaptPreviewLinks(document);

fetch('/footer.html?v=3')
  .then(response => {
    if (!response.ok) {
      throw new Error(`Footer request returned ${response.status}`);
    }
    return response.text();
  })
  .then(html => {
    const footerDocument = new DOMParser().parseFromString(html, 'text/html');
    const footer = footerDocument.querySelector('footer');
    if (!footer) {
      throw new Error('The footer document is missing its footer element');
    }

    // Keep the standalone document's noindex directive out of the host page.
    footerContainer.replaceChildren(footer);
    adaptPreviewLinks(footer);
  })
  .catch(error => {
    console.error('Could not load the shared footer:', error);
  });

if (window.location.origin === 'https://gotvisor.com') {
  const measurementId = 'G-9EXKLJZ9NN';
  const trackPageView = document.currentScript.hasAttribute('data-ga-page-view');

  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', measurementId, { send_page_view: trackPageView });

  const analytics = document.createElement('script');
  analytics.async = true;
  analytics.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
  document.head.append(analytics);

  function trackDownload(event) {
    const link = event.target.closest('a[href]');
    if (!link) return;

    const url = new URL(link.href);
    if (url.origin !== 'https://apps.apple.com' || !url.pathname.endsWith('/id6744246412')) return;

    window.gtag('event', 'download_click', {
      event_category: 'CTA',
      event_label: link.href,
      CTA_location: link.dataset.location || 'contextual_app_store'
    });
  }

  document.addEventListener('click', trackDownload);
  document.addEventListener('auxclick', event => {
    if (event.button === 1) trackDownload(event);
  });
}
