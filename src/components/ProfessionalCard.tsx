import { useEffect, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Briefcase } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useProfessionalProfile } from '@/hooks/useProfessionalProfile';
import { getProfessionalTypeLabel, isValidRadius, parseKeywords } from '@/lib/professionals';

const ProfessionalCard = () => {
  const { data: pro } = useProfessionalProfile();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [workLocation, setWorkLocation] = useState('');
  const [radius, setRadius] = useState('10');
  const [keywordsText, setKeywordsText] = useState('');

  useEffect(() => {
    if (!pro) return;
    setWorkLocation(pro.work_location);
    setRadius(String(pro.travel_radius_km));
    setKeywordsText(pro.keywords.join(', '));
  }, [pro]);

  const save = useMutation({
    mutationFn: async () => {
      const keywords = parseKeywords(keywordsText);
      if (!workLocation.trim()) throw new Error('Indica dónde trabajas.');
      if (!isValidRadius(radius)) throw new Error('El radio de desplazamiento debe estar entre 1 y 500 km.');
      if (keywords.length === 0) throw new Error('Añade al menos una palabra clave.');
      const { error } = await supabase
        .from('professional_profiles')
        .update({ work_location: workLocation.trim().slice(0, 150), travel_radius_km: Number(radius), keywords })
        .eq('user_id', pro!.user_id);
      if (error) throw new Error('No se han podido guardar los cambios.');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['professional-profile'] });
      toast({ title: 'Datos profesionales guardados' });
    },
    onError: (e: Error) => toast({ title: e.message, variant: 'destructive' }),
  });

  if (!pro) return null;
  const keywords = parseKeywords(keywordsText);

  return (
    <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Briefcase className="w-5 h-5" />
          Datos profesionales
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-3 text-sm">
          <div><p className="text-muted-foreground">Sector</p><p className="font-medium text-foreground">{getProfessionalTypeLabel(pro.trade)}</p></div>
          <div><p className="text-muted-foreground">Empresa</p><p className="font-medium text-foreground">{pro.business_name || '—'}</p></div>
          <div><p className="text-muted-foreground">CIF/NIF</p><p className="font-medium text-foreground">{pro.tax_id}</p></div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-2">
            <label htmlFor="pro-location" className="text-sm font-medium text-foreground">Dónde trabajas</label>
            <Input id="pro-location" value={workLocation} onChange={(e) => setWorkLocation(e.target.value)} />
          </div>
          <div className="space-y-2">
            <label htmlFor="pro-radius" className="text-sm font-medium text-foreground">Radio de desplazamiento (km)</label>
            <Input id="pro-radius" type="number" min={1} max={500} value={radius} onChange={(e) => setRadius(e.target.value)} />
          </div>
        </div>
        <div className="space-y-2">
          <label htmlFor="pro-keywords" className="text-sm font-medium text-foreground">Palabras clave (separadas por comas)</label>
          <Textarea id="pro-keywords" rows={3} value={keywordsText} onChange={(e) => setKeywordsText(e.target.value)} />
          <div className="flex flex-wrap gap-1.5">
            {keywords.map((k) => <Badge key={k} variant="secondary">{k}</Badge>)}
          </div>
        </div>
        <p className="text-xs text-muted-foreground">
          Apareces en el buscador de profesionales de PisoGo con tu logo (la foto de tu perfil), tu teléfono y tu
          correo. Las cuentas de oficios no pueden publicar viviendas ni habitaciones.
        </p>
        <Button onClick={() => save.mutate()} disabled={save.isPending}>
          {save.isPending ? 'Guardando…' : 'Guardar datos profesionales'}
        </Button>
      </CardContent>
    </Card>
  );
};

export default ProfessionalCard;
