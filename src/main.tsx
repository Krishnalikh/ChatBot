import React, { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { NhostProvider } from '@nhost/react';
import { ApolloProvider } from '@apollo/client';
import App from './App.tsx';
import { nhost } from './lib/nhost.ts';
import { apolloClient } from './lib/apollo.ts';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <NhostProvider nhost={nhost}>
      <ApolloProvider client={apolloClient}>
        <App />
      </ApolloProvider>
    </NhostProvider>
  </StrictMode>
);