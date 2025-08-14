import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import type { SiteConfig } from "@shared/schema";

export function useTheme() {
  const { data: config } = useQuery<SiteConfig>({
    queryKey: ["/api/config"],
  });

  useEffect(() => {
    if (config?.config && typeof config.config === 'object') {
      const configData = config.config as any;
      
      // Update CSS custom properties for appearance
      if (configData.appearance) {
        const root = document.documentElement;
        
        if (configData.appearance.primaryColor) {
          root.style.setProperty('--primary', configData.appearance.primaryColor);
        }
        if (configData.appearance.secondaryColor) {
          root.style.setProperty('--secondary', configData.appearance.secondaryColor);
        }
        if (configData.appearance.accentColor) {
          root.style.setProperty('--accent', configData.appearance.accentColor);
        }
        if (configData.appearance.backgroundColor) {
          root.style.setProperty('--background', configData.appearance.backgroundColor);
        }
        if (configData.appearance.textColor) {
          root.style.setProperty('--foreground', configData.appearance.textColor);
        }
        if (configData.appearance.fontFamily) {
          root.style.setProperty('--font-sans', configData.appearance.fontFamily);
        }
      }
    }
  }, [config]);

  return config;
}