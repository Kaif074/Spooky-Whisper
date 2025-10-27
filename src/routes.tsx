import SpookyWhisper from './pages/SpookyWhisper';
import type { ReactNode } from 'react';

interface RouteConfig {
  name: string;
  path: string;
  element: ReactNode;
  visible?: boolean;
}

const routes: RouteConfig[] = [
  {
    name: 'Spooky Whisper',
    path: '/',
    element: <SpookyWhisper />
  }
];

export default routes;