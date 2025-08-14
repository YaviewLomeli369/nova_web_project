import { useQuery } from "@tanstack/react-query";
import { Route } from "wouter";
import type { SiteConfig } from "@shared/schema";
import NotFound from "@/pages/not-found";

interface ModuleRouteProps {
  path: string;
  component: React.ComponentType;
  moduleKey: string;
}

export function ModuleRoute({ path, component: Component, moduleKey }: ModuleRouteProps) {
  const { data: config } = useQuery<SiteConfig>({
    queryKey: ["/api/config"],
  });

  const modules = config?.config?.frontpage?.modulos || {};
  const isModuleActive = modules[moduleKey]?.activo;

  return (
    <Route 
      path={path} 
      component={isModuleActive ? Component : NotFound}
    />
  );
}