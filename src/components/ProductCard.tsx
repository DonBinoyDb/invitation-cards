import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';

interface ProductCardProps {
  id: string;
  title: string;
  price: number;
  image: string;
  category: string;
}

const currency = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
  minimumFractionDigits: 0,
});

export default function ProductCard({ id, title, price, image, category }: ProductCardProps) {
  return (
    <Link to={`/card/${id}`} className="invitation-card">
      <div className="invitation-photo">
        <img src={image} alt="" loading="lazy" decoding="async" />
        <span className="invitation-arrow" aria-hidden="true"><ArrowUpRight size={19} /></span>
      </div>
      <div className="invitation-caption">
        <p className="atelier-label">{category}</p>
        <h3>{title}</h3>
        <p className="invitation-price">{currency.format(price)}</p>
      </div>
    </Link>
  );
}
