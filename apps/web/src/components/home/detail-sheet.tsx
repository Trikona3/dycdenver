import type { ReactElement, ReactNode } from 'react';
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

export function DetailSheet({ title, trigger, children }: {
  title: string;
  trigger: ReactElement;
  children: ReactNode;
}) {
  return (
    <Dialog>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="detail-sheet" aria-describedby={undefined}>
        <DialogTitle>{title}</DialogTitle>
        <div className="detail-sheet-body">{children}</div>
      </DialogContent>
    </Dialog>
  );
}
