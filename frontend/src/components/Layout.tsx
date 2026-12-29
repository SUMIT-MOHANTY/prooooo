/**
 * Layout Component
 * 
 * Main application layout with responsive Navbar, content area, and footer.
 * Wraps all pages with consistent structure.
 * 
 * @author Frontend Team
 * @version 1.0.0
 */

import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Toast } from './Toast';

export const Layout: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>
      <footer className="bg-white border-t border-gray-200 py-4 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-center text-sm text-gray-500">
            © {new Date().getFullYear()} Todo App. Built with React & Spring Boot.
          </p>
        </div>
      </footer>
      <Toast />
    </div>
  );
};

export default Layout;
