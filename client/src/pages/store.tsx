import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ShoppingCart, Package, CreditCard, Truck } from "lucide-react";

export default function Store() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="container mx-auto px-4 py-16">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Nuestra Tienda
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            Descubre nuestros productos y servicios
          </p>
        </div>

        {/* Coming Soon Notice */}
        <Card className="max-w-4xl mx-auto">
          <CardHeader>
            <CardTitle className="flex items-center justify-center gap-2 text-2xl">
              <ShoppingCart className="h-8 w-8 text-primary" />
              Tienda en Línea
            </CardTitle>
          </CardHeader>
          <CardContent className="text-center py-12">
            <Package className="h-24 w-24 mx-auto text-gray-300 mb-6" />
            <h3 className="text-2xl font-semibold text-gray-900 mb-4">
              ¡Muy Pronto Estará Disponible!
            </h3>
            <p className="text-gray-600 mb-8 max-w-2xl mx-auto">
              Estamos trabajando arduamente para ofrecerte la mejor experiencia de compra en línea. 
              Nuestra tienda incluirá una amplia gama de productos, proceso de compra seguro y 
              envío rápido a todo el país.
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-3xl mx-auto mb-8">
              <div className="text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Package className="h-8 w-8 text-primary" />
                </div>
                <h4 className="font-semibold text-gray-900 mb-2">Productos de Calidad</h4>
                <p className="text-sm text-gray-600">Catálogo completo con productos cuidadosamente seleccionados</p>
              </div>
              
              <div className="text-center">
                <div className="w-16 h-16 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-3">
                  <CreditCard className="h-8 w-8 text-success" />
                </div>
                <h4 className="font-semibold text-gray-900 mb-2">Pago Seguro</h4>
                <p className="text-sm text-gray-600">Múltiples métodos de pago con máxima seguridad</p>
              </div>
              
              <div className="text-center">
                <div className="w-16 h-16 bg-secondary/10 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Truck className="h-8 w-8 text-secondary" />
                </div>
                <h4 className="font-semibold text-gray-900 mb-2">Envío Rápido</h4>
                <p className="text-sm text-gray-600">Entrega a domicilio en tiempo récord</p>
              </div>
            </div>

            <div className="flex justify-center gap-4 flex-wrap">
              <Badge variant="outline" className="px-4 py-2 text-sm">
                <Package className="mr-2 h-4 w-4" />
                Gestión de Inventario
              </Badge>
              <Badge variant="outline" className="px-4 py-2 text-sm">
                <ShoppingCart className="mr-2 h-4 w-4" />
                Carrito de Compras
              </Badge>
              <Badge variant="outline" className="px-4 py-2 text-sm">
                <CreditCard className="mr-2 h-4 w-4" />
                Pagos en Línea
              </Badge>
              <Badge variant="outline" className="px-4 py-2 text-sm">
                <Truck className="mr-2 h-4 w-4" />
                Seguimiento de Pedidos
              </Badge>
            </div>
          </CardContent>
        </Card>

        {/* Features Preview */}
        <div className="mt-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Package className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Catálogo Completo</h3>
              <p className="text-sm text-gray-600">Productos organizados por categorías con descripciones detalladas</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-success/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                <ShoppingCart className="h-6 w-6 text-success" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Carrito Inteligente</h3>
              <p className="text-sm text-gray-600">Guarda tus productos favoritos y completa tu compra cuando quieras</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-warning/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                <CreditCard className="h-6 w-6 text-warning" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Pagos Seguros</h3>
              <p className="text-sm text-gray-600">Tecnología de encriptación para proteger tus datos de pago</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-secondary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Truck className="h-6 w-6 text-secondary" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Envío Confiable</h3>
              <p className="text-sm text-gray-600">Seguimiento en tiempo real de tu pedido hasta la puerta de tu casa</p>
            </CardContent>
          </Card>
        </div>

        {/* Newsletter Signup */}
        <Card className="mt-16 bg-gradient-to-r from-primary to-secondary text-white">
          <CardContent className="p-12 text-center">
            <h3 className="text-2xl font-bold mb-4">
              ¡Sé el Primero en Enterarte!
            </h3>
            <p className="text-lg mb-6 opacity-90">
              Regístrate para recibir notificaciones cuando lancemos nuestra tienda en línea
            </p>
            <div className="max-w-md mx-auto flex gap-3">
              <input
                type="email"
                placeholder="Tu correo electrónico"
                className="flex-1 px-4 py-2 rounded-lg text-gray-900 placeholder-gray-500"
              />
              <button className="px-6 py-2 bg-white text-primary rounded-lg font-semibold hover:bg-gray-100 transition-colors">
                Notificarme
              </button>
            </div>
          </CardContent>
        </Card>
      </div>

      <Footer />
    </div>
  );
}
