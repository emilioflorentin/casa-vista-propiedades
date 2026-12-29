import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Cookies from 'js-cookie';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { needsAnswer, onConsentChange, readChoice, saveChoices, type Purpose } from '@/lib/consent';

const PURPOSES: Purpose[] = ['analytics'];
const POLICY_ROUTES = ['/politica-cookies', '/privacy-policy', '/aviso-legal'];

const gpcActive = () => 'globalPrivacyControl' in navigator && navigator.globalPrivacyControl === true;
const preferencesGranted = () => Cookies.get('cookie_consent') === 'accepted';

const CookieBanner = () => {
  const [showBanner, setShowBanner] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [preferences, setPreferences] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const { pathname } = useLocation();

  const refresh = useCallback(() => {
    void needsAnswer(PURPOSES).then((needed) => {
      setShowBanner(needed || Cookies.get('cookie_consent') === undefined);
    });
  }, []);

  useEffect(() => {
    refresh();
    return onConsentChange(refresh);
  }, [refresh]);

  // Permanent "Configuración de cookies" links open the settings without reloading.
  useEffect(() => {
    const open = () => {
      setAnalytics(readChoice('analytics') === 'granted');
      setPreferences(preferencesGranted());
      setSettingsOpen(true);
    };
    window.addEventListener('open-cookie-settings', open);
    return () => window.removeEventListener('open-cookie-settings', open);
  }, []);

  // On the policy pages the panel must never cover the end of the text.
  useEffect(() => {
    const onPolicy = POLICY_ROUTES.includes(pathname);
    const height = showBanner && onPolicy ? panelRef.current?.offsetHeight ?? 0 : 0;
    document.body.style.paddingBottom = height ? `${height}px` : '';
    return () => {
      document.body.style.paddingBottom = '';
    };
  }, [showBanner, pathname]);

  const apply = (allowAnalytics: boolean, allowPreferences: boolean) => {
    saveChoices({ analytics: allowAnalytics ? 'granted' : 'denied' });
    Cookies.set('cookie_consent', allowPreferences ? 'accepted' : 'rejected', {
      expires: allowPreferences ? 365 : 183,
      sameSite: 'strict',
      secure: window.location.protocol === 'https:',
    });
    if (allowPreferences) {
      window.dispatchEvent(new CustomEvent('cookies-accepted'));
    } else {
      Object.keys(Cookies.get())
        .filter((name) => name === 'user_id' || name.startsWith('favorites_'))
        .forEach((name) => Cookies.remove(name));
      window.dispatchEvent(new CustomEvent('cookies-rejected'));
    }
    setShowBanner(false);
    setSettingsOpen(false);
  };

  const openSettings = () => {
    setAnalytics(readChoice('analytics') === 'granted');
    setPreferences(preferencesGranted());
    setSettingsOpen(true);
  };

  const gpc = typeof navigator !== 'undefined' && gpcActive();

  return (
    <>
      {showBanner && !settingsOpen && (
        <div ref={panelRef} className="fixed bottom-0 left-0 right-0 z-50 p-3 md:p-4" role="region" aria-label="Aviso de cookies">
          <Card className="mx-auto max-w-4xl border-primary/20 bg-background/95 shadow-lg backdrop-blur-sm">
            <CardContent className="p-4 md:p-6">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div className="flex-1">
                  <h3 className="mb-1.5 font-semibold text-foreground">Tu privacidad</h3>
                  <p className="text-sm text-muted-foreground">
                    Usamos cookies y almacenamiento propios necesarios para que la web funcione. Contamos las visitas
                    sin identificarte. Si aceptas, también medimos clics, guardamos tus favoritos en este navegador y
                    contamos visitantes únicos en las estadísticas de los anuncios. Esto nos ayuda a mejorar la web.{' '}
                    <Link to="/politica-cookies" className="text-primary underline">Política de cookies</Link>{' · '}
                    <Link to="/privacy-policy" className="text-primary underline">Política de privacidad</Link>
                  </p>
                </div>
                <div className="flex flex-col gap-2">
                  <div className="grid grid-cols-2 gap-2">
                    <Button onClick={() => apply(false, false)} className="whitespace-nowrap">Rechazar todo</Button>
                    <Button onClick={() => apply(true, true)} className="whitespace-nowrap">Aceptar todo</Button>
                  </div>
                  <Button variant="ghost" size="sm" onClick={openSettings}>Configurar cookies</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <Dialog open={settingsOpen} onOpenChange={setSettingsOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Configuración de cookies</DialogTitle>
            <DialogDescription>Elige qué permites. Puedes cambiarlo cuando quieras desde el pie de la página.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-4 rounded-lg border border-border p-3">
              <div>
                <p className="text-sm font-medium text-foreground">Necesarias</p>
                <p className="text-xs text-muted-foreground">Sesión, idioma y tu elección sobre cookies. Siempre activas.</p>
              </div>
              <span className="text-xs font-medium text-muted-foreground">Siempre activas</span>
            </div>
            <div className="flex items-start justify-between gap-4 rounded-lg border border-border p-3">
              <div>
                <p className="text-sm font-medium text-foreground">Preferencias, proporcionadas por PisoGo</p>
                <p className="text-xs text-muted-foreground">Guardan tus anuncios favoritos en este navegador.</p>
              </div>
              <Switch checked={preferences} onCheckedChange={setPreferences} aria-label="Cookies de preferencias" />
            </div>
            <div className="flex items-start justify-between gap-4 rounded-lg border border-border p-3">
              <div>
                <p className="text-sm font-medium text-foreground">Analítica, proporcionada por Lovable y PisoGo</p>
                <p className="text-xs text-muted-foreground">
                  Contamos las visitas sin identificarte. Si la activas, medimos también clics y visitantes únicos por anuncio.
                </p>
                {gpc && (
                  <p className="mt-1 text-xs text-muted-foreground">
                    Tu navegador envía una señal de privacidad (Global Privacy Control), así que permanece desactivada.
                  </p>
                )}
              </div>
              <Switch checked={!gpc && analytics} onCheckedChange={setAnalytics} disabled={gpc} aria-label="Analítica" />
            </div>
          </div>
          <DialogFooter>
            <Button onClick={() => apply(!gpc && analytics, preferences)}>Guardar elección</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default CookieBanner;
