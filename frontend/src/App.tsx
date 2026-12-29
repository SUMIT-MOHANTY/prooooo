/**
 * App Root Component
 * 
 * Entry point for the Todo application.
 * Wraps the entire app with providers and renders the router.
 * 
 * @author Frontend Team
 * @version 1.0.0
 */

import { RouterProvider } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext';
import { router } from './router';

/**
 * App Component
 * 
 * Wraps the application with all necessary context providers
 * and renders the React Router v6 router.
 */
function App() {
  return (
    <ToastProvider>
      <RouterProvider router={router} />
    </ToastProvider>
  );
}

export default App;
