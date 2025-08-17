import { useState, useEffect } from "react";
import { Elements, PaymentElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Loader2, ShoppingCart, CreditCard } from "lucide-react";
import { useLocation } from "wouter";

// Load Stripe - this should use the public key from the database
let stripePromise: Promise<any> | null = null;

function CheckoutForm({ amount, productId }: { amount: number; productId: string }) {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [customerInfo, setCustomerInfo] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: ""
  });
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!stripe || !elements) {
      return;
    }

    if (!customerInfo.firstName || !customerInfo.lastName || !customerInfo.email) {
      toast({
        title: "Error",
        description: "Completa todos los campos requeridos",
        variant: "destructive"
      });
      return;
    }

    setIsProcessing(true);

    try {
      const { error } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}/checkout/success`,
        },
        redirect: 'if_required'
      });

      if (error) {
        toast({
          title: "Error en el pago",
          description: error.message,
          variant: "destructive"
        });
      } else {
        // Payment succeeded
        toast({
          title: "¡Pago exitoso!",
          description: "Tu pedido ha sido procesado correctamente"
        });
        setLocation("/checkout/success");
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Ocurrió un error procesando el pago",
        variant: "destructive"
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShoppingCart className="w-5 h-5" />
            Información del Cliente
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="firstName">Nombre *</Label>
              <Input
                id="firstName"
                value={customerInfo.firstName}
                onChange={(e) => setCustomerInfo(prev => ({ ...prev, firstName: e.target.value }))}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lastName">Apellido *</Label>
              <Input
                id="lastName"
                value={customerInfo.lastName}
                onChange={(e) => setCustomerInfo(prev => ({ ...prev, lastName: e.target.value }))}
                required
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email *</Label>
            <Input
              id="email"
              type="email"
              value={customerInfo.email}
              onChange={(e) => setCustomerInfo(prev => ({ ...prev, email: e.target.value }))}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">Teléfono</Label>
            <Input
              id="phone"
              type="tel"
              value={customerInfo.phone}
              onChange={(e) => setCustomerInfo(prev => ({ ...prev, phone: e.target.value }))}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="w-5 h-5" />
            Información de Pago
          </CardTitle>
        </CardHeader>
        <CardContent>
          <PaymentElement />
        </CardContent>
      </Card>

      <div className="flex justify-between items-center">
        <div className="text-lg font-semibold">
          Total: ${(amount / 100).toFixed(2)}
        </div>
        <Button 
          type="submit" 
          disabled={!stripe || isProcessing}
          className="min-w-[150px]"
        >
          {isProcessing ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Procesando...
            </>
          ) : (
            `Pagar $${(amount / 100).toFixed(2)}`
          )}
        </Button>
      </div>
    </form>
  );
}

export default function Checkout() {
  const [searchParams] = useState(() => new URLSearchParams(window.location.search));
  const productId = searchParams.get("product");
  const quantity = parseInt(searchParams.get("quantity") || "1");
  const { toast } = useToast();

  // Get payment configuration
  const { data: paymentConfig } = useQuery({
    queryKey: ["/api/payment-config/public"],
    queryFn: () => apiRequest("/api/payment-config/public", { method: "GET" }),
  });

  // Get product details
  const { data: product, isLoading: productLoading } = useQuery({
    queryKey: ["/api/store/products", productId],
    queryFn: () => apiRequest(`/api/store/products/${productId}`, { method: "GET" }),
    enabled: !!productId,
  });

  // Initialize Stripe
  useEffect(() => {
    if (paymentConfig?.stripePublicKey) {
      stripePromise = loadStripe(paymentConfig.stripePublicKey);
    }
  }, [paymentConfig]);

  // Create payment intent
  const { data: paymentIntent, isLoading: paymentLoading } = useQuery({
    queryKey: ["/api/create-payment-intent", productId, quantity],
    queryFn: async () => {
      if (!product) return null;
      
      const amount = product.price * quantity;
      return apiRequest("/api/create-payment-intent", {
        method: "POST",
        body: JSON.stringify({
          amount: amount / 100, // Convert from cents to dollars for API
          currency: (product.currency || 'MXN').toLowerCase(),
          metadata: {
            productId,
            quantity: quantity.toString(),
            productName: product.name
          }
        })
      });
    },
    enabled: !!product && !!paymentConfig?.isActive,
  });

  if (productLoading || paymentLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
          <p>Cargando checkout...</p>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Producto no encontrado</h1>
          <p>El producto que intentas comprar no existe.</p>
        </div>
      </div>
    );
  }

  if (!paymentConfig?.isActive) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Pagos no disponibles</h1>
          <p>El sistema de pagos no está configurado actualmente.</p>
        </div>
      </div>
    );
  }

  if (!paymentIntent?.clientSecret || !stripePromise) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Error de configuración</h1>
          <p>No se pudo inicializar el sistema de pagos.</p>
        </div>
      </div>
    );
  }

  const amount = product.price * quantity;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-center mb-2">Checkout</h1>
          <p className="text-center text-muted-foreground">
            Completa tu compra de {product.name}
          </p>
        </div>

        <div className="mb-6">
          <Card>
            <CardContent className="flex items-center gap-4 p-6">
              {product.images?.[0] && (
                <img 
                  src={product.images[0]} 
                  alt={product.name}
                  className="w-16 h-16 object-cover rounded"
                />
              )}
              <div className="flex-1">
                <h3 className="font-semibold">{product.name}</h3>
                <p className="text-sm text-muted-foreground">
                  Cantidad: {quantity} × ${(product.price / 100).toFixed(2)}
                </p>
              </div>
              <div className="text-lg font-bold">
                ${(amount / 100).toFixed(2)}
              </div>
            </CardContent>
          </Card>
        </div>

        <Elements 
          stripe={stripePromise} 
          options={{ 
            clientSecret: paymentIntent.clientSecret,
            appearance: {
              theme: 'stripe',
            }
          }}
        >
          <CheckoutForm amount={amount} productId={productId!} />
        </Elements>
      </div>
    </div>
  );
}