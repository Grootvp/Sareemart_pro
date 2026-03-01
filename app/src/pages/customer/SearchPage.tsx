import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, Filter, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { getProducts } from '@/lib/services/productService';
import { getShops } from '@/lib/services/shopService';
import type { Product, Shop } from '@/types';
import { Skeleton } from '@/components/ui/skeleton';

const SearchPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [activeTab, setActiveTab] = useState<'all' | 'products' | 'shops'>('all');
  const [products, setProducts] = useState<Product[]>([]);
  const [shops, setShops] = useState<Shop[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const q = searchParams.get('q');
    if (!q) {
      setProducts([]);
      setShops([]);
      return;
    }

    const fetchResults = async () => {
      try {
        setLoading(true);
        const [productsRes, shopsRes] = await Promise.all([
          getProducts({ search: q }),
          getShops({ search: q })
        ]);
        setProducts(productsRes.data?.products || []);
        setShops(shopsRes.data?.shops || []);
      } catch (error) {
        console.error('Search error:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, [searchParams]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchParams({ q: query });
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <form onSubmit={handleSearch} className="relative mb-8">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search for sarees, shops, categories..."
          className="pl-12 pr-12 py-6 text-lg"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            className="absolute right-4 top-1/2 -translate-y-1/2"
          >
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
        )}
      </form>

      {query && (
        <>
          <div className="flex items-center gap-4 mb-6">
            <button
              onClick={() => setActiveTab('all')}
              className={`px-4 py-2 rounded-full ${activeTab === 'all' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}
            >
              All ({products.length + shops.length})
            </button>
            <button
              onClick={() => setActiveTab('products')}
              className={`px-4 py-2 rounded-full ${activeTab === 'products' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}
            >
              Products ({products.length})
            </button>
            <button
              onClick={() => setActiveTab('shops')}
              className={`px-4 py-2 rounded-full ${activeTab === 'shops' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}
            >
              Shops ({shops.length})
            </button>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-64" />)}
            </div>
          ) : (
            <>
              {(activeTab === 'all' || activeTab === 'products') && products.length > 0 && (
                <div className="mb-8">
                  <h2 className="text-xl font-bold mb-4">Products</h2>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {products.map((product) => (
                      <Link key={product.id} to={`/product/${product.slug}`}>
                        <Card className="overflow-hidden hover:shadow-md transition-shadow h-full">
                          <div className="aspect-[3/4]">
                            <img
                              src={product.images?.[0]?.url}
                              alt={product.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <CardContent className="p-3">
                            <h3 className="font-medium text-sm line-clamp-2">{product.name}</h3>
                            <p className="font-bold mt-1">₹{(product.basePrice || 0).toLocaleString()}</p>
                          </CardContent>
                        </Card>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {(activeTab === 'all' || activeTab === 'shops') && shops.length > 0 && (
                <div>
                  <h2 className="text-xl font-bold mb-4">Shops</h2>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {shops.map((shop) => (
                      <Link key={shop.id} to={`/shop/${shop.slug}`}>
                        <Card className="overflow-hidden hover:shadow-md transition-shadow">
                          <div className="h-24 relative">
                            <img src={shop.banner} alt={shop.name} className="w-full h-full object-cover" />
                          </div>
                          <CardContent className="p-4">
                            <h3 className="font-semibold">{shop.name}</h3>
                            <p className="text-sm text-muted-foreground">{shop.city}</p>
                            <p className="text-sm text-muted-foreground">{shop.totalProducts} products</p>
                          </CardContent>
                        </Card>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {products.length === 0 && shops.length === 0 && (
                <div className="text-center py-16">
                  <Search className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                  <h2 className="text-xl font-medium mb-2">No results found</h2>
                  <p className="text-muted-foreground">Try searching with different keywords</p>
                </div>
              )}
            </>
          )}
        </>
      )}

      {!query && (
        <div className="text-center py-16">
          <Search className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
          <h2 className="text-xl font-medium mb-2">Start searching</h2>
          <p className="text-muted-foreground">Search for sarees, shops, or categories</p>
        </div>
      )}
    </div>
  );
};

export default SearchPage;
