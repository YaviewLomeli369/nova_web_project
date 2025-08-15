import { useState, useCallback } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export interface EditableElement {
  id: string;
  type: 'text' | 'image' | 'color' | 'spacing' | 'size';
  selector: string;
  currentValue: string;
  label: string;
  options?: string[];
}

export interface PageCustomization {
  pageId: string;
  elements: Record<string, any>;
  styles: Record<string, any>;
}

export function useInlineEditor() {
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [isEditMode, setIsEditMode] = useState(false);
  const [editableElements, setEditableElements] = useState<EditableElement[]>([]);
  const [activeElement, setActiveElement] = useState<string | null>(null);
  const [pageCustomization, setPageCustomization] = useState<PageCustomization>({
    pageId: '',
    elements: {},
    styles: {}
  });

  // Check if user can edit
  const canEdit = isAuthenticated && (user?.role === 'superuser' || user?.role === 'admin');

  // Save customization mutation
  const saveCustomizationMutation = useMutation({
    mutationFn: async (customization: PageCustomization) => {
      return apiRequest('PUT', `/api/customizations/${customization.pageId}`, {
        body: customization
      });
    },
    onSuccess: () => {
      toast({
        title: "Cambios guardados",
        description: "La personalización se ha guardado correctamente",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/customizations"] });
    },
    onError: () => {
      toast({
        variant: "destructive",
        title: "Error",
        description: "No se pudieron guardar los cambios",
      });
    },
  });

  const toggleEditMode = useCallback(() => {
    if (!canEdit) return;
    setIsEditMode(!isEditMode);
    
    if (!isEditMode) {
      // Scan page for editable elements
      scanEditableElements();
    } else {
      // Clean up edit mode
      setActiveElement(null);
      removeEditOverlays();
    }
  }, [isEditMode, canEdit]);

  const scanEditableElements = useCallback(() => {
    const elements: EditableElement[] = [];
    
    // Scan for text elements
    document.querySelectorAll('[data-editable="text"]').forEach((el, index) => {
      elements.push({
        id: `text-${index}`,
        type: 'text',
        selector: `[data-editable="text"]:nth-child(${index + 1})`,
        currentValue: el.textContent || '',
        label: el.getAttribute('data-label') || 'Texto'
      });
    });

    // Scan for image elements
    document.querySelectorAll('[data-editable="image"]').forEach((el, index) => {
      const img = el as HTMLImageElement;
      elements.push({
        id: `image-${index}`,
        type: 'image',
        selector: `[data-editable="image"]:nth-child(${index + 1})`,
        currentValue: img.src || '',
        label: el.getAttribute('data-label') || 'Imagen'
      });
    });

    // Scan for color elements
    document.querySelectorAll('[data-editable="color"]').forEach((el, index) => {
      const computed = window.getComputedStyle(el);
      elements.push({
        id: `color-${index}`,
        type: 'color',
        selector: `[data-editable="color"]:nth-child(${index + 1})`,
        currentValue: computed.backgroundColor || computed.color,
        label: el.getAttribute('data-label') || 'Color'
      });
    });

    setEditableElements(elements);
    addEditOverlays();
  }, []);

  const addEditOverlays = useCallback(() => {
    document.querySelectorAll('[data-editable]').forEach((el) => {
      const overlay = document.createElement('div');
      overlay.className = 'inline-edit-overlay';
      overlay.style.cssText = `
        position: absolute;
        border: 2px dashed #3b82f6;
        background: rgba(59, 130, 246, 0.1);
        pointer-events: none;
        z-index: 9999;
        transition: all 0.2s ease;
      `;
      
      const rect = el.getBoundingClientRect();
      overlay.style.top = `${rect.top + window.scrollY}px`;
      overlay.style.left = `${rect.left + window.scrollX}px`;
      overlay.style.width = `${rect.width}px`;
      overlay.style.height = `${rect.height}px`;
      
      document.body.appendChild(overlay);
      
      // Add click handler to element
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        const parent = el.parentNode as Element;
        const siblings = parent ? Array.from(parent.children) : [];
        const elementId = `${el.getAttribute('data-editable')}-${siblings.indexOf(el as Element)}`;
        setActiveElement(elementId);
      });
    });
  }, []);

  const removeEditOverlays = useCallback(() => {
    document.querySelectorAll('.inline-edit-overlay').forEach(overlay => {
      overlay.remove();
    });
  }, []);

  const updateElement = useCallback((elementId: string, newValue: string, property?: string) => {
    const element = editableElements.find(el => el.id === elementId);
    if (!element) return;

    const domElement = document.querySelector(element.selector);
    if (!domElement) return;

    // Apply changes to DOM
    switch (element.type) {
      case 'text':
        domElement.textContent = newValue;
        break;
      case 'image':
        (domElement as HTMLImageElement).src = newValue;
        break;
      case 'color':
        if (property === 'background') {
          (domElement as HTMLElement).style.backgroundColor = newValue;
        } else {
          (domElement as HTMLElement).style.color = newValue;
        }
        break;
      case 'size':
        (domElement as HTMLElement).style.fontSize = newValue;
        break;
      case 'spacing':
        if (property === 'margin') {
          (domElement as HTMLElement).style.margin = newValue;
        } else if (property === 'padding') {
          (domElement as HTMLElement).style.padding = newValue;
        }
        break;
    }

    // Update local state
    setPageCustomization(prev => ({
      ...prev,
      elements: {
        ...prev.elements,
        [elementId]: {
          ...prev.elements[elementId],
          [property || 'value']: newValue
        }
      }
    }));
  }, [editableElements]);

  const saveChanges = useCallback(async () => {
    if (!pageCustomization.pageId) {
      setPageCustomization(prev => ({
        ...prev,
        pageId: window.location.pathname
      }));
    }

    await saveCustomizationMutation.mutateAsync({
      ...pageCustomization,
      pageId: pageCustomization.pageId || window.location.pathname
    });
  }, [pageCustomization, saveCustomizationMutation]);

  const resetChanges = useCallback(() => {
    setPageCustomization({
      pageId: '',
      elements: {},
      styles: {}
    });
    
    // Reload page to reset DOM
    window.location.reload();
  }, []);

  return {
    isEditMode,
    canEdit,
    editableElements,
    activeElement,
    isLoading: saveCustomizationMutation.isPending,
    toggleEditMode,
    updateElement,
    saveChanges,
    resetChanges,
    setActiveElement
  };
}