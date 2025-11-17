/**
 * Photo Album Application
 * Main entry point for the application
 */

import './styles/global.css';

/**
 * Initialize the application
 * Sets up DOM, services, and event listeners
 */
function init() {
  const app = document.getElementById('app');

  if (!app) {
    // eslint-disable-next-line no-console
    console.error('Root element #app not found');
    return;
  }

  // Create initial UI structure
  const header = document.createElement('header');
  header.className = 'app-header';
  header.innerHTML = '<h1>Photo Albums</h1>';

  const main = document.createElement('main');
  main.id = 'main-content';
  main.className = 'app-main';

  app.appendChild(header);
  app.appendChild(main);

  // eslint-disable-next-line no-console
  console.info('Application initialized');
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
