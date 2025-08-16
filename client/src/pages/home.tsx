import { useQuery } from "@tanstack/react-query";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { SEOHead } from "@/components/seo-head";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PageLoader } from "@/components/ui/loader";
import { InlineEditor } from "@/components/inline-editor/InlineEditor";
import { useInlineEditor } from "@/hooks/use-inline-editor";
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

  // Initialize inline editor for this page
  const inlineEditor = useInlineEditor("home");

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
      
      {/* Inline Editor Component */}
      {inlineEditor.canEdit && <InlineEditor {...inlineEditor} />}

      {/* Demo Elements for Testing */}
      {inlineEditor.isEditMode && (
        <section className="py-8 bg-yellow-50 border-l-4 border-yellow-400">
          <div className="max-w-7xl mx-auto px-4">
            <p className="text-yellow-800 mb-4 font-semibold">🔧 Modo de Edición Activo - Elementos de Prueba:</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div 
                className="p-4 bg-white border border-yellow-200 rounded"
                data-editable="text"
                data-label="Texto de Prueba"
                data-selector="demo-text"
              >
                Este es un texto editable
              </div>
              <div 
                className="p-4 border border-yellow-200 rounded"
                data-editable="background-color"
                data-label="Fondo de Prueba"
                data-selector="demo-background"
                style={{ backgroundColor: '#e0f2fe' }}
              >
                Elemento con fondo editable
              </div>
              <div 
                className="p-4 bg-white border border-yellow-200 rounded"
                data-editable="color"
                data-label="Color de Texto"
                data-selector="demo-color"
                style={{ color: '#1976d2' }}
              >
                Texto con color editable
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Hero Section */}
      <section 
        className="py-20"
        data-editable="background-color"
        data-label="Sección Hero"
        data-selector="hero-section"
        style={{ backgroundColor: '#1d4ed8', color: 'white' }}
      >
        <div 
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center"
          data-editable="padding"
          data-label="Espaciado del Contenedor Hero"
          data-selector="hero-container"
        >
          <h1 
            className="font-bold mb-6"
            data-editable="text"
            data-label="Título Principal"
            data-selector="hero-title"
            style={{ fontSize: '3.75rem', fontFamily: appearance.fontFamily || 'inherit' }}
          >
            {frontpage?.contenidos?.titulo || appearance.brandName || "Bienvenido a Nuestro Sistema Modular"}
          </h1>
          
          <p 
            className="mb-8"
            data-editable="text"
            data-label="Subtítulo"
            data-selector="hero-subtitle"
            style={{ fontSize: '1.5rem', color: 'rgba(191, 219, 254, 1)', fontFamily: appearance.fontFamily || 'inherit' }}
          >
            {frontpage?.contenidos?.subtitulo || appearance.tagline || "Calidad y Servicio a tu Alcance"}
          </p>
          
          {/* Elementos adicionales para edición de estilo */}
          {/* <div 
            className="mb-4 text-sm"
            data-editable="color"
            data-label="Color Principal del Tema"
            data-selector="theme-color"
            style={{ color: '#3B82F6' }}
          >
            Color del tema
          </div>
          
          <div 
            className="mb-4 p-2 rounded"
            data-editable="background-color"
            data-label="Color de Fondo de Elemento"
            data-selector="sample-background"
            style={{ backgroundColor: '#EFF6FF', color: '#1E40AF' }}
          >
            Elemento con fondo personalizable
          </div> */}
          <div 
            className="space-x-4"
            data-editable="margin"
            data-label="Espaciado de Botones"
            data-selector="hero-buttons"
          >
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
      {sections?.filter(s => s.isActive).map((section, index) => (
        <section 
          key={section.id} 
          className="py-16"
          data-editable="background-color"
          data-label={`Sección ${section.name || `Dinámica ${index + 1}`}`}
          data-selector={`section-${section.id}`}
          style={{ backgroundColor: '#f9fafb' }}
        >
          <div 
            className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
            data-editable="padding"
            data-label={`Espaciado Sección ${section.name || index + 1}`}
            data-selector={`section-container-${section.id}`}
          >
            {section.title && (
              <h2 
                className="font-bold text-center mb-12"
                data-editable="text"
                data-label={`Título de ${section.name || `Sección ${index + 1}`}`}
                data-selector={`section-title-${section.id}`}
                style={{ fontSize: '1.875rem' }}
              >
                {section.title}
              </h2>
            )}
            {section.content && (
              <div className="prose max-w-none mx-auto text-center">
                <p 
                  data-editable="text"
                  data-label={`Contenido de ${section.name || `Sección ${index + 1}`}`}
                  data-selector={`section-content-${section.id}`}
                >
                  {section.content}
                </p>
                <div className="hidden">
                  <div data-editable="font-size" data-label={`Tamaño Texto ${section.name || `Sección ${index + 1}`}`} data-selector={`section-content-${section.id}`}></div>
                  <div data-editable="color" data-label={`Color Texto ${section.name || `Sección ${index + 1}`}`} data-selector={`section-content-${section.id}`}></div>
                </div>
              </div>
            )}
          </div>
        </section>
      ))}

      {/* Testimonials Section */}
      {featuredTestimonials.length > 0 && (
        <section 
          className="py-16"
          data-editable="background-color"
          data-label="Sección Testimonios"
          data-selector="testimonials-section"
          style={{ backgroundColor: 'white' }}
        >
          <div 
            className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
            data-editable="padding"
            data-label="Espaciado Testimonios"
            data-selector="testimonials-container"
          >
            <h2 
              className="font-bold text-center mb-12"
              data-editable="text"
              data-label="Título Testimonios"
              data-selector="testimonials-title"
              style={{ fontSize: '1.875rem' }}
            >
              Lo que dicen nuestros clientes
            </h2>
            <div className="hidden">
              <div data-editable="font-size" data-label="Tamaño Título Testimonios" data-selector="testimonials-title"></div>
              <div data-editable="color" data-label="Color Título Testimonios" data-selector="testimonials-title"></div>
            </div>
            <div 
              className="grid md:grid-cols-3 gap-8"
              data-editable="margin"
              data-label="Espaciado Grid Testimonios"
              data-selector="testimonials-grid"
            >
              {featuredTestimonials.map((testimonial, index) => (
                <Card 
                  key={testimonial.id} 
                  className="bg-white"
                  data-editable="background-color"
                  data-label={`Tarjeta Testimonio ${index + 1}`}
                  data-selector={`testimonial-card-${testimonial.id}`}
                >
                  <CardContent 
                    className="p-6"
                    data-editable="padding"
                    data-label={`Espaciado Testimonio ${index + 1}`}
                    data-selector={`testimonial-content-${testimonial.id}`}
                  >
                    <div className="flex items-center mb-4">
                      <div className="flex text-yellow-400">
                        {[...Array(testimonial.rating || 5)].map((_, i) => (
                          <svg key={i} className="w-5 h-5 fill-current" viewBox="0 0 20 20">
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                          </svg>
                        ))}
                      </div>
                    </div>
                    <p 
                      className="mb-4"
                      data-editable="text"
                      data-label={`Texto Testimonio ${index + 1}`}
                      data-selector={`testimonial-text-${testimonial.id}`}
                      style={{ color: '#4b5563' }}
                    >
                      "{testimonial.content}"
                    </p>
                    <div className="hidden">
                      <div data-editable="color" data-label={`Color Texto Testimonio ${index + 1}`} data-selector={`testimonial-text-${testimonial.id}`}></div>
                    </div>
                    <div 
                      className="text-sm font-medium"
                      data-editable="text"
                      data-label={`Nombre Testimonio ${index + 1}`}
                      data-selector={`testimonial-name-${testimonial.id}`}
                      style={{ color: '#111827' }}
                    >
                      {testimonial.name}
                    </div>
                    <div className="hidden">
                      <div data-editable="color" data-label={`Color Nombre Testimonio ${index + 1}`} data-selector={`testimonial-name-${testimonial.id}`}></div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>
      )}

      <Footer />
    </div>
  );
}