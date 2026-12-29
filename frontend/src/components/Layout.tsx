/**
 * Layout Component
 * 
 * Main application layout with responsive Navbar, content area, and footer.
 * Uses the design system CSS classes for consistent styling.
 * Wraps all pages with consistent structure.
 * 
 * @author Frontend Team
 * @version 2.0.0
 */

import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Toast } from './Toast';

export const Layout: React.FC = () => {
  return (
    <div className="layout">
      {/* Navigation */}
      <Navbar />
      
      {/* Main Content Area */}
      <main className="layout__main">
        <div className="container layout__content">
          <Outlet />
        </div>
      </main>
      
      {/* Footer */}
      <footer className="layout__footer">
        <div className="container">
          <p className="layout__footer-text">
            © {new Date().getFullYear()} Todo App. Built with React & Spring Boot.
          </p>
        </div>
      </footer>
      
      {/* Toast Notifications */}
      <Toast />
    </div>
  );
};

export default Layout;
