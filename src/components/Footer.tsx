import { Link } from 'react-router-dom';
import { useCMS } from '../context/CMSContext';

export default function Footer() {
  const { whatsappNumber } = useCMS();

  return (
    <footer className="atelier-footer">
      <div className="atelier-shell">
        <div className="footer-main">
          <div>
            <Link className="footer-wordmark" to="/">Kalyanakath</Link>
            <p>Bespoke invitations &amp; fine stationery</p>
          </div>
          <div className="footer-links">
            <h2 className="atelier-label">Explore</h2>
            <Link to="/">Home</Link>
            <Link to="/collections">Collections</Link>
            <Link to="/contact">Contact</Link>
          </div>
          <div className="footer-links">
            <h2 className="atelier-label">Get in touch</h2>
            <a href="mailto:rahulauh@outlook.com">rahulauh@outlook.com</a>
            <a href={`tel:+${whatsappNumber}`}>+{whatsappNumber}</a>
          </div>
        </div>
        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} Kalyanakath</p>
          <p>Developed by <a href="https://www.asimovx.se/" target="_blank" rel="noopener noreferrer">Asimovx Technologies AB</a></p>
        </div>
      </div>
    </footer>
  );
}
