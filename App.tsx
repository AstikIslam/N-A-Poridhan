import React, { useEffect, useState, useMemo, useRef } from 'react';
import { Product } from './types';
import { fetchProducts } from './services/sheetService';
import { useWishlist } from './hooks/useWishlist';
import { Header } from './components/Header';
import { ProductCard } from './components/ProductCard';
import { SkeletonCard } from './components/SkeletonCard';
import { WishlistDrawer } from './components/WishlistDrawer';
import { ProductModal } from './components/ProductModal';
import { FilterBar } from './components/FilterBar';
import { HeroCarousel } from './components/HeroCarousel';
import { FeaturesSection } from './components/FeaturesSection';
import { TestimonialsSection } from './components/TestimonialsSection';
import { NewsletterSection } from './components/NewsletterSection';
import { InfoModal } from './components/InfoModal';
import { CategoryShowcase } from './components/CategoryShowcase';
import { X, Search, MessageCircle, ArrowUp } from 'lucide-react';
import { WHATSAPP_NUMBER } from './constants';

// Simple Toast Notification Component
const Toast = ({ message, onClose }: { message: string, onClose: () => void }) => (
  <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50 animate-in fade-in slide-in-from-bottom-4 duration-300">
    <div className="bg-gray-900 text-white px-6 py-3 rounded-full shadow-2xl flex items-center gap-4 min-w-[300px] justify-between border border-gray-800">
      <span className="text-sm font-medium">{message}</span>
      <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
        <X size={16} />
      </button>
    </div>
  </div>
);

