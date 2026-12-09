import { Link } from 'react-router-dom';
import { useCMS } from '../context/CMSContext';
import { Clock, MessageCircle, Mail, Phone, Lock, Wrench } from 'lucide-react';
import SEO from '../components/SEO';

const Maintenance = () => {
  const { 
    maintenanceTitle, 
    maintenanceMessage, 
    showMaintenanceWhatsApp, 
    maintenanceEstimatedTime,
    whatsappNumber 
  } = useCMS();

  const sanitizedNumber = whatsappNumber ? whatsappNumber.replace(/[^\d+]/g, '') : '919037061189';
  const whatsappUrl = `https://wa.me/${sanitizedNumber}?text=${encodeURIComponent("Hello Kalyanakath, I am reaching out while your website is undergoing maintenance to enquire about bespoke wedding invitations.")}`;

  return (
    <div className="maintenance-screen">
      <SEO
        title="Under Maintenance"
        description="We are currently upgrading our website to bring you an elevated bespoke invitation experience. We will be back shortly."
      />

      <header className="atelier-shell maintenance-header">
        <p className="atelier-wordmark">Kalyanakath</p>
        <p className="atelier-label">Bespoke Invitations &amp; Fine Stationery</p>
      </header>

      <main className="atelier-shell maintenance-main">
        <div className="maintenance-copy">
          <div className="maintenance-symbol" aria-hidden="true">
            <span><Wrench size={27} strokeWidth={1.65} /></span>
          </div>
          <p className="maintenance-status"><span aria-hidden="true" /> Maintenance in progress</p>
          <h1>{maintenanceTitle || "Under Maintenance"}</h1>
          <p className="maintenance-message">
            {maintenanceMessage || "We are currently curating our collections and enhancing our website to give you a more refined experience. We will be back online shortly!"}
          </p>

          {maintenanceEstimatedTime && (
            <p className="maintenance-estimate">
              <Clock size={16} aria-hidden="true" />
              <span>Expected Return: <strong>{maintenanceEstimatedTime}</strong></span>
            </p>
          )}

          {showMaintenanceWhatsApp && (
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="atelier-button">
              <MessageCircle size={17} aria-hidden="true" />
              Contact Us on WhatsApp
            </a>
          )}

          <div className="maintenance-contact">
            <a href="mailto:rahulauh@outlook.com">
              <Mail size={15} aria-hidden="true" /> rahulauh@outlook.com
            </a>
            <a href={`tel:+${sanitizedNumber}`}>
              <Phone size={15} aria-hidden="true" /> +{sanitizedNumber}
            </a>
          </div>
        </div>

      </main>

      <footer className="atelier-shell maintenance-footer">
        <p>&copy; {new Date().getFullYear()} Kalyanakath. All rights reserved.</p>
        <Link to="/signin" title="Sign in to Admin Dashboard">
          <Lock size={13} aria-hidden="true" /> Staff / Admin Access
        </Link>
      </footer>
    </div>
  );
};

export default Maintenance;
