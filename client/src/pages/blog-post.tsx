import React from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useRoute } from "wouter";
import { apiRequest } from "@/lib/queryClient";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { SEOHead } from "@/components/seo-head";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { BlogPost, SiteConfig } from "@shared/schema";
import { Link } from "wouter";
import { Calendar, User, Eye, ArrowLeft, Share } from "lucide-react";

export default function BlogPost() {
  const [match, params] = useRoute("/blog/:slug");
  const queryClient = useQueryClient();
  
  const { data: config } = useQuery<SiteConfig>({
    queryKey: ["/api/config"],
    queryFn: () => apiRequest("/api/config", { method: "GET" }),
  });

  const { data: post, isLoading } = useQuery<BlogPost>({
    queryKey: ["/api/blog", params?.slug],
    queryFn: () => apiRequest(`/api/blog/slug/${params?.slug}`, { method: "GET" }),
    enabled: !!params?.slug,
  });

  // Increment views mutation
  const incrementViewsMutation = useMutation({
    mutationFn: async (postId: string) => {
      return await apiRequest(`/api/blog/${postId}/view`, {
        method: "PUT",
        body: JSON.stringify({}),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/blog"] });
    },
  });

  const configData = config?.config as any;
  const appearance = configData?.appearance || {};

  // Increment view count when component mounts
  React.useEffect(() => {
    if (post?.id) {
      incrementViewsMutation.mutate(post.id);
    }
  }, [post?.id]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <SEOHead title="Cargando..." />
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center">Cargando artículo...</div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen bg-background">
        <SEOHead title="Artículo no encontrado" />
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-4">Artículo no encontrado</h1>
            <p className="text-gray-600 mb-6">
              El artículo que buscas no existe o ha sido eliminado.
            </p>
            <Link href="/blog">
              <Button>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Volver al Blog
              </Button>
            </Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background" style={{ 
      backgroundColor: appearance.backgroundColor || 'inherit',
      color: appearance.textColor || 'inherit',
      fontFamily: appearance.fontFamily || 'inherit'
    }}>
      <SEOHead 
        title={`${post.title} - ${appearance.brandName || "Sistema Modular"}`}
        description={post.excerpt || "Artículo del blog"}
      />
      <Navbar />
      
      {/* Article Header */}
      <section className="bg-primary text-white py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-6">
            <Link href="/blog">
              <Button variant="outline" className="text-white border-white hover:bg-white hover:text-primary">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Volver al Blog
              </Button>
            </Link>
          </div>
          
          <div className="flex flex-wrap gap-2 mb-4">
            {post.tags?.map((tag, index) => (
              <Badge key={`${post.id}-${tag}-${index}`} variant="secondary" className="bg-white/20 text-white">
                {tag}
              </Badge>
            ))}
          </div>
          
          <h1 className="text-4xl md:text-5xl font-bold mb-6" style={{ fontFamily: appearance.fontFamily || 'inherit' }}>
            {post.title}
          </h1>
          
          <div className="flex items-center justify-between text-blue-100">
            <div className="flex items-center space-x-6">
              <div className="flex items-center space-x-2">
                <User className="w-4 h-4" />
                <span>{post.authorName || 'Autor'}</span>
              </div>
              <div className="flex items-center space-x-2">
                <Calendar className="w-4 h-4" />
                <span>{new Date(post.publishedAt || post.createdAt).toLocaleDateString()}</span>
              </div>
              {post.views && (
                <div className="flex items-center space-x-2">
                  <Eye className="w-4 h-4" />
                  <span>{post.views} visualizaciones</span>
                </div>
              )}
            </div>
            <Button variant="outline" className="text-white border-white hover:bg-white hover:text-primary">
              <Share className="w-4 h-4 mr-2" />
              Compartir
            </Button>
          </div>
        </div>
      </section>

      {/* Article Content */}
      <section className="py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <Card>
            <CardContent className="p-8">
              {post.featuredImage && (
                <div className="aspect-video w-full overflow-hidden rounded-lg mb-8">
                  <img 
                    src={post.featuredImage} 
                    alt={post.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              
              {post.excerpt && (
                <div className="bg-gray-50 p-6 rounded-lg mb-8">
                  <p className="text-lg text-gray-700 italic">
                    {post.excerpt}
                  </p>
                </div>
              )}
              
              <div className="prose prose-lg max-w-none break-word">
                <div 
                  className="text-base leading-relaxed break-word"
                  dangerouslySetInnerHTML={{ __html: post.content }} 
                />
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      <Footer />
    </div>
  );
}