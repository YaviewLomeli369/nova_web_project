import { useState, useCallback, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { VisualCustomization } from "@shared/schema";

export interface EditableElement {
  id: string;
  type: 'text' | 'color' | 'background-color' | 'font-size' | 'font-family' | 'margin' | 'padding';
  elementType: 'text' | 'color' | 'size' | 'spacing';
  selector: string;
  property: string;
  currentValue: string;
  label: string;
}

export function useInlineEditor(pageId: string) {
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [isEditMode, setIsEditMode] = useState(false);
  const [editableElements, setEditableElements] = useState<EditableElement[]>([]);
  const [activeElement, setActiveElement] = useState<string | null>(null);

  // Check if user can edit - temporarily disabled for UI cleanup
  const canEdit = false; // isAuthenticated && (user?.role === 'superuser' || user?.role === 'admin');

  // Fetch visual customizations
  const { data: customizations = [] } = useQuery({
    queryKey: [`/api/visual-customizations/${pageId}`],
    enabled: !!pageId && canEdit,
  });

  // Save visual customization mutation
  const saveCustomizationMutation = useMutation({
    mutationFn: async (customizationData: Partial<VisualCustomization>) => {
      return apiRequest('/api/visual-customizations', 'POST', customizationData);
    },
    onSuccess: () => {
      toast({
        title: "Cambios guardados",
        description: "La personalización se ha guardado correctamente",
      });
      queryClient.invalidateQueries({ queryKey: [`/api/visual-customizations/${pageId}`] });
    },
    onError: (error) => {
      console.error('Error saving customization:', error);
      toast({
        variant: "destructive",
        title: "Error al guardar",
        description: "No se pudieron guardar los cambios. Inténtalo de nuevo.",
      });
    },
  });

  // Apply customizations to DOM
  useEffect(() => {
    if (customizations && Array.isArray(customizations) && customizations.length > 0) {
      customizations.forEach((customization: VisualCustomization) => {
        const elements = document.querySelectorAll(`[data-selector="${customization.elementSelector}"]`);
        elements.forEach((element) => {
          const htmlElement = element as HTMLElement;
          if (customization.elementType === 'text' && customization.property === 'content') {
            htmlElement.textContent = customization.value;
          } else {
            (htmlElement.style as any)[customization.property] = customization.value;
          }
        });
      });
    }
  }, [customizations]);

  // Initialize editable elements
  const initializeEditableElements = useCallback(() => {
    if (!canEdit || !isEditMode) return;

    const elements: EditableElement[] = [];
    
    // Find all elements with data-editable attribute (excluding hidden ones)
    const editableNodes = document.querySelectorAll('[data-editable]:not(.hidden)');
    
    console.log('Found editable nodes:', editableNodes.length);
    
    editableNodes.forEach((node, index) => {
      const element = node as HTMLElement;
      
      // Skip hidden elements or elements inside hidden containers
      if (element.style.display === 'none' || 
          element.closest('.hidden') || 
          element.offsetParent === null) {
        return;
      }
      
      const editableType = element.getAttribute('data-editable') as string;
      const label = element.getAttribute('data-label') || `Elemento ${index + 1}`;
      const selector = element.getAttribute('data-selector') || `editable-${index}`;
      
      console.log('Processing element:', { editableType, label, selector });
      
      let currentValue = '';
      let property = '';
      let elementType: EditableElement['elementType'] = 'text';

      switch (editableType) {
        case 'text':
          currentValue = element.textContent || '';
          property = 'content';
          elementType = 'text';
          break;
        
        case 'color':
          const computedStyle = window.getComputedStyle(element);
          currentValue = computedStyle.color;
          property = 'color';
          elementType = 'color';
          break;
        
        case 'background-color':
          const bgStyle = window.getComputedStyle(element);
          currentValue = bgStyle.backgroundColor;
          property = 'backgroundColor';
          elementType = 'color';
          break;
        
        case 'font-size':
          const fontSize = window.getComputedStyle(element);
          currentValue = fontSize.fontSize;
          property = 'fontSize';
          elementType = 'size';
          break;

        case 'font-family':
          const fontFamily = window.getComputedStyle(element);
          currentValue = fontFamily.fontFamily;
          property = 'fontFamily';
          elementType = 'text';
          break;

        case 'margin':
          const margin = window.getComputedStyle(element);
          currentValue = margin.margin;
          property = 'margin';
          elementType = 'spacing';
          break;

        case 'padding':
          const padding = window.getComputedStyle(element);
          currentValue = padding.padding;
          property = 'padding';
          elementType = 'spacing';
          break;
      }

      const elementData = {
        id: `${selector}-${editableType}`,
        type: editableType as EditableElement['type'],
        elementType,
        selector,
        property,
        currentValue,
        label: `${label} (${editableType})`,
      };
      
      console.log('Adding element:', elementData);
      elements.push(elementData);
    });

    console.log('Total editable elements found:', elements.length);
    setEditableElements(elements);
  }, [canEdit, isEditMode]);

  // Update element value
  const updateElementValue = useCallback((elementId: string, newValue: string) => {
    const element = editableElements.find(el => el.id === elementId);
    if (!element) return;

    // Update in UI immediately
    const domElements = document.querySelectorAll(`[data-selector="${element.selector}"]`);
    domElements.forEach((domElement) => {
      const htmlElement = domElement as HTMLElement;
      
      if (element.property === 'content') {
        htmlElement.textContent = newValue;
      } else {
        (htmlElement.style as any)[element.property] = newValue;
      }
    });

    // Update local state
    setEditableElements(prev => 
      prev.map(el => 
        el.id === elementId 
          ? { ...el, currentValue: newValue }
          : el
      )
    );
  }, [editableElements]);

  // Save customization to database
  const saveCustomization = useCallback((elementId: string) => {
    const element = editableElements.find(el => el.id === elementId);
    if (!element) return;

    const customizationData = {
      pageId,
      elementSelector: element.selector,
      elementType: element.elementType,
      property: element.property,
      value: element.currentValue,
      label: element.label,
      userId: user?.id,
    };

    saveCustomizationMutation.mutate(customizationData);
  }, [editableElements, pageId, user?.id, saveCustomizationMutation]);

  // Toggle edit mode
  const toggleEditMode = useCallback(() => {
    if (!canEdit) {
      toast({
        variant: "destructive",
        title: "Sin permisos",
        description: "No tienes permisos para editar esta página.",
      });
      return;
    }
    
    const newEditMode = !isEditMode;
    setIsEditMode(newEditMode);
    
    if (newEditMode) {
      // Use a timeout to ensure DOM is ready
      setTimeout(() => {
        initializeEditableElements();
      }, 100);
    } else {
      setEditableElements([]);
      setActiveElement(null);
    }
  }, [canEdit, isEditMode, initializeEditableElements, toast]);

  // Select element for editing
  const selectElement = useCallback((elementId: string) => {
    setActiveElement(elementId);
  }, []);

  return {
    isEditMode,
    canEdit,
    editableElements,
    activeElement,
    customizations,
    toggleEditMode,
    selectElement,
    updateElementValue,
    saveCustomization,
    isLoading: saveCustomizationMutation.isPending,
  };
}