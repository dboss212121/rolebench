/**
 * RoleBench Hash Router & App Bootstrap
 * Supports:
 *  - #/seeker (default standalone Job Seeker Discovery Lab)
 *  - #/admin  (Employer Studio / Assessment Builder & Telemetry)
 *  - #/take?cfg=... (Candidate Assessment & Workday Simulator)
 */

import { mountSeekerView } from './views/seekerView.js';
import { mountAdminView } from './views/adminView.js';
import { mountCandidateView } from './views/candidateView.js';

let activeCleanup = null;

function parseHashRoute() {
  const raw = window.location.hash || '#/seeker';
  const cleaned = raw.replace(/^#\/?/, '');
  const [pathPart, queryPart = ''] = cleaned.split('?');
  const route = ['seeker', 'admin', 'take'].includes(pathPart) ? pathPart : 'seeker';
  const params = {};
  if (queryPart) {
    const usp = new URLSearchParams(queryPart);
    for (const [k, v] of usp.entries()) {
      params[k] = v;
    }
  }
  return { route, params };
}

function updateChrome(route) {
  document.body.dataset.mode = route;

  const subMap = {
    seeker: 'Career Discovery Lab',
    admin: 'Employer Studio',
    take: 'Candidate Workday Sim',
  };
  const ctxMap = {
    seeker: 'Standalone discovery',
    admin: 'Builder & telemetry',
    take: 'Live tracked simulation',
  };

  const subEl = document.getElementById('brand-sub');
  const ctxEl = document.getElementById('header-context-text');
  if (subEl) subEl.textContent = subMap[route] || 'RoleBench';
  if (ctxEl) ctxEl.textContent = ctxMap[route] || '';

  document.querySelectorAll('.mode-tab').forEach((el) => {
    const isMatch = el.dataset.route === route;
    el.classList.toggle('is-active', isMatch);
    if (isMatch) el.setAttribute('aria-current', 'page');
    else el.removeAttribute('aria-current');
  });
}

function renderRoute() {
  const appRoot = document.getElementById('app');
  if (!appRoot) return;

  if (typeof activeCleanup === 'function') {
    activeCleanup();
    activeCleanup = null;
  }

  const { route, params } = parseHashRoute();
  if (!window.location.hash) {
    window.history.replaceState(null, '', '#/seeker');
  }
  updateChrome(route);
  appRoot.innerHTML = '';

  if (route === 'admin') {
    activeCleanup = mountAdminView(appRoot, params);
  } else if (route === 'take') {
    activeCleanup = mountCandidateView(appRoot, params);
  } else {
    activeCleanup = mountSeekerView(appRoot, params);
  }
}

window.addEventListener('hashchange', renderRoute);
renderRoute();
