import { useState, useMemo, useEffect } from 'react';
import ProductCard from '../components/ProductCard';
import { useProducts } from '../context/ProductContext';
import { ChevronLeft, ChevronRight, Search } from 'lucide-react';
import SEO from '../components/SEO';

const ITEMS_PER_PAGE = 12;

const Collections = () => {
  const { productsList, categories } = useProducts();
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All Categories');

  // Filter products based on search, category, and visibility
  const filteredProducts = useMemo(() => {
    return productsList.filter((product) => {
      if (product.hidden) return false;

      const matchesSearch = product.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            product.description.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesCategory = selectedCategory === 'All Categories' || product.category === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [productsList, searchQuery, selectedCategory]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / ITEMS_PER_PAGE));

  const currentProducts = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredProducts.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredProducts, currentPage]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedCategory]);

  // Ensure page always starts at top when loaded
  useEffect(() => {
    window.scrollTo(0, 0);
    // Safari/Mobile fallback
    setTimeout(() => {
      window.scrollTo(0, 0);
    }, 50);
  }, []);

  const activeCategories = categories.filter(c => productsList.some(p => p.category === c && !p.hidden));
  const displayCategories = ['All Categories', ...activeCategories];

  return (
    <div className="atelier-page">
      <SEO
        title="Our Invitation Collections"
        description="Explore our exquisite collections of bespoke wedding invitations, modern minimalism cards, classic elegant designs, and luxury stationery crafted for your perfect day."
        keywords="wedding invitation collections, luxury card designs, elegant wedding cards, modern minimalism invitations, classic wedding stationery, custom invites, bespoke card gallery"
      />
      <div className="atelier-shell">

        {/* Header Area */}
        <div className="atelier-page-heading">
          <p className="atelier-label">Wedding stationery</p>
          <h1 className="atelier-page-title">
            Collections
          </h1>
          <p className="text-sm">
            Showing {filteredProducts.length} items
          </p>
        </div>

        <div className="catalog-layout">

          {/* Sidebar */}
          <div className="catalog-controls">
            {/* Search Bar */}
            <div className="relative catalog-search">
              <input
                type="text"
                placeholder="Search invitations"
                aria-label="Search invitations"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full border bg-transparent py-3 pl-9 pr-2 text-xs"
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
            </div>

            {/* Categories */}
            <div>
              <h3 className="atelier-label sr-only">Categories</h3>
              <ul className="catalog-categories">
                {displayCategories.map(category => (
                  <li key={category}>
                    <button
                      onClick={() => setSelectedCategory(category)}
                      aria-pressed={selectedCategory === category}
                      className={`text-left w-full text-sm font-medium transition-colors ${
                        selectedCategory === category
                          ? 'text-[var(--atelier-accent)] font-bold underline underline-offset-4'
                          : 'text-gray-500 hover:text-brand-dark'
                      }`}
                    >
                      {category}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="min-w-0">

            {filteredProducts.length === 0 ? (
              <div className="text-center py-20">
                <h3 className="text-2xl font-bold text-gray-400">No products found.</h3>
                <p className="text-gray-500 mt-2">Try adjusting your filters or search query.</p>
              </div>
            ) : (
              <>
                <div className="catalog-grid mb-16">
                  {currentProducts.map((product) => (
                    <ProductCard key={product.id} {...product} />
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex justify-center items-center gap-2 text-sm font-bold">
                    <button
                      onClick={() => handlePageChange(currentPage - 1)}
                      disabled={currentPage === 1}
                      className="p-3 disabled:opacity-30 hover:border-[var(--atelier-brass)] transition-colors flex items-center border border-[var(--atelier-line)]"
                    >
                      <ChevronLeft size={18} />
                    </button>

                    <div className="flex gap-2">
                      {Array.from({ length: totalPages }).map((_, idx) => {
                        const pageNumber = idx + 1;
                        if (
                          pageNumber === 1 ||
                          pageNumber === totalPages ||
                          (pageNumber >= currentPage - 2 && pageNumber <= currentPage + 2)
                        ) {
                          return (
                            <button
                              key={idx}
                              onClick={() => handlePageChange(pageNumber)}
                              className={`w-10 h-10 flex items-center justify-center transition-colors rounded-sm ${
                                currentPage === pageNumber
                                  ? 'bg-[var(--atelier-accent)] text-[var(--atelier-ivory)]'
                                  : 'border border-[var(--atelier-line)] hover:border-[var(--atelier-brass)]'
                              }`}
                            >
                              {pageNumber}
                            </button>
                          );
                        } else if (
                          pageNumber === currentPage - 3 ||
                          pageNumber === currentPage + 3
                        ) {
                          return <span key={idx} className="w-10 h-10 flex items-center justify-center text-gray-400">...</span>;
                        }
                        return null;
                      })}
                    </div>

                    <button
                      onClick={() => handlePageChange(currentPage + 1)}
                      disabled={currentPage === totalPages}
                      className="p-3 disabled:opacity-30 hover:border-[var(--atelier-brass)] transition-colors flex items-center border border-[var(--atelier-line)]"
                    >
                      <ChevronRight size={18} />
                    </button>
                  </div>
                )}
              </>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};

export default Collections;
