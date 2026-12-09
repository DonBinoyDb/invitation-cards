import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const { user, signOut } = useAuth();
  const closeMenu = () => setIsOpen(false);

  return (
    <header className="atelier-header">
      <nav className="atelier-shell atelier-nav" aria-label="Main navigation">
        <Link to="/" className="atelier-wordmark" onClick={closeMenu}>Kalyanakath</Link>
        <div className={`atelier-nav-links ${isOpen ? 'is-open' : ''}`} id="storefront-navigation">
          <NavLink to="/collections" onClick={closeMenu}>Collections</NavLink>
          <NavLink to="/contact" onClick={closeMenu}>Contact</NavLink>
          {user?.role === 'admin' && <NavLink to="/admin" onClick={closeMenu}>Admin portal</NavLink>}
          {user && <button type="button" onClick={() => { signOut(); closeMenu(); }}>Sign out</button>}
        </div>
        <Link to="/contact" className="atelier-nav-cta">Make an enquiry <ArrowUpRight size={15} /></Link>
        <button type="button" className="atelier-menu" aria-label={isOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={isOpen} aria-controls="storefront-navigation" onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </nav>
    </header>
  );
}
