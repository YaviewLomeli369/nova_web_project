import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { SEOHead } from "@/components/seo-head";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import type { SiteConfig } from "@shared/schema";
import { 
  ShoppingCart, 
  Star, 
  Heart, 
  Filter, 
  Search,
  Plus,
  Minus,
  Eye,
  Grid,
  List
} from "lucide-react";

export default function Store() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // Fetch site config for SEO and appearance
  const { data: config } = useQuery<SiteConfig>({
    queryKey: ["/api/config"],
    queryFn: () => apiRequest("/api/config", { method: "GET" }),
  });

  const configData = config?.config as any;
  const appearance = configData?.appearance || {};
  
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [showProductModal, setShowProductModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("name");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [cart, setCart] = useState<any[]>([]);
  const [showCartModal, setShowCartModal] = useState(false);

  // Fetch products
  const { data: products = [], isLoading: productsLoading } = useQuery({
    queryKey: ["/api/store/products", { active: "true" }],
    queryFn: () => apiRequest("/api/store/products?active=true", { method: "GET" }),
  });

  // Fetch categories
  const { data: categories = [] } = useQuery({
    queryKey: ["/api/store/categories"],
    queryFn: () => apiRequest("/api/store/categories", { method: "GET" }),
  });

  // Fetch featured products
  const { data: featuredProducts = [] } = useQuery({
    queryKey: ["/api/store/products", { featured: "true" }],
    queryFn: () => apiRequest("/api/store/products?featured=true", { method: "GET" }),
  });

  // Filter and sort products
  const filteredProducts = products
    .filter((product: any) => {
      const matchesCategory = !selectedCategory || product.categoryId === selectedCategory;
      const matchesSearch = !searchTerm || 
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.description.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesCategory && matchesSearch;
    })
    .sort((a: any, b: any) => {
      switch (sortBy) {
        case "price-low":
          return a.price - b.price;
        case "price-high":
          return b.price - a.price;
        case "name":
          return a.name.localeCompare(b.name);
        case "newest":
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        default:
          return 0;
      }
    });

  const formatPrice = (price: number, currency: string = 'MXN') => {
    const amount = (price / 100).toFixed(2);
    const currencySymbols: { [key: string]: string } = {
      'MXN': '$',
      'USD': 'US$',
      'EUR': '€'
    };
    const symbol = currencySymbols[currency] || currency + ' ';
    return `${symbol}${amount}`;
  };

  // Helper function to get image URL
  const getImageUrl = (images: string | string[] | undefined): string => {
    if (!images) return '/api/placeholder/400/300';
    
    const imageArray = Array.isArray(images) ? images : [images];
    const firstImage = imageArray[0];
    
    if (!firstImage) return '/api/placeholder/400/300';
    
    // If it's already an absolute URL, return as is
    if (firstImage.startsWith('http')) return firstImage;
    
    // If it's a relative path starting with /objects/, return as is (it will be served by our API)
    if (firstImage.startsWith('/objects/')) return firstImage;
    
    // Default fallback
    return '/api/placeholder/400/300';
  };

  const addToCart = (product: any, quantity: number = 1) => {
    // Check if product has enough stock
    if (product.stock <= 0) {
      toast({
        title: "Sin stock",
        description: "Este producto está agotado",
        variant: "destructive"
      });
      return;
    }
    
    const existingItem = cart.find(item => item.product.id === product.id);
    const newQuantity = existingItem ? existingItem.quantity + quantity : quantity;
    
    // Check if new quantity exceeds available stock
    if (newQuantity > product.stock) {
      toast({
        title: "Stock insuficiente",
        description: `Solo hay ${product.stock} unidades disponibles`,
        variant: "destructive"
      });
      return;
    }
    
    if (existingItem) {
      setCart(cart.map(item => 
        item.product.id === product.id 
          ? { ...item, quantity: newQuantity }
          : item
      ));
    } else {
      setCart([...cart, { product, quantity }]);
    }
    
    toast({ 
      title: "Producto agregado", 
      description: `${product.name} agregado al carrito` 
    });
  };

  const updateCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    
    // Find the product to check stock
    const product = (products as any[]).find(p => p.id === productId);
    if (product && quantity > product.stock) {
      toast({
        title: "Stock insuficiente",
        description: `Solo hay ${product.stock} unidades disponibles`,
        variant: "destructive"
      });
      return;
    }
    
    setCart(cart.map(item => 
      item.product.id === productId 
        ? { ...item, quantity }
        : item
    ));
  };

  const removeFromCart = (productId: string) => {
    setCart(cart.filter(item => item.product.id !== productId));
    toast({ title: "Producto eliminado del carrito" });
  };

  const getCartTotal = () => {
    return cart.reduce((total, item) => total + (item.product.price * item.quantity), 0);
  };

  // Get the currency from the first item in cart (assuming single currency per cart)
  const getCartCurrency = () => {
    return cart.length > 0 ? cart[0].product.currency || 'MXN' : 'MXN';
  };

  const getCartItemCount = () => {
    return cart.reduce((total, item) => total + item.quantity, 0);
  };

  const getCategoryName = (categoryId: string) => {
    const category = categories.find((cat: any) => cat.id === categoryId);
    return category?.name || "Sin categoría";
  };

  const handleCheckout = () => {
    if (cart.length === 0) {
      toast({
        title: "Carrito vacío",
        description: "Agrega productos al carrito antes de proceder al checkout",
        variant: "destructive"
      });
      return;
    }

    // For now, redirect to checkout page with the first product
    // In a full implementation, you would handle multiple items
    const firstItem = cart[0];
    window.location.href = `/checkout?product=${firstItem.product.id}&quantity=${firstItem.quantity}`;
  };

  return (
    <div className="min-h-screen bg-background" style={{ 
      backgroundColor: appearance.backgroundColor || 'inherit',
      color: appearance.textColor || 'inherit',
      fontFamily: appearance.fontFamily || 'inherit'
    }}>
      <SEOHead 
        title={`Tienda - ${appearance.brandName || "Sistema Modular"}`}
        description="Productos y servicios disponibles en nuestra tienda online"
      />
      <Navbar />
      
      {/* Store Header */}
      <section className="bg-primary text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4" style={{ fontFamily: appearance.fontFamily || 'inherit' }}>
            Tienda Online
          </h1>
          <p className="text-xl text-blue-100" style={{ fontFamily: appearance.fontFamily || 'inherit' }}>
            Descubre nuestros productos y servicios
          </p>
        </div>
      </section>

      {/* Store Controls */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center space-x-4 flex-wrap gap-2">
              <h2 className="text-lg font-semibold">Productos</h2>
              <Badge variant="secondary">
                {filteredProducts.length} productos
              </Badge>
            </div>
            <Button 
              onClick={() => setShowCartModal(true)}
              className="relative"
            >
              <ShoppingCart className="w-5 h-5 mr-2" />
              Carrito
              {getCartItemCount() > 0 && (
                <Badge className="absolute -top-2 -right-2 px-2 py-1 text-xs">
                  {getCartItemCount()}
                </Badge>
              )}
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Featured Products Section */}
        {featuredProducts.length > 0 && (
          <section className="mb-8">
            <h2 className="text-xl font-bold mb-4">Productos Destacados</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredProducts.slice(0, 4).map((product: any) => (
                <Card key={product.id} className="cursor-pointer hover:shadow-lg transition-shadow">
                  <CardContent className="p-4">
                    <div className="aspect-square bg-gray-200 rounded-lg mb-3 overflow-hidden">
                      <img 
                        src={getImageUrl(product.images)}
                        alt={product.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = '/api/placeholder/400/300';
                        }}
                      />
                    </div>
                    <Badge className="mb-2">Destacado</Badge>
                    <h3 className="font-semibold text-sm mb-1">{product.name}</h3>
                    <p className="text-xs text-gray-600 mb-2 line-clamp-2">{product.shortDescription}</p>
                    <div className="flex items-center justify-between">
                      <div className="flex flex-col">
                        <span className="font-bold">{formatPrice(product.price, product.currency)}</span>
                        {product.comparePrice && (
                          <span className="text-xs text-gray-400 line-through">
                            {formatPrice(product.comparePrice, product.currency)}
                          </span>
                        )}
                      </div>
                      <Button 
                        size="sm" 
                        onClick={() => addToCart(product)}
                        disabled={product.stock === 0}
                      >
                        <Plus className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>
        )}

        {/* Filters and Search */}
        <div className="bg-white p-4 rounded-lg shadow-sm mb-6">
          <div className="flex flex-col lg:flex-row gap-4 items-center">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Buscar productos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Todas las categorías" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas las categorías</SelectItem>
                {categories.map((category: any) => (
                  <SelectItem key={category.id} value={category.id}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="name">Nombre A-Z</SelectItem>
                <SelectItem value="price-low">Precio: Menor a Mayor</SelectItem>
                <SelectItem value="price-high">Precio: Mayor a Menor</SelectItem>
                <SelectItem value="newest">Más Recientes</SelectItem>
              </SelectContent>
            </Select>

            <div className="flex gap-2">
              <Button
                variant={viewMode === "grid" ? "default" : "outline"}
                size="sm"
                onClick={() => setViewMode("grid")}
              >
                <Grid className="w-4 h-4" />
              </Button>
              <Button
                variant={viewMode === "list" ? "default" : "outline"}
                size="sm"
                onClick={() => setViewMode("list")}
              >
                <List className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Products Grid/List */}
        {productsLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
            <p>Cargando productos...</p>
          </div>
        ) : (
          <div className={
            viewMode === "grid" 
              ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
              : "space-y-4"
          }>
            {filteredProducts.map((product: any) => (
              <Card 
                key={product.id} 
                className={`cursor-pointer hover:shadow-lg transition-shadow ${
                  viewMode === "list" ? "flex flex-row" : ""
                }`}
                onClick={() => {
                  setSelectedProduct(product);
                  setShowProductModal(true);
                }}
              >
                <CardContent className={`p-4 ${viewMode === "list" ? "flex flex-row flex-1 gap-4" : ""}`}>
                  <div className={`${
                    viewMode === "list" 
                      ? "w-32 h-32" 
                      : "aspect-square"
                  } bg-gray-200 rounded-lg ${viewMode === "grid" ? "mb-3" : ""} overflow-hidden flex-shrink-0`}>
                    <img 
                      src={getImageUrl(product.images)}
                      alt={product.name}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = '/api/placeholder/400/300';
                      }}
                    />
                  </div>
                  
                  <div className={viewMode === "list" ? "flex-1" : ""}>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-xs px-2 py-1 bg-gray-100 rounded">
                        {getCategoryName(product.categoryId)}
                      </span>
                      {product.stock <= product.lowStockThreshold && (
                        <Badge variant="destructive">Stock Bajo</Badge>
                      )}
                    </div>
                    
                    <h3 className="font-semibold mb-1">{product.name}</h3>
                    <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                      {product.shortDescription}
                    </p>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex flex-col">
                        <span className="font-bold">{formatPrice(product.price, product.currency)}</span>
                        {product.comparePrice && (
                          <span className="text-sm text-gray-400 line-through">
                            {formatPrice(product.comparePrice, product.currency)}
                          </span>
                        )}
                      </div>
                      
                      <div className="flex gap-2">
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedProduct(product);
                            setShowProductModal(true);
                          }}
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button 
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            addToCart(product);
                          }}
                          disabled={product.stock === 0}
                        >
                          <ShoppingCart className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                    
                    {viewMode === "list" && (
                      <div className="mt-2 text-sm text-gray-600">
                        Stock: {product.stock} unidades
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {filteredProducts.length === 0 && !productsLoading && (
          <div className="text-center py-12">
            <p className="text-gray-600">No se encontraron productos que coincidan con tu búsqueda.</p>
          </div>
        )}
      </div>

      {/* Product Detail Modal */}
      <Dialog open={showProductModal} onOpenChange={setShowProductModal}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          {selectedProduct && (
            <>
              <DialogHeader>
                <DialogTitle>{selectedProduct.name}</DialogTitle>
                <DialogDescription>
                  {getCategoryName(selectedProduct.categoryId)}
                </DialogDescription>
              </DialogHeader>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="aspect-square bg-gray-200 rounded-lg overflow-hidden">
                  <img 
                    src={getImageUrl(selectedProduct.images)}
                    alt={selectedProduct.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = '/api/placeholder/400/300';
                    }}
                  />
                </div>
                
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-2xl font-bold">
                        {formatPrice(selectedProduct.price, selectedProduct.currency)}
                      </span>
                      {selectedProduct.comparePrice && (
                        <span className="text-lg text-gray-400 line-through">
                          {formatPrice(selectedProduct.comparePrice, selectedProduct.currency)}
                        </span>
                      )}
                    </div>
                    
                    {selectedProduct.stock <= selectedProduct.lowStockThreshold && (
                      <Badge variant="destructive" className="mb-2">
                        ¡Pocas unidades disponibles!
                      </Badge>
                    )}
                  </div>
                  
                  <p className="text-gray-600">{selectedProduct.description}</p>
                  
                  <div className="space-y-2 text-sm">
                    <div>SKU: {selectedProduct.sku}</div>
                    <div>Stock disponible: {selectedProduct.stock} unidades</div>
                    {selectedProduct.weight && (
                      <div>Peso: {selectedProduct.weight}g</div>
                    )}
                  </div>
                  
                  {selectedProduct.tags && selectedProduct.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {selectedProduct.tags.map((tag: string, index: number) => (
                        <Badge key={index} variant="secondary">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  )}
                  
                  <div className="flex gap-2">
                    <Button 
                      onClick={() => addToCart(selectedProduct)}
                      disabled={selectedProduct.stock === 0}
                      className="flex-1"
                    >
                      <ShoppingCart className="w-4 h-4 mr-2" />
                      {selectedProduct.stock === 0 ? "Sin Stock" : "Agregar al Carrito"}
                    </Button>
                    <Button variant="outline">
                      <Heart className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Shopping Cart Modal */}
      <Dialog open={showCartModal} onOpenChange={setShowCartModal}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Carrito de Compras</DialogTitle>
            <DialogDescription>
              {getCartItemCount()} artículo(s) en tu carrito
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 max-h-96 overflow-y-auto">
            {cart.length === 0 ? (
              <p className="text-center text-gray-600 py-8">
                Tu carrito está vacío
              </p>
            ) : (
              cart.map((item) => (
                <div key={item.product.id} className="flex items-center gap-4 p-4 border rounded-lg">
                  <div className="w-16 h-16 bg-gray-200 rounded overflow-hidden flex-shrink-0">
                    <img 
                      src={getImageUrl(item.product.images)}
                      alt={item.product.name}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = '/api/placeholder/400/300';
                      }}
                    />
                  </div>
                  
                  <div className="flex-1">
                    <h3 className="font-semibold">{item.product.name}</h3>
                    <p className="text-sm text-gray-600">{formatPrice(item.product.price, item.product.currency)}</p>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => updateCartQuantity(item.product.id, item.quantity - 1)}
                    >
                      <Minus className="w-4 h-4" />
                    </Button>
                    <span className="w-8 text-center">{item.quantity}</span>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => updateCartQuantity(item.product.id, item.quantity + 1)}
                      disabled={item.quantity >= item.product.stock}
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                  
                  <div className="text-right">
                    <div className="font-semibold">
                      {formatPrice(item.product.price * item.quantity, item.product.currency)}
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => removeFromCart(item.product.id)}
                      className="text-red-600 hover:text-red-700"
                    >
                      Eliminar
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
          
          {cart.length > 0 && (
            <div className="border-t pt-4">
              <div className="flex justify-between items-center mb-4">
                <span className="text-lg font-semibold">Total:</span>
                <span className="text-xl font-bold">{formatPrice(getCartTotal(), getCartCurrency())}</span>
              </div>
              
              <DialogFooter>
                <Button 
                  variant="outline" 
                  onClick={() => setShowCartModal(false)}
                >
                  Continuar Comprando
                </Button>
                <Button onClick={handleCheckout}>
                  Proceder al Checkout
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>
      
      <Footer />
    </div>
  );
}