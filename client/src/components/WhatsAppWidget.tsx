import React from "react";
import { useLocation } from "wouter";

export default function WhatsAppWidget() {
  const [location] = useLocation();
  
  // ✅ Solo cambiar aquí el número y el mensaje
  const WHATSAPP_NUMBER = "5215512345678"; // formato internacional sin "+"
  const DEFAULT_MESSAGE = "Hola, quiero más información.";

  // No mostrar el widget en páginas de administración o auth
  const shouldHide = location.startsWith('/admin') || 
                    location.startsWith('/login') || 
                    location.startsWith('/register') ||
                    location.startsWith('/create-admin') ||
                    location.startsWith('/setup');

  if (shouldHide) {
    return null;
  }

  const waLink = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    DEFAULT_MESSAGE
  )}`;

  return (
    <a
      href={waLink}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-5 right-5 w-15 h-15 bg-green-500 text-white rounded-full flex items-center justify-center text-3xl shadow-lg z-[9999] hover:bg-green-600 transition-colors duration-200 no-underline"
      style={{
        backgroundColor: "#25D366",
        width: "60px",
        height: "60px",
        boxShadow: "0 4px 6px rgba(0,0,0,0.2)",
      }}
      aria-label="Contactar por WhatsApp"
    >
      💬
    </a>
  );
}