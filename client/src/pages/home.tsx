import { useQuery } from "@tanstack/react-query";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { SEOHead } from "@/components/seo-head";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PageLoader } from "@/components/ui/loader";
import type { SiteConfig, Section, Testimonial } from "@shared/schema";
import { Link } from "wouter";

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
      <section 
        className="bg-primary text-white py-20"
        data-editable="color"
        data-label="Color de Fondo Hero"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 
            className="text-4xl md:text-6xl font-bold mb-6" 
            style={{ fontFamily: appearance.fontFamily || 'inherit' }}
            data-editable="text"
            data-label="Título Principal"
          >
            {frontpage?.contenidos?.titulo || appearance.brandName || "Bienvenido a Nuestro Sistema Modular"}
          </h1>
          <p 
            className="text-xl md:text-2xl mb-8 text-blue-100" 
            style={{ fontFamily: appearance.fontFamily || 'inherit' }}
            data-editable="text"
            data-label="Subtítulo"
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

      {/* Dynamic Sections */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12">
            {sections?.filter(s => s.isActive).map((section) => (
              <div key={section.id} className="text-center">
                <h2 
                  className="text-3xl font-bold text-gray-900 mb-4"
                  data-editable="text"
                  data-label={`Título de Sección: ${section.title}`}
                >
                  {section.title}
                </h2>
                {section.content && (
                  <p 
                    className="text-lg text-gray-600 max-w-3xl mx-auto"
                    data-editable="text"
                    data-label={`Contenido de Sección: ${section.title}`}
                  >
                    {section.content}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Testimonials */}
      {featuredTestimonials.length > 0 && (
        <section className="py-16 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 
                className="text-3xl font-bold text-gray-900 mb-4"
                data-editable="text"
                data-label="Título de Testimonios"
              >
                Lo que dicen nuestros clientes
              </h2>
              <p 
                className="text-lg text-gray-600"
                data-editable="text"
                data-label="Subtítulo de Testimonios"
              >
                Testimonios de quienes confían en nosotros
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {featuredTestimonials.map((testimonial) => (
                <Card key={testimonial.id} className="p-6">
                  <CardContent className="p-0">
                    <div className="flex items-center mb-4">
                      {Array.from({ length: testimonial.rating || 5 }).map((_, i) => (
                        <span key={i} className="text-yellow-400">★</span>
                      ))}
                    </div>
                    <p className="text-gray-600 mb-4">"{testimonial.content}"</p>
                    <div className="font-semibold text-gray-900">
                      {testimonial.name}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
            
            <div className="text-center mt-8">
              <Button variant="outline" asChild>
                <Link href="/testimonials">Ver todos los testimonios</Link>
              </Button>
            </div>
          </div>
        </section>
      )}

      {/* CTA Section */}
      <section className="py-16 bg-secondary text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold mb-4">
            ¿Listo para comenzar?
          </h2>
          <p className="text-xl mb-8 text-purple-100">
            Únete a miles de usuarios que ya confían en nosotros
          </p>
          <Button size="lg" variant="outline" className="text-white border-white hover:bg-white hover:text-secondary" asChild>
            <Link href="/register">Registrarse Ahora</Link>
          </Button>
        </div>
      </section>

      <Footer />
    </div>
  );
}
