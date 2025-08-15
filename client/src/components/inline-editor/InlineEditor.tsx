import { useInlineEditor } from "@/hooks/use-inline-editor";
import { EditingToolbar } from "./EditingToolbar";
import { ElementEditor } from "./ElementEditor";

export function InlineEditor() {
  const {
    isEditMode,
    canEdit,
    editableElements,
    activeElement,
    isLoading,
    toggleEditMode,
    updateElement,
    saveChanges,
    resetChanges,
    setActiveElement
  } = useInlineEditor();

  // Don't render if user can't edit
  if (!canEdit) {
    return null;
  }

  const activeElementData = editableElements.find(el => el.id === activeElement);

  return (
    <>
      <EditingToolbar
        isEditMode={isEditMode}
        isLoading={isLoading}
        onToggleEditMode={toggleEditMode}
        onSave={saveChanges}
        onReset={resetChanges}
        editableElementsCount={editableElements.length}
      />

      {activeElementData && (
        <ElementEditor
          element={activeElementData}
          isVisible={!!activeElement}
          onUpdate={updateElement}
          onClose={() => setActiveElement(null)}
        />
      )}

      {/* Global styles for edit mode */}
      {isEditMode && (
        <style>{`
          [data-editable] {
            position: relative !important;
            cursor: pointer !important;
            transition: all 0.2s ease !important;
          }
          
          [data-editable]:hover {
            outline: 2px solid #3b82f6 !important;
            outline-offset: 2px !important;
            background-color: rgba(59, 130, 246, 0.05) !important;
          }
          
          [data-editable]:before {
            content: attr(data-label) !important;
            position: absolute !important;
            top: -20px !important;
            left: 0 !important;
            background: #3b82f6 !important;
            color: white !important;
            font-size: 10px !important;
            padding: 2px 6px !important;
            border-radius: 3px !important;
            opacity: 0 !important;
            transition: opacity 0.2s ease !important;
            pointer-events: none !important;
            z-index: 1000 !important;
          }
          
          [data-editable]:hover:before {
            opacity: 1 !important;
          }
          
          body.edit-mode {
            cursor: crosshair !important;
          }
        `}</style>
      )}
    </>
  );
}