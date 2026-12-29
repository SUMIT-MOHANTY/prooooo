/**
 * React Router Configuration
 * 
 * Defines the main application routes with React Router v6.
 * 
 * @author Frontend Team
 * @version 1.0.0
 */

import { createBrowserRouter } from 'react-router-dom';
import { Layout } from './components/Layout';
import { TaskList } from './pages/TaskList';
import { TaskForm } from './pages/TaskForm';
import { NotFound } from './pages/NotFound';

/**
 * Application routes configuration
 */
export const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      {
        index: true,
        element: <TaskList />,
      },
      {
        path: 'tasks/new',
        element: <TaskForm />,
      },
      {
        path: 'tasks/:id/edit',
        element: <TaskForm />,
      },
      {
        path: '*',
        element: <NotFound />,
      },
    ],
  },
]);

export default router;
