import { startTransition, StrictMode } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { HydratedRouter } from 'react-router/dom';

startTransition(() => {
  hydrateRoot(document, <StrictMode><HydratedRouter /></StrictMode>, {
    onRecoverableError(error) { console.error('The page recovered from a rendering error.', error); },
  });
});
