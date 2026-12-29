import { useEffect, useState } from 'react';
import { FileText } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

/** Shows a cost receipt through a short-lived link: the receipts folder is private. */
const ReceiptLink = ({ url, index }: { url: string; index: number }) => {
  const [signedUrl, setSignedUrl] = useState<string | null>(null);
  const lower = url.toLowerCase();
  const isPdf = lower.includes('.pdf');
  const isDoc = lower.includes('.doc');

  useEffect(() => {
    let cancelled = false;
    const path = decodeURIComponent((url.split('/cost-receipts/')[1] || '').split('?')[0]);
    if (!path) return;
    supabase.storage
      .from('cost-receipts')
      .createSignedUrl(path, 3600)
      .then(({ data }) => {
        if (!cancelled) setSignedUrl(data?.signedUrl ?? null);
      });
    return () => {
      cancelled = true;
    };
  }, [url]);

  if (!signedUrl) {
    return <div className="h-20 w-full animate-pulse rounded-lg border bg-muted" aria-label="Cargando justificante" />;
  }

  if (isPdf || isDoc) {
    return (
      <a
        href={signedUrl}
        target="_blank"
        rel="noopener noreferrer"
        download
        className="flex h-20 items-center justify-center rounded-lg border bg-muted text-xs text-muted-foreground hover:bg-muted"
      >
        <FileText className="mr-1 h-6 w-6" />
        {isPdf ? 'PDF' : 'DOC'}
      </a>
    );
  }

  return (
    <a href={signedUrl} target="_blank" rel="noopener noreferrer">
      <img src={signedUrl} alt={`Justificante ${index + 1}`} className="h-20 w-full rounded-lg border object-cover" />
    </a>
  );
};

export default ReceiptLink;
