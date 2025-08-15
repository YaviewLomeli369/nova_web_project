import { useQuery } from "@tanstack/react-query";
import { Route } from "wouter";
import type { SiteConfig } from "@shared/schema";
import NotFound from "@/pages/not-found";

interface ModuleRouteProps {
  path: string;
  component: any;
  moduleKey: string;
}

export function ModuleRoute({ path, component: Component, moduleKey }: ModuleRouteProps) {
  const { data: config } = useQuery<SiteConfig>({
    queryKey: ["/api/config"],
  });

  const configData = config?.config as any;
  const modules = configData?.frontpage?.modulos || {};
  const isModuleActive = modules[moduleKey]?.activo;

  return (
    <Route 
      path={path} 
      component={isModuleActive ? Component : NotFound}
    />
  );
}