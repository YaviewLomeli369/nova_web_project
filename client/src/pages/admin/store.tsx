import { AdminLayout } from "@/components/layout/admin-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ShoppingCart, Package, TrendingUp, Users } from "lucide-react";

export default function AdminStore() {
  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Gestión de Tienda</h1>
            <p className="text-gray-600 mt-1">Administra productos, categorías y órdenes</p>
          </div>
        </div>

        {/* Coming Soon Notice */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShoppingCart className="h-6 w-6 text-primary" />
              Módulo de Tienda
            </CardTitle>
          </CardHeader>
          <CardContent className="text-center py-12">
            <Package className="h-16 w-16 mx-auto text-gray-300 mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Módulo en Desarrollo
            </h3>
            <p className="text-gray-600 mb-6">
              La gestión completa de la tienda estará disponible próximamente. 
              Incluirá administración de productos, categorías, inventario, órdenes y más.
            </p>
            <div className="flex justify-center gap-4">
              <Badge variant="outline" className="px-3 py-2">
                <TrendingUp className="mr-2 h-4 w-4" />
                Productos
              </Badge>
              <Badge variant="outline" className="px-3 py-2">
                <Package className="mr-2 h-4 w-4" />
                Inventario
              </Badge>
              <Badge variant="outline" className="px-3 py-2">
                <Users className="mr-2 h-4 w-4" />
                Órdenes
              </Badge>
            </div>
          </CardContent>
        </Card>

        {/* Placeholder Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-6">
              <div className="text-2xl font-bold text-gray-300">--</div>
              <div className="text-sm text-gray-600">Total Productos</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="text-2xl font-bold text-gray-300">--</div>
              <div className="text-sm text-gray-600">Órdenes Pendientes</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="text-2xl font-bold text-gray-300">--</div>
              <div className="text-sm text-gray-600">Ventas del Mes</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="text-2xl font-bold text-gray-300">--</div>
              <div className="text-sm text-gray-600">Stock Bajo</div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AdminLayout>
  );
}
