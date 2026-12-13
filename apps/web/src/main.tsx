import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import { mulaiTema } from './tema';
import App from './App';

mulaiTema();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
