import React from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import { AppShell } from './App';

export { PAGES, metaFor, urlFor } from './lib/seo';

export const render = (path: string) =>
  renderToString(
    <StaticRouter basename="/refersleet" location={`/refersleet${path}`}>
      <AppShell />
    </StaticRouter>,
  );
