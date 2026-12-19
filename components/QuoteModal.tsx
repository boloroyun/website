'use client';

import {useState} from 'react';
import {Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription} from '@/components/ui/dialog';
import QuoteFormWithAPI from '@/components/quote/QuoteFormWithAPI';

interface QuoteModalProps {
  isOpen:boolean;
  onClose:()=>void;
  productData:{id:string;title:string;sku:string};
}
export default function QuoteModal({isOpen,onClose,productData}:QuoteModalProps) {
  const [busy,setBusy] = useState(false);
  return (
    <Dialog open={isOpen} onOpenChange={open=>{if (!open && !busy) onClose();}}>
      <DialogContent className="sm:max-w-3xl max-h-[90dvh] overflow-y-auto"
        onEscapeKeyDown={event=>{if(busy) event.preventDefault();}}
        onInteractOutside={event=>{if(busy) event.preventDefault();}}>
        <DialogHeader>
          <DialogTitle>Request a Quote</DialogTitle>
          <DialogDescription>Tell us your project details for a personalized quote.</DialogDescription>
        </DialogHeader>
        {isOpen && <QuoteFormWithAPI key={productData.id} productId={productData.id} productName={productData.title} sku={productData.sku} onComplete={onClose} onSubmittingChange={setBusy}/>}
      </DialogContent>
    </Dialog>
  );
}
