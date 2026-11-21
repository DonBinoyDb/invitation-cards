import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation, Link } from 'react-router-dom';
import ScrollToTop from './components/ScrollToTop';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import ProductDetail from './pages/ProductDetail';
import Collections from './pages/Collections';
import Contact from './pages/Contact';
import SignIn from './pages/SignIn';
import AdminDashboard from './pages/Admin/AdminDashboard';
import NotFound from './pages/NotFound';
import Maintenance from './pages/Maintenance';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ProductProvider } from './context/ProductContext';
import { CMSProvider, useCMS } from './context/CMSContext';
import { AlertTriangle, Wrench, ExternalLink, Sparkles, X } from 'lucide-react';

function AppRoutes() {
  const { isMaintenanceMode, vipAccessKey, isVipEffectivelyActive } = useCMS();
  const { user } = useAuth();
  const location = useLocation();

  const [hasVipSession, setHasVipSession] = useState<boolean>(() => {
    return sessionStorage.getItem('kalyanakath_vip_access') === 'true' || 
           localStorage.getItem('kalyanakath_vip_access') === 'true';
  });

  // Check URL query parameters for VIP Emergency Access key
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const keyInUrl = params.get('vip') || params.get('access') || params.get('token');
    
    // Only authenticate if the emergency VIP feature is actively enabled
    if (keyInUrl && isVipEffectivelyActive && vipAccessKey) {
      if (keyInUrl.trim().toLowerCase() === vipAccessKey.trim().toLowerCase()) {
        sessionStorage.setItem('kalyanakath_vip_access', 'true');
        localStorage.setItem('kalyanakath_vip_access', 'true');
        setHasVipSession(true);
      }
    }
  }, [location.search, isVipEffectivelyActive, vipAccessKey]);

  // When VIP access is disabled or expires in the admin panel, immediately revoke all customer sessions
  useEffect(() => {
    if (!isVipEffectivelyActive) {
      sessionStorage.removeItem('kalyanakath_vip_access');
      localStorage.removeItem('kalyanakath_vip_access');
      setHasVipSession(false);
    }
  }, [isVipEffectivelyActive]);

  const isAdminRoute = location.pathname.startsWith('/admin') || location.pathname === '/signin';
  const isMaintenanceRoute = location.pathname === '/maintenance';

  // Admin routes and SignIn are ALWAYS accessible
  if (isAdminRoute) {
    return (
      <Routes>
        <Route path="/signin" element={<SignIn />} />
        <Route path="/admin/*" element={<AdminDashboard />} />
      </Routes>
    );
  }

  // Explicit /maintenance route can always be previewed
  if (isMaintenanceRoute) {
    return <Maintenance />;
  }

  // When Maintenance Mode is active:
  if (isMaintenanceMode) {
    // 1. Authenticated admin is viewing the site: show normal pages with a sticky top alert banner
    if (user && user.role === 'admin') {
      return (
        <div className="flex flex-col min-h-screen">
          <div className="bg-amber-500 text-black px-4 py-2 text-xs font-bold tracking-wider flex flex-wrap items-center justify-between z-50 sticky top-0 shadow-md gap-2">
            <div className="flex items-center gap-2">
              <AlertTriangle size={16} className="text-black shrink-0" />
              <span>MAINTENANCE MODE IS ON &mdash; Regular visitors are seeing the Under Maintenance page.</span>
            </div>
            <div className="flex items-center gap-3">
              <Link 
                to="/maintenance" 
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 underline hover:text-black/70 text-[11px]"
              >
                Preview Maintenance Screen <ExternalLink size={12} />
              </Link>
              <span className="opacity-40">|</span>
              <Link 
                to="/admin/maintenance" 
                className="bg-black text-white px-3 py-1 rounded text-[10px] hover:bg-neutral-800 uppercase tracking-widest font-semibold transition-colors flex items-center gap-1.5"
              >
                <Wrench size={12} />
                Manage Mode
              </Link>
            </div>
          </div>
          <Navbar />
          <main className="flex-grow">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/collections" element={<Collections />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/card/:id" element={<ProductDetail />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </main>
          <Footer />
        </div>
      );
    }

    // 2. Emergency VIP Customer with Special Access Link (ONLY while link is enabled & not expired)
    if (hasVipSession && isVipEffectivelyActive) {
      return (
        <div className="flex flex-col min-h-screen">
          <div className="bg-[#1a1a1a] text-white border-b border-brand-gold/40 px-4 py-2 text-xs tracking-wider flex items-center justify-between z-50 sticky top-0 shadow-lg">
            <div className="flex items-center gap-2">
              <Sparkles size={14} className="text-brand-gold shrink-0 animate-pulse" />
              <span className="font-serif tracking-widest uppercase text-brand-gold font-bold">Exclusive Private Access</span>
              <span className="hidden sm:inline text-white/70">&mdash; You are viewing our collections via private customer link.</span>
            </div>
            <button 
              onClick={() => {
                sessionStorage.removeItem('kalyanakath_vip_access');
                localStorage.removeItem('kalyanakath_vip_access');
                setHasVipSession(false);
                window.location.href = '/';
              }}
              className="text-[10px] text-white/60 hover:text-white uppercase tracking-widest border border-white/20 hover:border-white px-2 py-0.5 rounded transition-colors flex items-center gap-1"
              title="Exit VIP Preview"
            >
              <X size={11} />
              <span>Exit Preview</span>
            </button>
          </div>
          <Navbar />
          <main className="flex-grow">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/collections" element={<Collections />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/card/:id" element={<ProductDetail />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </main>
          <Footer />
        </div>
      );
    }

    // 3. Regular public visitors (or visitors with disabled/expired link) see ONLY the maintenance page
    return <Maintenance />;
  }

  // Normal mode (maintenance is OFF)
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-grow">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/collections" element={<Collections />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/card/:id" element={<ProductDetail />} />
          <Route path="/signin" element={<SignIn />} />
          <Route path="/admin/*" element={<AdminDashboard />} />
          <Route path="/maintenance" element={<Maintenance />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <ProductProvider>
        <CMSProvider>
          <Router>
            <ScrollToTop />
            <AppRoutes />
          </Router>
        </CMSProvider>
      </ProductProvider>
    </AuthProvider>
  );
}

export default App;
