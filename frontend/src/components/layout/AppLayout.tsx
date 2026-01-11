import { Outlet, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import Navbar from './Navbar';
import { authService } from '../../services/authService';

export default function AppLayout() {
  const location = useLocation();
  
  // Ensure guest_mode is set when on guest routes for consistency
  useEffect(() => {
    if (location.pathname.startsWith('/guest')) {
      authService.setGuestMode(true);
    }
  }, [location.pathname]);
  
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      <main className="flex-1 px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>
    </div>
  );
}

