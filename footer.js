const footerContainer = document.getElementById('footer-container');

fetch('footer.html')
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
  })
  .catch(error => {
    console.error('Could not load the shared footer:', error);
  });
