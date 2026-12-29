import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Mail, MapPin, Phone, Search } from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { DIRECTORY_SECTORS, getProfessionalExamples, getProfessionalTypeLabel, matchesProfessionalSearch } from '@/lib/professionals';

const initials = (name: string) =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join('') || 'P';

const Professionals = () => {
  const [params, setParams] = useSearchParams();
  const sector = DIRECTORY_SECTORS.some((s) => s.value === params.get('sector')) ? params.get('sector')! : 'all';
  const query = params.get('q') ?? '';
  const zone = params.get('zona') ?? '';

  useEffect(() => {
    document.title = 'Encuentra tu profesional | PisoGo';
  }, []);

  const setParam = (key: string, value: string) =>
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      if (value && value !== 'all') next.set(key, value);
      else next.delete(key);
      return next;
    }, { replace: true });

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['professionals', sector],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('list_professionals', {
        p_trade: sector === 'all' ? undefined : sector,
      });
      if (error) throw error;
      return data ?? [];
    },
  });

  const results = (data ?? []).filter((pro) => matchesProfessionalSearch(pro, query, zone));

  return (
    <div className="min-h-screen bg-muted">
      <Header />
      <main className="container mx-auto px-4 py-8 max-w-5xl">
        <div className="mb-6 text-center">
          <h1 className="text-3xl font-bold text-foreground">Encuentra tu profesional</h1>
          <p className="mt-2 text-muted-foreground">
            Elige el sector y cuéntanos qué necesitas para tu vivienda.
          </p>
        </div>

        <Card className="mb-6 border-0 shadow-lg">
          <CardContent className="grid gap-3 p-4 md:grid-cols-[1fr_1.4fr_1fr]">
            <div className="space-y-1.5">
              <label htmlFor="pro-sector" className="text-sm font-medium text-foreground">Sector</label>
              <Select value={sector} onValueChange={(v) => setParam('sector', v)}>
                <SelectTrigger id="pro-sector" aria-label="Sector" className="h-12 text-foreground">
                  <SelectValue>{sector === 'all' ? 'Todos los sectores' : getProfessionalTypeLabel(sector)}</SelectValue>
                </SelectTrigger>
                <SelectContent className="max-h-72">
                  <SelectItem value="all">Todos los sectores</SelectItem>
                  {DIRECTORY_SECTORS.map((s) => (
                    <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <label htmlFor="pro-query" className="text-sm font-medium text-foreground">¿Qué necesitas?</label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="pro-query"
                  value={query}
                  onChange={(e) => setParam('q', e.target.value)}
                  placeholder={sector === 'all' ? 'Ej. cocinas, aire acondicionado, goteras' : `Ej. ${getProfessionalExamples(sector)}`}
                  className="h-12 pl-9"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <label htmlFor="pro-zone" className="text-sm font-medium text-foreground">¿Dónde?</label>
              <div className="relative">
                <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="pro-zone"
                  value={zone}
                  onChange={(e) => setParam('zona', e.target.value)}
                  placeholder="Ciudad o municipio"
                  className="h-12 pl-9"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {isLoading && <p className="text-center text-muted-foreground">Buscando profesionales…</p>}

        {isError && (
          <div className="text-center">
            <p className="mb-3 text-muted-foreground">No hemos podido cargar los profesionales.</p>
            <Button variant="outline" onClick={() => refetch()}>Reintentar</Button>
          </div>
        )}

        {!isLoading && !isError && (
          <>
            <p className="mb-3 text-sm text-muted-foreground" role="status">
              {results.length === 1 ? '1 profesional encontrado' : `${results.length} profesionales encontrados`}
            </p>
            {results.length === 0 ? (
              <Card className="border-0 shadow">
                <CardContent className="p-8 text-center">
                  <p className="font-medium text-foreground">No hay profesionales que coincidan con tu búsqueda</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Prueba con otras palabras, otro sector o quita la zona.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <ul className="grid gap-4 md:grid-cols-2">
                {results.map((pro) => (
                  <li key={pro.user_id}>
                    <Card className="h-full border-0 shadow-lg">
                      <CardContent className="flex h-full flex-col gap-3 p-4">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-16 w-16 shrink-0 border border-border">
                            {pro.logo_url && <AvatarImage src={pro.logo_url} alt={`Logo de ${pro.business_name}`} className="object-cover" />}
                            <AvatarFallback className="bg-primary text-lg font-semibold text-primary-foreground">
                              {initials(pro.business_name)}
                            </AvatarFallback>
                          </Avatar>
                          <div className="min-w-0">
                            <h2 className="truncate text-lg font-semibold text-foreground">{pro.business_name}</h2>
                            <Badge variant="outline" className="mt-1">{getProfessionalTypeLabel(pro.trade)}</Badge>
                          </div>
                        </div>
                        {pro.work_location && (
                          <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                            <MapPin className="h-4 w-4 shrink-0" />
                            {pro.work_location}
                            {pro.travel_radius_km ? ` · se desplaza hasta ${pro.travel_radius_km} km` : ''}
                          </p>
                        )}
                        <div className="flex flex-wrap gap-1.5">
                          {pro.keywords.map((k) => <Badge key={k} variant="secondary">{k}</Badge>)}
                        </div>
                        <div className="mt-auto flex flex-wrap gap-2 pt-1">
                          {pro.phone && (
                            <Button asChild className="flex-1">
                              <a href={`tel:${pro.phone.replace(/[^+\d]/g, '')}`}>
                                <Phone className="mr-2 h-4 w-4" />{pro.phone}
                              </a>
                            </Button>
                          )}
                          {pro.email && (
                            <Button asChild variant="outline" className="flex-1">
                              <a href={`mailto:${pro.email}`}>
                                <Mail className="mr-2 h-4 w-4" />Enviar correo
                              </a>
                            </Button>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default Professionals;
