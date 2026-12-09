import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { useProducts } from '../context/ProductContext';
import { useCMS } from '../context/CMSContext';
import SEO from '../components/SEO';

const collectionFilters = ['Featured', 'Classic', 'Modern', 'Minimal'];
const arrivalFilters = ['All', 'Floral', 'Geometric'];

function FilterTabs({ options, active, onSelect }: {
  options: string[];
  active: string;
  onSelect: (value: string) => void;
}) {
  return (
    <div className="filter-tabs">
      {options.map(option => (
        <button key={option} type="button" aria-pressed={active === option} onClick={() => onSelect(option)}>
          {option}
        </button>
      ))}
    </div>
  );
}

export default function Home() {
  const { productsList, isLoading } = useProducts();
  const { heroHeading, heroSubtext, ourCollectionIds, newArrivalIds } = useCMS();
  const [collectionFilter, setCollectionFilter] = useState('Featured');
  const [arrivalsFilter, setArrivalsFilter] = useState('All');
  const products = productsList.filter(product => !product.hidden);
  const tagged = (tag: string) => products.filter(product => product.details?.tags?.includes(tag));
  const curated = (ids: string[], tag: string) => [
    ...new Set([...ids.map(id => products.find(product => product.id === id)), ...tagged(tag)]),
  ].filter(product => product !== undefined);
  const featured = curated(ourCollectionIds, 'Featured');
  const arrivals = curated(newArrivalIds, 'New Arrival');
  const displayedCollection = collectionFilter === 'Featured'
    ? (featured.length ? featured : products.slice(0, 4))
    : tagged(collectionFilter).slice(0, 4);
  const displayedArrivals = arrivalsFilter === 'All'
    ? (arrivals.length ? arrivals : products.slice(4, 12))
    : tagged(arrivalsFilter).slice(0, 8);
  const heading = heroHeading.replace(/\\n/g, '\n').trim();
  const isDefaultHeading = heading.toLowerCase() === 'invitations\ncrafted';

  return (
    <div className="storefront-home">
      <SEO title="Luxury Bespoke Wedding Invitations" description="Discover Kalyanakath’s bespoke wedding invitations, fine stationery, and custom card designs." />

      <section className="atelier-hero atelier-shell">
        <div className="hero-copy">
          <p className="atelier-label hero-eyebrow">Wedding invitations &amp; fine stationery</p>
          <h1>{isDefaultHeading ? <>Every wedding begins<br className="hero-break" /> with <em>an invitation.</em></> : heading}</h1>
          <p className="hero-description">{heroSubtext.startsWith('Discover bespoke invitation suites that perfectly mirror')
            ? 'Discover wedding stationery and make it your own with bespoke design, paper, and finishing details.'
            : heroSubtext}</p>
          <div className="hero-actions">
            <Link to="/collections" className="atelier-button">Browse invitations <ArrowRight size={16} /></Link>
            <Link to="/contact" className="atelier-link">Discuss a bespoke design</Link>
          </div>
        </div>
        <div className="hero-gallery">
          <figure>
            <img src="/images/BLUSH GARDEN/1.jpg" alt="Blush floral wedding invitation with a sage envelope" />
            <figcaption>Blush Garden</figcaption>
          </figure>
          <figure>
            <img src="/images/GOLDEN WREATH COLLECTION/1.jpg" alt="Ivory wedding invitation suite with a botanical wreath and gold lettering" fetchPriority="high" />
            <figcaption>Golden Wreath</figcaption>
          </figure>
          <figure>
            <img src="/images/Florals and Vellum/1.jpg" alt="Two vellum-wrapped wedding invitations with floral bands" />
            <figcaption>Florals &amp; Vellum</figcaption>
          </figure>
        </div>
      </section>

      <section id="collections" className="atelier-shell editorial-section gallery-feature">
        <div className="section-heading">
          <div>
            <p className="atelier-label">The collection</p>
            <h2>Invitation <em>collections</em></h2>
          </div>
          <FilterTabs options={collectionFilters} active={collectionFilter} onSelect={setCollectionFilter} />
          <Link to="/collections" className="atelier-link">View all designs <ArrowRight size={16} /></Link>
        </div>
        {isLoading ? <p role="status" className="collection-status">Loading invitations…</p> : (
          displayedCollection.length ? <div className="editorial-grid">
            {displayedCollection.map(product => <ProductCard key={product.id} {...product} />)}
          </div> : <p role="status" className="collection-status">No invitations available in this style.</p>
        )}
      </section>

      <section className="studio-story">
        <div className="studio-story-inner">
          <img src="/images/Florals and green/1.jpg" alt="Botanical wedding stationery with delicate gold lettering" loading="lazy" />
          <div>
            <p className="atelier-label">Bespoke design</p>
            <h2>Your day, <em>your design.</em></h2>
            <p>Tell us about your celebration. We’ll help you choose a design, paper, and finishing details that feel right for the occasion.</p>
            <Link to="/contact" className="atelier-link">Discuss your invitations <ArrowRight size={17} /></Link>
          </div>
        </div>
      </section>

      <section className="atelier-shell editorial-section">
        <div className="section-heading">
          <div>
            <h2>New <em>arrivals</em></h2>
          </div>
          <FilterTabs options={arrivalFilters} active={arrivalsFilter} onSelect={setArrivalsFilter} />
          <Link to="/collections" className="atelier-link">Browse the collection <ArrowRight size={16} /></Link>
        </div>
        {isLoading ? <p role="status" className="collection-status">Loading invitations…</p> : (
          displayedArrivals.length ? <div className="editorial-grid">
            {displayedArrivals.map(product => <ProductCard key={product.id} {...product} />)}
          </div> : <p role="status" className="collection-status">No new arrivals available in this style.</p>
        )}
      </section>
    </div>
  );
}
