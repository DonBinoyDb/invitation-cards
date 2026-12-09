import { useState } from 'react';
import { Link, NavLink, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCMS } from '../../context/CMSContext';
import { Package, MonitorPlay, LogOut, ArrowUpRight, Menu, X, Phone, Wrench } from 'lucide-react';
import ManageProducts from './ManageProducts';
import ManageLandingPage from './ManageLandingPage';
import ManageContact from './ManageContact';
import ManageMaintenance from './ManageMaintenance';

const AdminDashboard = () => {
  const { user, signOut } = useAuth();
  const { isMaintenanceMode } = useCMS();
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  if (!user || user.role !== 'admin') {
    return <Navigate to="/signin" replace />;
  }

  return (
    <div className="admin-workspace flex h-dvh overflow-hidden relative">
      
      {/* Mobile overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/25 backdrop-blur-[2px] z-20 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside id="admin-navigation" className={`admin-sidebar fixed lg:static inset-y-0 left-0 flex flex-col z-30 transform transition-transform duration-300 ease-in-out ${isSidebarOpen ? 'translate-x-0' : 'invisible -translate-x-full lg:visible lg:translate-x-0'}`}>
        <div className="admin-sidebar-header flex justify-between items-start">
          <div>
            <h2 className="atelier-wordmark">
              Kalyanakath
            </h2>
            <p className="atelier-label mt-2">Admin Portal</p>
          </div>
          <button 
            className="lg:hidden p-1"
            onClick={() => setIsSidebarOpen(false)}
            aria-label="Close admin navigation"
          >
            <X size={24} />
          </button>
        </div>
        
        <nav className="admin-nav flex-1" aria-label="Admin navigation">
          <NavLink to="/admin/products" className="admin-nav-item" end onClick={() => setIsSidebarOpen(false)}>
            <Package size={18} /> Manage Products
          </NavLink>
          <NavLink to="/admin/landing" className="admin-nav-item" end onClick={() => setIsSidebarOpen(false)}>
            <MonitorPlay size={18} /> Landing Page Content
          </NavLink>
          <NavLink to="/admin/contact" className="admin-nav-item" end onClick={() => setIsSidebarOpen(false)}>
            <Phone size={18} /> Contact Details
          </NavLink>
          <NavLink to="/admin/maintenance" className="admin-nav-item" end onClick={() => setIsSidebarOpen(false)}>
            <Wrench size={18} />
            <span className="flex-1">Maintenance Mode</span>
            {isMaintenanceMode && (
              <span className="text-[9px] bg-amber-400 text-black font-extrabold px-1.5 py-0.5 rounded tracking-wider uppercase ml-auto">
                ON
              </span>
            )}
          </NavLink>
        </nav>
        
        <div className="admin-account">
          <Link to="/" className="admin-nav-item admin-storefront-link">
            <ArrowUpRight size={18} /> Back to Website
          </Link>
          <div className="mb-4">
            <p className="text-xs text-gray-500 uppercase tracking-wider font-bold mb-1">Logged in as</p>
            <p className="text-sm font-semibold break-words">{user.username}</p>
          </div>
          <button 
            onClick={signOut}
            className="admin-signout flex items-center gap-2 w-full"
          >
            <LogOut size={16} /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col overflow-hidden">
        {/* Top Header */}
        <header className="admin-topbar flex items-center px-4 sm:px-6 lg:px-10 shrink-0 z-10 gap-4">
          <button 
            className="lg:hidden text-gray-600 hover:text-brand-dark p-2 -ml-2"
            onClick={() => setIsSidebarOpen(true)}
            aria-label="Open admin navigation"
            aria-controls="admin-navigation"
            aria-expanded={isSidebarOpen}
          >
            <Menu size={24} />
          </button>
          <h1 className="admin-page-title">
            {location.pathname.includes('/products') ? 'Product Management' : 
             location.pathname.includes('/landing') ? 'Landing Page CMS' : 
             location.pathname.includes('/contact') ? 'Contact Settings' : 
             location.pathname.includes('/maintenance') ? 'Maintenance Mode Settings' : 
             'Dashboard Overview'}
          </h1>

          {isMaintenanceMode && (
            <Link 
              to="/admin/maintenance" 
              className="ml-auto hidden sm:flex items-center gap-2 bg-amber-50 border border-amber-200 text-amber-800 text-xs px-3.5 py-1.5 rounded-full font-bold hover:bg-amber-100 transition-colors"
            >
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
              Maintenance Mode Active
            </Link>
          )}
        </header>
        
        {/* Scrollable Content */}
        <main className="admin-content flex-1 overflow-y-auto">
          <div className="admin-page-inner">
            <Routes>
              <Route path="/" element={<Navigate to="/admin/products" replace />} />
              <Route path="/products" element={<ManageProducts />} />
              <Route path="/landing" element={<ManageLandingPage />} />
              <Route path="/contact" element={<ManageContact />} />
              <Route path="/maintenance" element={<ManageMaintenance />} />
            </Routes>
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
