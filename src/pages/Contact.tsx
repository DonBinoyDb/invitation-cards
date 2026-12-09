import { useState } from 'react';
import { useCMS } from '../context/CMSContext';
import { Copy, Check } from 'lucide-react';
import SEO from '../components/SEO';

const Contact = () => {
  const { whatsappNumber } = useCMS();
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const handleCopy = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleWhatsAppSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const { name, email, message } = formData;
    const text = `Hi, I am ${name}${email ? ` (${email})` : ''}.\n\n${message}`;
    const sanitizedNumber = whatsappNumber.replace(/[^\d+]/g, '');
    const whatsappUrl = `https://wa.me/${sanitizedNumber}?text=${encodeURIComponent(text)}`;
    window.open(whatsappUrl, '_blank');
  };

  return (
    <div className="atelier-page enquiry-page">
      <SEO
        title="Contact Us for Custom Invitations"
        description="Get in touch with Kalyanakath to discuss your custom wedding invitations, bulk orders, and luxury bespoke stationery needs."
        keywords="contact Kalyanakath, custom invitation inquiry, order wedding cards, bespoke stationery consultation, luxury wedding card designer contact"
      />
      <div className="atelier-shell">
        <div className="atelier-page-heading">
          <p className="atelier-label">Contact</p>
          <h1 className="atelier-page-title">Tell us about your day.</h1>
        </div>

        <div className="enquiry-layout">
          <div>
            <h2 className="text-4xl font-serif mb-5 font-medium">Get In Touch</h2>
            <p className="font-light leading-relaxed mb-12 text-brand-dark/70">
              Ask us about a design, paper finishes, or a bespoke order.
            </p>

            <div className="space-y-8">
              <div>
                <h3 className="text-[10px] tracking-[0.2em] uppercase font-semibold mb-2">Email</h3>
                <div className="flex items-center gap-3">
                  <a href="mailto:rahulauh@outlook.com" className="font-light hover:text-brand-gold transition-colors">rahulauh@outlook.com</a>
                  <button onClick={() => handleCopy('rahulauh@outlook.com', 'email')} className="text-brand-dark/50 hover:text-brand-dark transition-colors" title="Copy Email">
                    {copiedField === 'email' ? <Check size={14} className="text-green-500" /> : <Copy size={14} />}
                  </button>
                </div>
              </div>
              <div>
                <h3 className="text-[10px] tracking-[0.2em] uppercase font-semibold mb-2">Phone</h3>
                <div className="flex items-center gap-3">
                  <a href={`tel:+${whatsappNumber}`} className="font-light hover:text-brand-gold transition-colors">+{whatsappNumber}</a>
                  <button onClick={() => handleCopy(`+${whatsappNumber}`, 'phone')} className="text-brand-dark/50 hover:text-brand-dark transition-colors" title="Copy Phone">
                    {copiedField === 'phone' ? <Check size={14} className="text-green-500" /> : <Copy size={14} />}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div>
            <form className="atelier-panel space-y-7" onSubmit={handleWhatsAppSubmit}>
              <div>
                <label className="block text-[10px] tracking-[0.2em] uppercase font-semibold mb-2" htmlFor="enquiry-name">Name</label>
                <input
                  id="enquiry-name" type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  required
                  className="w-full border-b border-brand-dark/20 bg-transparent py-2 focus:outline-none focus:border-brand-gold transition-colors"
                  placeholder="Your Name"
                />
              </div>
              <div>
                <label className="block text-[10px] tracking-[0.2em] uppercase font-semibold mb-2" htmlFor="enquiry-email">Email</label>
                <input
                  id="enquiry-email" type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  className="w-full border-b border-brand-dark/20 bg-transparent py-2 focus:outline-none focus:border-brand-gold transition-colors"
                  placeholder="Your Email"
                />
              </div>
              <div>
                <label className="block text-[10px] tracking-[0.2em] uppercase font-semibold mb-2" htmlFor="enquiry-message">Message</label>
                <textarea
                  id="enquiry-message" rows={4}
                  value={formData.message}
                  onChange={(e) => setFormData({...formData, message: e.target.value})}
                  required
                  className="w-full border-b border-brand-dark/20 bg-transparent py-2 focus:outline-none focus:border-brand-gold transition-colors resize-none"
                  placeholder="How can we help you?"
                ></textarea>
              </div>
              <button type="submit" className="atelier-button">
                Send Message on WhatsApp
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
