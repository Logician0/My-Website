import '@fontsource-variable/archivo/standard.css';
import './styles.css';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { App } from './App';

const root = document.getElementById('root')!;
const app = <BrowserRouter><App /></BrowserRouter>;
// Prerendered pages are hydrated. A query string or unknown route renders fresh.
if (root.dataset.path === location.pathname.replace(/(.)\/$/, '$1') && !location.search) hydrateRoot(root, app);
else { root.textContent = ''; createRoot(root).render(app); }
