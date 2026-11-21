import { Link } from 'react-router-dom';
import { useCMS } from '../context/CMSContext';
import { Clock, MessageCircle, Mail, Phone, Lock, Sparkles } from 'lucide-react';
import SEO from '../components/SEO';
import MaintenanceIllustration from '../components/MaintenanceIllustration';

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
    <div className="min-h-screen bg-[#faf9f8] flex flex-col justify-between text-brand-dark selection:bg-brand-gold selection:text-white relative overflow-hidden font-sans">
      <SEO 
        title="Under Maintenance" 
        description="We are currently upgrading our website to bring you an elevated bespoke invitation experience. We will be back shortly."
      />

      {/* Decorative ambient background styling */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[26vw] font-serif text-brand-dark/[0.025] select-none pointer-events-none tracking-tighter leading-none italic">
        Kalyanakath
      </div>

      <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-brand-gold/5 blur-3xl pointer-events-none"></div>
      <div className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full bg-brand-gold/5 blur-3xl pointer-events-none"></div>

      {/* Top Brand Header */}
      <header className="relative z-10 w-full pt-10 md:pt-14 px-6 text-center">
        <div className="inline-block">
          <h1 
            className="text-4xl md:text-5xl text-brand-gold leading-none hover:opacity-90 transition-opacity"
            style={{ fontFamily: "'Great Vibes', cursive" }}
          >
            Kalyanakath
          </h1>
          <p className="text-[9px] md:text-[10px] tracking-[0.4em] uppercase text-brand-dark/50 font-medium mt-2">
            Bespoke Invitations & Fine Stationery
          </p>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="relative z-10 max-w-2xl mx-auto px-6 py-6 md:py-10 text-center flex flex-col items-center animate-fade-in my-auto">
        
        {/* Luxury Maintenance & Crafting Illustration */}
        <MaintenanceIllustration className="mb-6" />

        {/* Dynamic Maintenance Heading */}
        <h2 className="text-3xl md:text-5xl lg:text-6xl font-serif text-brand-dark mb-5 tracking-tight leading-tight">
          {maintenanceTitle || "Under Maintenance"}
        </h2>

        {/* Dynamic Message */}
        <p className="text-base md:text-lg font-light tracking-wide text-brand-dark/70 mb-8 max-w-lg leading-relaxed">
          {maintenanceMessage || "We are currently curating our collections and enhancing our website to give you a more refined experience. We will be back online shortly!"}
        </p>

        {/* Estimated Time Badge (if configured) */}
        {maintenanceEstimatedTime && (
          <div className="flex items-center gap-2 text-xs text-brand-dark/80 bg-white/80 backdrop-blur-sm border border-brand-dark/10 rounded-full px-5 py-2.5 mb-8 shadow-sm font-medium">
            <Clock size={14} className="text-brand-gold shrink-0" />
            <span>Expected Return: <strong className="font-semibold text-brand-dark">{maintenanceEstimatedTime}</strong></span>
          </div>
        )}

        {/* Action Button - WhatsApp Contact */}
        {showMaintenanceWhatsApp && (
          <div className="flex flex-col sm:flex-row items-center gap-4 mt-2">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative inline-flex items-center justify-center bg-brand-dark text-white px-8 py-4 text-[11px] tracking-[0.25em] uppercase font-medium overflow-hidden transition-all duration-300 rounded shadow-md hover:shadow-lg hover:bg-brand-gold gap-3"
            >
              <MessageCircle size={16} className="text-brand-gold group-hover:text-white transition-colors" />
              <span>Contact Us on WhatsApp</span>
            </a>
          </div>
        )}

        {/* Quick Contact Links */}
        <div className="mt-10 pt-8 border-t border-brand-dark/10 w-full max-w-md flex flex-wrap justify-center items-center gap-6 text-xs text-brand-dark/60 font-light">
          <a 
            href="mailto:rahulauh@outlook.com" 
            className="flex items-center gap-2 hover:text-brand-gold transition-colors"
          >
            <Mail size={13} className="text-brand-gold" />
            <span>rahulauh@outlook.com</span>
          </a>
          <span className="text-brand-dark/20">•</span>
          <a 
            href={`tel:+${sanitizedNumber}`} 
            className="flex items-center gap-2 hover:text-brand-gold transition-colors"
          >
            <Phone size={13} className="text-brand-gold" />
            <span>+{sanitizedNumber}</span>
          </a>
        </div>

        {/* Bottom accent decorative motif */}
        <div className="flex items-center gap-2 mt-8 text-brand-gold/60">
          <span className="w-8 h-px bg-brand-gold/40"></span>
          <Sparkles size={12} />
          <span className="w-8 h-px bg-brand-gold/40"></span>
        </div>
      </main>

      {/* Discreet Footer */}
      <footer className="relative z-10 w-full py-6 px-6 border-t border-brand-dark/5 flex flex-col sm:flex-row justify-between items-center text-[10px] tracking-wider text-brand-dark/40 gap-4">
        <p>© {new Date().getFullYear()} Kalyanakath. All rights reserved.</p>
        
        {/* Discreet link for admin to log in during maintenance */}
        <Link 
          to="/signin" 
          className="inline-flex items-center gap-1.5 hover:text-brand-dark transition-colors px-3 py-1 rounded hover:bg-black/5"
          title="Sign in to Admin Dashboard"
        >
          <Lock size={11} />
          <span>Staff / Admin Access</span>
        </Link>
      </footer>
    </div>
  );
};

export default Maintenance;

