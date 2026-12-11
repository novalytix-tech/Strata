import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { MotionConfig } from 'framer-motion';
import App from './App';
import '@fontsource-variable/inter';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/500.css';
import './styles.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* reducedMotion="user" honours the OS "reduce motion" setting everywhere */}
    <MotionConfig reducedMotion="user"><App /></MotionConfig>
  </StrictMode>,
);
