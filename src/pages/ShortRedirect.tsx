import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';

const ShortRedirect = () => {
  const { code } = useParams<{ code: string }>();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const resolve = async () => {
      if (!code) {
        setError('Código no válido');
        return;
      }
      const { data, error: dbError } = await supabase.rpc('resolve_short_link', { p_code: code });

      if (dbError || !data) {
        setError('Enlace no encontrado');
        return;
      }

      window.location.replace(data);
    };
    resolve();
  }, [code]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted">
      <div className="text-center">
        {error ? (
          <>
            <h1 className="text-2xl font-semibold text-foreground mb-2">{error}</h1>
            <a href="/" className="text-muted-foreground underline">Volver al inicio</a>
          </>
        ) : (
          <p className="text-muted-foreground">Redirigiendo…</p>
        )}
      </div>
    </div>
  );
};

export default ShortRedirect;
