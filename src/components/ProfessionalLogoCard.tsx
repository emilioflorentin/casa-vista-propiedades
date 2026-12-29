import { useRef } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { FunctionsHttpError } from '@supabase/supabase-js';
import { ImageUp } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { logoChangeStatus } from '@/lib/professionals';

const MAX_SIDE = 512;

/** Reduce el logo a 512 px como máximo, conservando la transparencia. */
const resizeLogo = async (file: File): Promise<Blob> => {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('No se ha podido leer la imagen.');
  return blob;
};

const ProfessionalLogoCard = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const inputRef = useRef<HTMLInputElement>(null);

  const { data: history = [], isLoading } = useQuery({
    queryKey: ['professional-logo', user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('professional_logo_changes')
        .select('logo_url, created_at')
        .eq('user_id', user!.id)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const status = logoChangeStatus(history.map((h) => h.created_at));
  const currentLogo = history[0]?.logo_url;

  const upload = useMutation({
    mutationFn: async (file: File) => {
      if (!file.type.startsWith('image/')) throw new Error('Elige un archivo de imagen.');
      const body = new FormData();
      body.append('file', await resizeLogo(file), 'logo.png');
      const { error } = await supabase.functions.invoke('professional-logo', { body });
      if (error) {
        const details = error instanceof FunctionsHttpError ? await error.context.json().catch(() => null) : null;
        throw new Error(details?.error || 'No se ha podido subir el logo.');
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['professional-logo'] });
      queryClient.invalidateQueries({ queryKey: ['professionals'] });
      toast({ title: 'Logo actualizado' });
    },
    onError: (e: Error) => toast({ title: e.message, variant: 'destructive' }),
  });

  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (
      status.hasLogo &&
      !window.confirm(`Solo puedes cambiar el logo 2 veces cada 6 meses. Te quedan ${status.changesLeft}. ¿Cambiarlo ahora?`)
    ) return;
    upload.mutate(file);
  };

  return (
    <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ImageUp className="w-5 h-5" />
          Logo profesional
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <Avatar className="h-24 w-24 shrink-0 border border-border">
          {currentLogo && <AvatarImage src={currentLogo} alt="Tu logo" className="object-cover" />}
          <AvatarFallback className="bg-muted text-xs text-muted-foreground">Sin logo</AvatarFallback>
        </Avatar>
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">
            Tu logo aparece junto a tu nombre en el buscador de profesionales.
          </p>
          <p className="text-sm text-foreground" role="status">
            {!status.hasLogo
              ? 'Sube tu logo. Después podrás cambiarlo 2 veces cada 6 meses.'
              : status.canUpload
                ? `Te ${status.changesLeft === 1 ? 'queda 1 cambio' : `quedan ${status.changesLeft} cambios`} en este periodo de 6 meses.`
                : `Has usado tus 2 cambios. Podrás cambiarlo de nuevo el ${status.nextAllowedAt!.toLocaleDateString('es-ES')}.`}
          </p>
          <input ref={inputRef} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={onFile} aria-label="Archivo del logo" />
          <Button
            type="button"
            variant="outline"
            disabled={isLoading || upload.isPending || !status.canUpload}
            onClick={() => inputRef.current?.click()}
          >
            {upload.isPending ? 'Subiendo…' : status.hasLogo ? 'Cambiar logo' : 'Subir logo'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default ProfessionalLogoCard;
