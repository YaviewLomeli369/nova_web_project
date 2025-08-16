import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Edit3, Save, X, Palette, Type, Layout, Eye, EyeOff } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { EditableElement } from "@/hooks/use-inline-editor";

interface InlineEditorProps {
  isEditMode: boolean;
  canEdit: boolean;
  editableElements: EditableElement[];
  activeElement: string | null;
  toggleEditMode: () => void;
  selectElement: (elementId: string) => void;
  updateElementValue: (elementId: string, newValue: string) => void;
  saveCustomization: (elementId: string) => void;
  isLoading: boolean;
}

export function InlineEditor({
  isEditMode,
  canEdit,
  editableElements,
  activeElement,
  toggleEditMode,
  selectElement,
  updateElementValue,
  saveCustomization,
  isLoading,
}: InlineEditorProps) {
  const { toast } = useToast();
  const [editingValue, setEditingValue] = useState("");

  if (!canEdit) return null;

  const activeElementData = editableElements.find(el => el.id === activeElement);

  const handleElementClick = (elementId: string) => {
    selectElement(elementId);
    const element = editableElements.find(el => el.id === elementId);
    if (element) {
      setEditingValue(element.currentValue);
    }
  };

  const handleSave = () => {
    if (activeElement) {
      updateElementValue(activeElement, editingValue);
      saveCustomization(activeElement);
      toast({
        title: "Elemento actualizado",
        description: "Los cambios se han guardado correctamente",
      });
    }
  };

  const handleCancel = () => {
    selectElement("");
    setEditingValue("");
  };

  const getElementIcon = (elementType: string) => {
    switch (elementType) {
      case 'text':
        return <Type className="w-4 h-4" />;
      case 'color':
        return <Palette className="w-4 h-4" />;
      case 'spacing':
        return <Layout className="w-4 h-4" />;
      default:
        return <Edit3 className="w-4 h-4" />;
    }
  };

  return (
    <div className="fixed top-4 right-4 z-50 w-80" style={{ display: 'none' }}>
      {/* Toggle Button */}
      <div className="mb-4">
        <Button
          onClick={toggleEditMode}
          variant={isEditMode ? "destructive" : "default"}
          size="lg"
          className="w-full"
        >
          {isEditMode ? (
            <>
              <EyeOff className="w-4 h-4 mr-2" />
              Salir del Modo Edición
            </>
          ) : (
            <>
              <Eye className="w-4 h-4 mr-2" />
              Modo Edición
            </>
          )}
        </Button>
      </div>

      {/* Editor Panel */}
      {isEditMode && (
        <Card className="bg-white shadow-xl border-2">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <Edit3 className="w-5 h-5" />
              Editor Visual
            </CardTitle>
            <p className="text-sm text-gray-600">
              Haz clic en cualquier elemento para editarlo
            </p>
          </CardHeader>
          
          <CardContent className="space-y-4">
            {/* Elements List */}
            {editableElements.length > 0 && (
              <div className="space-y-2">
                <Label className="text-sm font-medium">
                  Elementos Editables ({editableElements.length})
                </Label>
                <div className="max-h-40 overflow-y-auto space-y-1">
                  {editableElements.map((element) => (
                    <Button
                      key={element.id}
                      variant={activeElement === element.id ? "default" : "outline"}
                      size="sm"
                      className="w-full justify-start text-left h-auto py-2"
                      onClick={() => handleElementClick(element.id)}
                    >
                      <div className="flex items-center gap-2 w-full">
                        {getElementIcon(element.elementType)}
                        <div className="flex-1 min-w-0">
                          <div className="text-xs font-medium truncate">
                            {element.label}
                          </div>
                          <div className="text-xs text-gray-500 capitalize">
                            {element.type}
                          </div>
                        </div>
                        <Badge variant="secondary" className="text-xs">
                          {element.elementType}
                        </Badge>
                      </div>
                    </Button>
                  ))}
                </div>
              </div>
            )}

            {/* Active Element Editor */}
            {activeElementData && (
              <div className="space-y-3 border-t pt-4">
                <div className="flex items-center gap-2">
                  {getElementIcon(activeElementData.elementType)}
                  <Label className="text-sm font-medium">
                    Editando: {activeElementData.label}
                  </Label>
                </div>

                {/* Text Editor */}
                {activeElementData.elementType === 'text' && (
                  <div className="space-y-2">
                    <Label htmlFor="edit-text" className="text-xs">
                      Contenido del Texto
                    </Label>
                    {activeElementData.type === 'text' ? (
                      <Textarea
                        id="edit-text"
                        value={editingValue}
                        onChange={(e) => setEditingValue(e.target.value)}
                        placeholder="Escribe el nuevo texto..."
                        className="min-h-[60px]"
                      />
                    ) : (
                      <Input
                        id="edit-text"
                        value={editingValue}
                        onChange={(e) => setEditingValue(e.target.value)}
                        placeholder="Fuente (ej: Arial, sans-serif)"
                      />
                    )}
                  </div>
                )}

                {/* Color Editor */}
                {activeElementData.elementType === 'color' && (
                  <div className="space-y-2">
                    <Label htmlFor="edit-color" className="text-xs">
                      Color ({activeElementData.property})
                    </Label>
                    <div className="flex gap-2">
                      <Input
                        id="edit-color"
                        type="color"
                        value={editingValue.startsWith('#') ? editingValue : '#000000'}
                        onChange={(e) => setEditingValue(e.target.value)}
                        className="w-16 h-10 p-1"
                      />
                      <Input
                        value={editingValue}
                        onChange={(e) => setEditingValue(e.target.value)}
                        placeholder="#000000 o rgb(0,0,0)"
                        className="flex-1"
                      />
                    </div>
                  </div>
                )}

                {/* Size Editor */}
                {activeElementData.elementType === 'size' && (
                  <div className="space-y-2">
                    <Label htmlFor="edit-size" className="text-xs">
                      Tamaño (px, em, rem, %)
                    </Label>
                    <Input
                      id="edit-size"
                      value={editingValue}
                      onChange={(e) => setEditingValue(e.target.value)}
                      placeholder="16px, 1em, 1rem, 100%"
                    />
                  </div>
                )}

                {/* Spacing Editor */}
                {activeElementData.elementType === 'spacing' && (
                  <div className="space-y-2">
                    <Label htmlFor="edit-spacing" className="text-xs">
                      Espaciado ({activeElementData.property})
                    </Label>
                    <Input
                      id="edit-spacing"
                      value={editingValue}
                      onChange={(e) => setEditingValue(e.target.value)}
                      placeholder="10px, 1em, 10px 20px"
                    />
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex gap-2 pt-2">
                  <Button
                    onClick={handleSave}
                    disabled={isLoading}
                    size="sm"
                    className="flex-1"
                  >
                    <Save className="w-4 h-4 mr-1" />
                    {isLoading ? "Guardando..." : "Guardar"}
                  </Button>
                  <Button
                    onClick={handleCancel}
                    variant="outline"
                    size="sm"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            )}

            {/* Instructions */}
            {editableElements.length === 0 && (
              <div className="text-center py-4 text-gray-500">
                <Edit3 className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">
                  No se encontraron elementos editables en esta página.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}