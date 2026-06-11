// ─────────────────────────────────────────────────────────────
// Portfolio Cloud Pipeline — script.js
// Fetches live visitor count from Azure Function and animates
// the counter on page load.
//
// TO DEPLOY:
//   1. Publish PortfolioApi.cs to Azure Functions
//   2. Set AZURE_FUNCTION_URL in your environment or replace
//      the value below with your deployed function URL.
//      e.g. https://your-app.azurewebsites.net/api/GetVisitorCount
// ─────────────────────────────────────────────────────────────

const AZURE_FUNCTION_URL = window.AZURE_FUNCTION_URL
  || 'https://your-app.azurewebsites.net/api/GetVisitorCount';

window.addEventListener('DOMContentLoaded', () => {
  fetchVisitorCount();
});

async function fetchVisitorCount() {
  const counterEl = document.getElementById('counter');
  if (!counterEl) return;

  try {
    const response = await fetch(AZURE_FUNCTION_URL);

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    const views = data.views ?? data.count ?? 0;

    animateCounter(counterEl, views);

  } catch (error) {
    console.error('Could not reach Azure Function:', error);
    counterEl.textContent = '—';
    counterEl.title = 'Live data unavailable — deploy Azure Function to enable.';
  }
}

// Smoothly ticks up from 0 to the real database value
function animateCounter(el, target) {
  if (!target || target <= 0) {
    el.textContent = '0';
    return;
  }

  const duration  = 1200;
  const stepTime  = Math.max(Math.floor(duration / target), 20);
  let   current   = 0;

  const timer = setInterval(() => {
    current++;
    el.textContent = current.toLocaleString();

    if (current >= target) {
      clearInterval(timer);
      el.textContent = target.toLocaleString();
    }
  }, stepTime);
}
