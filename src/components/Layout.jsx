import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import TopBar from './TopBar';

export default function Layout() {
  // State untuk mengontrol Sidebar Mobile (Buka/Tutup)
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-slate-950 font-sans text-slate-800 dark:text-slate-200 overflow-hidden">
      
      {/* 1. Sidebar Component */}
      {/* Props isOpen & setIsOpen dikirim agar Sidebar bisa ngontrol dirinya sendiri (responsive) */}
      <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

      {/* 2. Main Content Area (Sebelah kanan Sidebar) */}
      <div className="flex-1 flex flex-col min-w-0 transition-all duration-300 lg:ml-64">
        
        {/* 2a. TopBar Component */}
        {/* Props toggleSidebar dikirim agar tombol hamburger di TopBar bisa buka Sidebar */}
        <TopBar toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} />

        {/* 2b. Dynamic Page Content (Dashboard, Simulation, etc) */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-8 scroll-smooth bg-slate-50 dark:bg-slate-950 relative">
           <div className="max-w-7xl mx-auto pb-10">
              {/* Outlet adalah tempat React Router merender halaman yg aktif */}
              <Outlet />
           </div>
        </main>

      </div>

    </div>
  );
}