function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [showScrollTop, setShowScrollTop] = useState(false);
  
  // Ref for scrolling to products
  const productSectionRef = useRef<HTMLDivElement>(null);

  // Info Modal State
  const [infoModalOpen, setInfoModalOpen] = useState(false);
  const [infoModalData, setInfoModalData] = useState<{title: string, content: React.ReactNode}>({ title: '', content: null });

  // Filtering & Sorting State
  const [sortBy, setSortBy] = useState('featured');
  const [showInStockOnly, setShowInStockOnly] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('All');
  
  // Modal State
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  
  const { 
    wishlist, 
    isWishlistOpen, 
    toggleWishlist, 
    addToWishlist, 
    removeFromWishlist, 
    isInWishlist 
  } = useWishlist();

  // Load Data
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const data = await fetchProducts();
        setProducts(data);
        
        // Check for deep link
        try {
          const params = new URLSearchParams(window.location.search);
          const linkedId = params.get('id');
          if (linkedId) {
            const found = data.find(p => p.id === linkedId);
            if (found) setSelectedProduct(found);
          }
        } catch (e) {
          console.warn('URL parsing error', e);
        }
      } catch (error) {
        console.error("Failed to load products", error);
      } finally {
        setLoading(false);
      }
    };
    loadData();

    // Scroll listener for Back to Top button
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 400);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Update URL when product is selected
  useEffect(() => {
    try {
      const url = new URL(window.location.href);
      if (selectedProduct) {
        url.searchParams.set('id', selectedProduct.id);
      } else {
        url.searchParams.delete('id');
      }
      window.history.pushState({}, '', url.toString());
    } catch (e) {
      console.warn('History update failed:', e);
    }
  }, [selectedProduct]);

  // Toast Auto Dismiss
  useEffect(() => {
    if (toastMessage) {
      const timer = setTimeout(() => setToastMessage(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toastMessage]);

  const handleWishlistToggle = (product: Product) => {
    if (isInWishlist(product.id)) {
      removeFromWishlist(product.id);
      setToastMessage("Removed from your collection");
    } else {
      addToWishlist(product);
      setToastMessage("Added to your wishlist");
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  
  // Enhanced Category Selection with Scroll
  const handleCategorySelect = (category: string) => {
    setSelectedCategory(category);
    // Smooth scroll to product section if needed (slightly offset for header)
    if (productSectionRef.current) {
        const offset = 150; // Height of header + filter bar approx
        const elementPosition = productSectionRef.current.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - offset;
        
        window.scrollTo({
            top: offsetPosition,
            behavior: "smooth"
        });
    }
  };

  const openInfoModal = (type: 'contact' | 'shipping' | 'returns') => {
    let title = '';
    let content: React.ReactNode = null;

    switch(type) {
      case 'contact':
        title = 'Contact Us';
        content = (
          <div>
            <p className="mb-4">We are always here to help you. Reach out to us via any of the following channels:</p>
            <ul className="list-disc pl-5 space-y-2">
              <li><strong>WhatsApp:</strong> +880 1319-492380 (24/7)</li>
              <li><strong>Email:</strong> support@naporidhan.com</li>
              <li><strong>Address:</strong> Dhaka, Bangladesh</li>
            </ul>
          </div>
        );
        break;
      case 'shipping':
        title = 'Shipping Policy';
        content = (
          <div>
            <p className="mb-4">We ensure fast and secure delivery across Bangladesh.</p>
            <ul className="list-disc pl-5 space-y-2">
              <li><strong>Inside Dhaka:</strong> 2-3 Days (Charge: 60 BDT)</li>
              <li><strong>Outside Dhaka:</strong> 3-5 Days (Charge: 120 BDT)</li>
              <li>Free shipping on orders over 2500 BDT.</li>
            </ul>
          </div>
        );
        break;
      case 'returns':
        title = 'Returns & Exchanges';
        content = (
          <div>
            <p className="mb-4">Your satisfaction is our priority.</p>
            <ul className="list-disc pl-5 space-y-2">
              <li>You can exchange products within <strong>3 days</strong> of delivery if there is a size issue or defect.</li>
              <li>Product must be unused and in original packaging with tags.</li>
              <li>Delivery charges for exchanges depend on the reason for return.</li>
            </ul>
          </div>
        );
        break;
    }
    setInfoModalData({ title, content });
    setInfoModalOpen(true);
  };

  // Derive Categories
  const categories = useMemo(() => {
    const cats = new Set(products.map(p => p.Category || 'General'));
    // Filter out empty or null categories just in case
    const validCats = Array.from(cats).filter(c => c && c !== 'undefined');
    return validCats.sort();
  }, [products]);

  // Filter and Sort Logic
  const filteredProducts = useMemo(() => {
    let result = products;

    // Improved Search: Searches Name, Category AND Tags
    if (searchTerm) {
      const lowerTerm = searchTerm.toLowerCase();
      result = result.filter(p => 
        p.Product_Name.toLowerCase().includes(lowerTerm) ||
        p.Category?.toLowerCase().includes(lowerTerm) ||
        p.Tags?.some(tag => tag.toLowerCase().includes(lowerTerm))
      );
    }

    if (selectedCategory !== 'All') {
      result = result.filter(p => (p.Category || 'General') === selectedCategory);
    }

    if (showInStockOnly) {
      result = result.filter(p => p.Status === 'In Stock');
    }

    return [...result].sort((a, b) => {
      switch (sortBy) {
        case 'price-asc': return a.Price - b.Price;
        case 'price-desc': return b.Price - a.Price;
        case 'name': return a.Product_Name.localeCompare(b.Product_Name);
        case 'featured': default: return b.Wishlist_Count - a.Wishlist_Count; 
      }
    });
  }, [products, searchTerm, sortBy, showInStockOnly, selectedCategory]);

  return (
    // CHANGED: bg-stone-50 to bg-[#f9f5f0] for a warmer, premium look
    <div className="min-h-screen flex flex-col bg-[#f9f5f0]">
      <Header 
        wishlistCount={wishlist.length} 
        onOpenWishlist={toggleWishlist}
        onSearch={setSearchTerm}
      />
      
      <WishlistDrawer 
        isOpen={isWishlistOpen}
        onClose={toggleWishlist}
        wishlist={wishlist}
        onRemove={removeFromWishlist}
      />

      <ProductModal 
        product={selectedProduct} 
        allProducts={products}
        onClose={() => setSelectedProduct(null)} 
        onSelectProduct={setSelectedProduct}
      />

      <InfoModal 
        isOpen={infoModalOpen}
        onClose={() => setInfoModalOpen(false)}
        title={infoModalData.title}
        content={infoModalData.content}
      />

      {toastMessage && (
        <Toast message={toastMessage} onClose={() => setToastMessage(null)} />
      )}

      {/* Floating Buttons Group */}
      <div className="fixed bottom-6 right-6 flex flex-col gap-4 z-40 items-center">
        {showScrollTop && (
          <button 
            onClick={scrollToTop}
            className="bg-white text-gray-800 p-3 rounded-full shadow-xl border border-gray-100 hover:bg-gray-50 transition-all hover:-translate-y-1"
            aria-label="Scroll to top"
          >
            <ArrowUp size={20} />
          </button>
        )}
        <a 
          href={`https://wa.me/${WHATSAPP_NUMBER}`}
          target="_blank"
          rel="noopener noreferrer"
          className="bg-green-500 hover:bg-green-600 text-white p-4 rounded-full shadow-2xl transition-transform hover:scale-110 flex items-center justify-center animate-bounce-slow"
          aria-label="Chat on WhatsApp"
        >
          <MessageCircle size={28} fill="white" className="text-white" />
        </a>
      </div>

      <main className="flex-grow">
        {/* Dynamic Hero Carousel */}
        <HeroCarousel />
        
        {/* Trust Badges */}
        <FeaturesSection />

        {/* Category Showcase - New visual navigation */}
        <CategoryShowcase 
          categories={categories}
          products={products}
          selectedCategory={selectedCategory}
          onSelectCategory={handleCategorySelect}
        />

        {/* Filter Bar - Uses handleCategorySelect to keep things in sync if needed, but simple state setter is fine for pill clicks usually, but here we use simple setter for pills to avoid jumping */}
        <div ref={productSectionRef}>
            <FilterBar 
            sortBy={sortBy}
            setSortBy={setSortBy}
            showInStockOnly={showInStockOnly}
            setShowInStockOnly={setShowInStockOnly}
            categories={categories}
            selectedCategory={selectedCategory}
            setSelectedCategory={setSelectedCategory}
            />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pb-24">
          {loading ? (
             <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-12">
               {Array.from({ length: 8 }).map((_, i) => (
                 <SkeletonCard key={i} />
               ))}
             </div>
          ) : filteredProducts.length > 0 ? (
            <>
              <div className="flex items-end justify-between mb-8 border-b border-gray-200/50 pb-4">
                 <div>
                   <h2 className="text-2xl font-serif font-bold text-gray-900">
                     {selectedCategory === 'All' ? 'All Collections' : selectedCategory}
                   </h2>
                   <p className="text-gray-500 text-sm mt-1">{filteredProducts.length} premium items found</p>
                 </div>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 sm:gap-x-6 gap-y-8 sm:gap-y-12">
                {filteredProducts.map((product) => (
                  <ProductCard 
                    key={product.id}
                    product={product}
                    isInWishlist={isInWishlist(product.id)}
                    onToggleWishlist={handleWishlistToggle}
                    onQuickView={setSelectedProduct}
                  />
                ))}
              </div>
            </>
          ) : (
            <div className="text-center py-32">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-white mb-6 shadow-sm">
                 <Search className="text-gray-400" size={24} />
              </div>
              <h3 className="text-xl font-serif font-medium text-gray-900 mb-2">No items found</h3>
              <p className="text-gray-500 max-w-md mx-auto mb-8">
                We couldn't find any items matching your refined taste. Try adjusting your filters.
              </p>
              <button 
                onClick={() => {
                  setSearchTerm('');
                  setSelectedCategory('All');
                  setShowInStockOnly(false);
                }}
                className="px-8 py-3 bg-gray-900 text-white text-sm font-bold uppercase tracking-wider hover:bg-amber-700 transition-colors"
              >
                View Full Collection
              </button>
            </div>
          )}
        </div>

        {/* New Aesthetic Sections */}
        <TestimonialsSection />
        <NewsletterSection />
      </main>

      <footer className="bg-gray-900 text-white py-16 border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 border-b border-gray-800 pb-12">
            <div className="space-y-4">
              <h3 className="font-serif text-2xl font-bold">N A Poridhan</h3>
              <p className="text-gray-400 text-sm leading-relaxed max-w-xs">
                Redefining fashion with timeless elegance and modern comfort.
              </p>
            </div>
            <div>
              <h4 className="font-bold text-sm uppercase tracking-widest mb-6 text-gray-500">Service</h4>
              <ul className="space-y-3 text-sm text-gray-400">
                <li><button onClick={() => openInfoModal('contact')} className="hover:text-amber-500 transition-colors">Contact Us</button></li>
                <li><button onClick={() => openInfoModal('shipping')} className="hover:text-amber-500 transition-colors">Shipping Policy</button></li>
                <li><button onClick={() => openInfoModal('returns')} className="hover:text-amber-500 transition-colors">Returns & Exchanges</button></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-sm uppercase tracking-widest mb-6 text-gray-500">Contact</h4>
              <p className="text-gray-400 text-sm mb-2">Email: support@naporidhan.com</p>
              <p className="text-gray-400 text-sm">Phone: +880 1319-492380</p>
            </div>
          </div>
          <div className="pt-8 text-center md:text-left text-gray-600 text-xs flex flex-col md:flex-row justify-between items-center">
            <p>© {new Date().getFullYear()} N A Poridhan. All rights reserved.</p>
            <p className="mt-2 md:mt-0">Designed for Excellence.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;