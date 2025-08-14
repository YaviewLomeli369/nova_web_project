import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Star } from "lucide-react";
import type { Testimonial } from "@shared/schema";

interface TestimonialCardProps {
  testimonial: Testimonial;
  featured?: boolean;
}

export function TestimonialCard({ testimonial, featured = false }: TestimonialCardProps) {
  return (
    <Card className={`h-full ${featured ? "border-primary shadow-lg" : ""}`}>
      <CardContent className="p-6">
        {featured && (
          <Badge className="mb-3 bg-primary text-white">
            Destacado
          </Badge>
        )}
        
        {/* Rating Stars */}
        <div className="flex items-center mb-4">
          {Array.from({ length: testimonial.rating || 5 }).map((_, i) => (
            <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
          ))}
          {Array.from({ length: 5 - (testimonial.rating || 5) }).map((_, i) => (
            <Star key={i + (testimonial.rating || 5)} className="h-4 w-4 text-gray-300" />
          ))}
        </div>

        {/* Testimonial Content */}
        <blockquote className="text-gray-700 mb-4 italic">
          "{testimonial.content}"
        </blockquote>

        {/* Author Information */}
        <div className="border-t pt-4">
          <div className="flex items-center">
            <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-white font-semibold mr-3">
              {testimonial.name.substring(0, 2).toUpperCase()}
            </div>
            <div>
              <h4 className="font-semibold text-gray-900">{testimonial.name}</h4>
              {testimonial.email && (
                <p className="text-sm text-gray-500">{testimonial.email}</p>
              )}
            </div>
          </div>
        </div>

        {/* Date */}
        <div className="mt-3 text-xs text-gray-400">
          {new Date(testimonial.createdAt).toLocaleDateString('es-ES', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
          })}
        </div>
      </CardContent>
    </Card>
  );
}
