import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { ChevronDown, ThumbsUp, Eye } from "lucide-react";
import type { Faq } from "@shared/schema";

interface FaqItemProps {
  faq: Faq;
  onOpen?: () => void;
  onVoteHelpful?: () => void;
}

export function FaqItem({ faq, onOpen, onVoteHelpful }: FaqItemProps) {
  const [isOpen, setIsOpen] = useState(false);

  const handleToggle = () => {
    if (!isOpen && onOpen) {
      onOpen();
    }
    setIsOpen(!isOpen);
  };

  return (
    <Card className="w-full">
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <CollapsibleTrigger asChild>
          <div 
            className="w-full p-6 cursor-pointer hover:bg-gray-50 transition-colors"
            onClick={handleToggle}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-left font-semibold text-gray-900 pr-4">
                {faq.question}
              </h3>
              <ChevronDown 
                className={`h-5 w-5 text-gray-500 transition-transform ${
                  isOpen ? "rotate-180" : ""
                }`} 
              />
            </div>
          </div>
        </CollapsibleTrigger>
        
        <CollapsibleContent>
          <CardContent className="px-6 pb-6 pt-0">
            <div className="border-t pt-4">
              <p className="text-gray-700 leading-relaxed mb-4">
                {faq.answer}
              </p>
              
              {/* FAQ Stats and Actions */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4 text-sm text-gray-500">
                  <div className="flex items-center gap-1">
                    <Eye className="h-4 w-4" />
                    <span>{faq.views || 0} vistas</span>
                  </div>
                  
                  <div className="flex items-center gap-1">
                    <ThumbsUp className="h-4 w-4" />
                    <span>{faq.helpfulVotes || 0} votos útiles</span>
                  </div>
                </div>
                
                {onVoteHelpful && (
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      onVoteHelpful();
                    }}
                    className="flex items-center gap-2"
                  >
                    <ThumbsUp className="h-4 w-4" />
                    ¿Te fue útil?
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
}
