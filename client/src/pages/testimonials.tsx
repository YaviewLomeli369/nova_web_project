import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TestimonialCard } from "@/components/testimonial-card";
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Plus, MessageSquare } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import type { Testimonial } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

export default function Testimonials() {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    content: "",
    rating: 5,
  });
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: testimonials, isLoading } = useQuery<Testimonial[]>({
    queryKey: ["/api/testimonials"],
  });

  const createTestimonialMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      return await apiRequest("/api/testimonials", {
        method: "POST",
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/testimonials"] });
      setIsCreateOpen(false);
      setFormData({ name: "", email: "", content: "", rating: 5 });
      toast({
        title: "¡Gracias por tu testimonial!",
        description: "Tu testimonial ha sido enviado y está pendiente de aprobación.",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createTestimonialMutation.mutate(formData);
  };

  const approvedTestimonials = testimonials?.filter(t => t.isApproved) || [];
  const featuredTestimonials = approvedTestimonials.filter(t => t.isFeatured);
  const regularTestimonials = approvedTestimonials.filter(t => !t.isFeatured);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="container mx-auto px-4 py-16">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Testimonios de Nuestros Clientes
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            Conoce las experiencias de quienes confían en nosotros
          </p>
          {/* <Button onClick={() => setIsCreateOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Compartir tu Experiencia
          </Button> */}
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
          </div>
        ) : (
          <div className="space-y-12">
            {/* Featured Testimonials */}
            {featuredTestimonials.length > 0 && (
              <section>
                <h2 className="text-2xl font-semibold text-gray-900 mb-6 text-center">
                  Testimonios Destacados
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                  {featuredTestimonials.map((testimonial) => (
                    <TestimonialCard key={testimonial.id} testimonial={testimonial} featured />
                  ))}
                </div>
              </section>
            )}

            {/* All Testimonials */}
            <section>
              {featuredTestimonials.length > 0 && (
                <h2 className="text-2xl font-semibold text-gray-900 mb-6 text-center">
                  Más Testimonios
                </h2>
              )}
              
              {regularTestimonials.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {regularTestimonials.map((testimonial) => (
                    <TestimonialCard key={testimonial.id} testimonial={testimonial} />
                  ))}
                </div>
              ) : approvedTestimonials.length === 0 ? (
                <Card className="text-center py-16">
                  <CardContent>
                    <MessageSquare className="h-16 w-16 mx-auto text-gray-300 mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      Aún no hay testimonios
                    </h3>
                    <p className="text-gray-600 mb-6">
                      ¡Sé el primero en compartir tu experiencia!
                    </p>
                    <Button onClick={() => setIsCreateOpen(true)}>
                      <Plus className="mr-2 h-4 w-4" />
                      Escribir Testimonial
                    </Button>
                  </CardContent>
                </Card>
              ) : null}
            </section>
          </div>
        )}

        <div className="container mx-auto px-4 py-16">
          {/* Header */}
          <div className="text-center mb-12">
            {/* <h1 className="text-4xl font-bold text-gray-900 mb-4">
              Testimonios de Nuestros Clientes
            </h1> */}
            <p className="text-xl text-gray-600 mb-8">
              Si eres cliente, comparte tu experiencia con nosotros. Tu testimonial ayudará a otros clientes a tomar una decisión informada.
            </p>
            <Button onClick={() => setIsCreateOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Compartir tu Experiencia
            </Button>
          </div>
        </div>

        

        {/* Create Testimonial Dialog */}
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogContent className="max-w-2xl">
            <form onSubmit={handleSubmit}>
              <DialogHeader>
                <DialogTitle>Compartir tu Experiencia</DialogTitle>
                <DialogDescription>
                  Cuéntanos sobre tu experiencia con nosotros. Tu testimonial ayudará a otros clientes.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="name">Nombre *</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                      required
                      placeholder="Tu nombre completo"
                    />
                  </div>
                  <div>
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                      placeholder="tu@email.com (opcional)"
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="rating">Calificación</Label>
                  <div className="flex items-center space-x-2 mt-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, rating: star }))}
                        className={`text-2xl ${
                          star <= formData.rating ? 'text-yellow-400' : 'text-gray-300'
                        } hover:text-yellow-400 transition-colors`}
                      >
                        ★
                      </button>
                    ))}
                    <span className="ml-2 text-sm text-gray-600">
                      ({formData.rating} de 5 estrellas)
                    </span>
                  </div>
                </div>
                <div>
                  <Label htmlFor="content">Tu Testimonial *</Label>
                  <Textarea
                    id="content"
                    value={formData.content}
                    onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
                    required
                    rows={4}
                    placeholder="Comparte tu experiencia con nosotros..."
                  />
                </div>
              </div>
              <DialogFooter>
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setIsCreateOpen(false)}
                >
                  Cancelar
                </Button>
                <Button type="submit" disabled={createTestimonialMutation.isPending}>
                  {createTestimonialMutation.isPending ? "Enviando..." : "Enviar Testimonial"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Footer />
    </div>
  );
}
