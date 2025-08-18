import { useQuery } from "@tanstack/react-query";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { SEOHead } from "@/components/seo-head";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PageLoader } from "@/components/ui/loader";
import { InlineEditor } from "@/components/inline-editor/InlineEditor";
import { InlineTextarea } from "@/components/inline-editor/InlineTextarea";
import AnimatedSection from "@/components/AnimatedSection";
import AlternatingSection from "@/components/AlternatingSection";
import type { SiteConfig, Section, Testimonial } from "@shared/schema";
import { Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Rocket, Users, Target, Star } from "lucide-react";

export default function Home() {
  const { data: config, isLoading: configLoading } = useQuery<SiteConfig>({
    queryKey: ["/api/config"],
  });

  const { data: sections, isLoading: sectionsLoading } = useQuery<Section[]>({
    queryKey: ["/api/sections"],
  });

  const { data: testimonials, isLoading: testimonialsLoading } = useQuery<Testimonial[]>({
    queryKey: ["/api/testimonials"],
  });

  const { user } = useAuth();
  const queryClient = useQueryClient();
  const isSuperuser = user?.role === 'superuser';

  // Mutation for updating sections
  const updateSectionMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      return apiRequest(`/api/sections/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sections"] });
    },
  });

  const featuredTestimonials = testimonials?.filter(t => t.isFeatured && t.isApproved).slice(0, 3) || [];
  
  const configData = config?.config as any;
  const appearance = configData?.appearance || {};
  const frontpage = configData?.frontpage || {};

  // Show loader while essential data is loading
  if (configLoading || sectionsLoading || testimonialsLoading) {
    return <PageLoader message="Cargando contenido del sitio..." />;
  }

  return (
    <div className="min-h-screen bg-background" style={{ 
      backgroundColor: appearance.backgroundColor || 'inherit',
      color: appearance.textColor || 'inherit',
      fontFamily: appearance.fontFamily || 'inherit'
    }}>
      <SEOHead 
        title={appearance.metaTitle || appearance.brandName}
        description={appearance.metaDescription}
        image={appearance.ogImage}
      />
      <Navbar />

      {/* Hero Section */}
      <AnimatedSection>
        <section
          className="py-20 bg-gradient-to-br from-primary to-primary/80 text-primary-foreground"
          style={{
            backgroundColor: appearance.primaryColor || '#1d4ed8',
            color: 'white'
          }}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h1 
              className="text-4xl md:text-6xl font-bold mb-6"
              style={{ 
                fontFamily: appearance.fontFamily || 'inherit' 
              }}
            >
              {frontpage?.contenidos?.titulo || appearance.brandName || "Bienvenido a Nuestro Sistema"}
            </h1>
            
            <p 
              className="text-xl mb-8 text-primary-foreground/80"
              style={{ 
                fontFamily: appearance.fontFamily || 'inherit' 
              }}
            >
              {frontpage?.contenidos?.subtitulo || appearance.tagline || "Calidad y Servicio a tu Alcance"}
            </p>

            <div className="space-x-4">
              <Button size="lg" variant="secondary" asChild>
                <Link href="/contact">Contáctanos</Link>
              </Button>
              <Button size="lg" variant="outline" className="text-white border-white hover:bg-white hover:text-primary" asChild>
                <Link href="/store">Ver Tienda</Link>
              </Button>
            </div>
          </div>
        </section>
      </AnimatedSection>

      {/* Demo AlternatingSection - Características clave */}
      <AlternatingSection 
        icon={<Rocket />} 
        background="#2563EB"
        delay={0.3}
      >
        <h2 className="text-3xl font-bold text-gray-800 mb-4">Impulsa tu negocio</h2>
        <p className="text-lg text-gray-600 mb-6">
          Soluciones modernas y eficientes para hacer crecer tu empresa con tecnología de vanguardia.
        </p>
        <Button className="bg-blue-600 hover:bg-blue-700">Conocer más</Button>
      </AlternatingSection>

      <AlternatingSection 
        reverse={true}
        icon={<Users />}
        background="#25D366"
        delay={0.5}
      >
        <h2 className="text-3xl font-bold text-gray-800 mb-4">Equipo especializado</h2>
        <p className="text-lg text-gray-600 mb-6">
          Profesionales dedicados que trabajan para ofrecer los mejores resultados.
        </p>
        <Button variant="outline">Contactar equipo</Button>
      </AlternatingSection>

      {/* Dynamic Sections with Inline Editing */}
      {sections?.filter(s => s.isActive).map((section, index) => (
        <AnimatedSection key={section.id} delay={index * 0.1}>
          <section 
            className="py-16 border-b"
          >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              {isSuperuser ? (
                <>
                  <InlineEditor
                    value={section.name || ""}
                    onSave={async (newValue) => {
                      await updateSectionMutation.mutateAsync({
                        id: section.id,
                        data: { name: newValue }
                      });
                    }}
                    placeholder="Nombre de la sección..."
                    className="text-3xl font-bold text-gray-900 mb-4 block"
                    tag="h2"
                  />
                  <InlineTextarea
                    value={section.content || ""}
                    onSave={async (newValue) => {
                      await updateSectionMutation.mutateAsync({
                        id: section.id,
                        data: { content: newValue }
                      });
                    }}
                    placeholder="Contenido de la sección..."
                    className="text-lg text-gray-600 max-w-3xl mx-auto"
                    rows={4}
                  />
                </>
              ) : (
                <>
                  {section.name && (
                    <h2 className="text-3xl font-bold text-gray-900 mb-4">
                      {section.name}
                    </h2>
                  )}
                  {section.content && (
                    <p className="text-lg text-gray-600 max-w-3xl mx-auto">
                      {section.content}
                    </p>
                  )}
                </>
              )}
            </div>
          </div>
          </section>
        </AnimatedSection>
      ))}

      {/* Featured Testimonials */}
      {featuredTestimonials.length > 0 && (
        <AnimatedSection delay={0.2}>
          <section className="py-16 bg-muted/50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center mb-12">
                <h2 className="text-3xl font-bold text-gray-900 mb-4">
                  Lo que Dicen Nuestros Clientes
                </h2>
                <p className="text-lg text-gray-600">
                  Testimonios reales de clientes satisfechos
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {featuredTestimonials.map((testimonial) => (
                  <Card key={testimonial.id} className="h-full">
                    <CardContent className="p-6 flex flex-col h-full">
                      <div className="flex items-center mb-4">
                        {[...Array(testimonial.rating)].map((_, i) => (
                          <span key={i} className="text-yellow-400">★</span>
                        ))}
                        {[...Array(5 - testimonial.rating)].map((_, i) => (
                          <span key={i} className="text-gray-300">★</span>
                        ))}
                      </div>
                      <blockquote className="text-gray-700 mb-4 flex-grow">
                        "{testimonial.content}"
                      </blockquote>
                      <div className="text-sm">
                        <div className="font-semibold text-gray-900">{testimonial.name}</div>
                        {testimonial.company && (
                          <div className="text-gray-600">{testimonial.company}</div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </section>
        </AnimatedSection>
      )}

      <Footer />
    </div>
  );
}