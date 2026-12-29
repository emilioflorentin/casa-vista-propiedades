// ============= Roomie Finder account page =============

import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Header from '@/components/roomie/RoomieHeader';
import Footer from '@/components/roomie/RoomieFooter';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';
import { saveSeeker } from '@/utils/roomieSeeker';
import PrivacyConsent from '@/components/PrivacyConsent';

const passwordOk = (p: string) =>
  p.length >= 8 && /[a-z]/.test(p) && /[A-Z]/.test(p) && /[0-9]/.test(p) && /[^A-Za-z0-9]/.test(p);

const RoomieRegister = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { signUp, signIn, user } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>(params.get('mode') === 'register' ? 'register' : 'login');
  const [saving, setSaving] = useState(false);
  const [privacyAccepted, setPrivacyAccepted] = useState(false);

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  const [f, setF] = useState({
    full_name: '', email: '', password: '', phone: '', age: '', gender: 'other',
    occupation: 'works', budget_max: '', desired_area: '', move_in_date: '', bio: '',
  });
  const set = (k: string, v: string) => setF((p) => ({ ...p, [k]: v }));

  useEffect(() => {
    document.title = mode === 'register'
      ? 'Crear cuenta | Roomie Finder by PisoGo'
      : 'Entrar | Roomie Finder by PisoGo';
  }, [mode]);

  useEffect(() => {
    if (user) navigate('/roomie-finder', { replace: true });
  }, [user, navigate]);

  const register = async () => {
    if (!f.full_name.trim()) { toast.error('El nombre es obligatorio'); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) { toast.error('Introduce un email válido'); return; }
    if (!f.phone.trim()) { toast.error('El teléfono es obligatorio'); return; }
    if (!passwordOk(f.password)) {
      toast.error('La contraseña debe tener mínimo 8 caracteres, con mayúscula, minúscula, número y símbolo');
      return;
    }
    if (!privacyAccepted) { toast.error('Debes aceptar la política de privacidad'); return; }
    setSaving(true);
    try {
      const { error } = await signUp(f.email.trim(), f.password, f.full_name.trim(), 'particular', undefined, 'roomie');
      if (error) { toast.error(error); return; }
      // Guardar también la ficha de búsqueda para poder dar "me gusta" desde ya
      try {
        await saveSeeker({
          full_name: f.full_name.trim(),
          phone: f.phone.trim(),
          age: f.age ? Number(f.age) : null,
          gender: f.gender,
          occupation: f.occupation,
          schedule: 'mixed',
          social_level: 'balanced',
          smoker: false,
          has_pets: false,
          cleanliness: 'normal',
          languages: ['Español'],
          budget_max: f.budget_max ? Number(f.budget_max) : null,
          desired_area: f.desired_area,
          move_in_date: f.move_in_date || null,
          bio: f.bio,
        });
      } catch (e) {
        console.error('No se pudo guardar la ficha de búsqueda', e);
      }
      toast.success('Cuenta de Roomie Finder creada. Revisa tu email para confirmarla.');
      setMode('login');
    } finally { setSaving(false); }
  };

  const login = async () => {
    if (!loginEmail.trim() || !loginPassword) { toast.error('Introduce email y contraseña'); return; }
    setSaving(true);
    try {
      const { error } = await signIn(loginEmail.trim(), loginPassword);
      if (error) { toast.error(error); return; }
      navigate('/roomie-finder');
    } finally { setSaving(false); }
  };

  return (
    <div className="min-h-screen bg-muted">
      <Header />
      <main className="container mx-auto px-6 py-10 max-w-xl">
        <h1 className="text-3xl font-bold text-foreground mb-2">Tu cuenta de Roomie Finder</h1>
        <p className="text-muted-foreground mb-6">
          Acceso independiente de PisoGo: sirve tanto si buscas habitación como si publicas una.
        </p>

        {mode === 'login' ? (
          <>
            <Card>
              <CardHeader><CardTitle>Entrar a Roomie Finder</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="le">Email</Label>
                  <Input id="le" type="email" value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="lp">Contraseña</Label>
                  <Input id="lp" type="password" value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} />
                </div>
                <Button className="w-full bg-roomie-green text-white hover:bg-roomie-ink" onClick={login} disabled={saving}>
                  {saving ? 'Entrando...' : 'Entrar'}
                </Button>
              </CardContent>
            </Card>

            <p className="mt-5 text-center text-sm text-muted-foreground">
              ¿Aún no tienes cuenta?{' '}
              <Button
                type="button"
                variant="link"
                onClick={() => setMode('register')}
                className="h-auto p-0 whitespace-normal font-bold text-primary underline underline-offset-4"
              >
                Crear cuenta de Roomie Finder
              </Button>
            </p>
          </>
        ) : (
          <>
            <Card>
              <CardHeader><CardTitle>Crear cuenta de Roomie Finder</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="rn">Nombre completo *</Label>
                    <Input id="rn" maxLength={100} value={f.full_name} onChange={(e) => set('full_name', e.target.value)} />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="rp">Teléfono *</Label>
                    <Input id="rp" maxLength={30} value={f.phone} onChange={(e) => set('phone', e.target.value)} placeholder="600 000 000" />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="re">Email *</Label>
                  <Input id="re" type="email" maxLength={255} value={f.email} onChange={(e) => set('email', e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="rpw">Contraseña *</Label>
                  <Input id="rpw" type="password" value={f.password} onChange={(e) => set('password', e.target.value)} />
                  <p className="text-xs text-muted-foreground">Mínimo 8 caracteres, con mayúscula, minúscula, número y símbolo.</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="ra">Edad</Label>
                    <Input id="ra" type="number" value={f.age} onChange={(e) => set('age', e.target.value)} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Género</Label>
                    <Select value={f.gender} onValueChange={(v) => set('gender', v)}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="female">Mujer</SelectItem>
                        <SelectItem value="male">Hombre</SelectItem>
                        <SelectItem value="other">Otro</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label>Ocupación</Label>
                    <Select value={f.occupation} onValueChange={(v) => set('occupation', v)}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="works">Trabajo</SelectItem>
                        <SelectItem value="studies">Estudio</SelectItem>
                        <SelectItem value="both">Trabajo y estudio</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="rb">Presupuesto máx. (€)</Label>
                    <Input id="rb" type="number" value={f.budget_max} onChange={(e) => set('budget_max', e.target.value)} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="rz">Zona deseada</Label>
                    <Input id="rz" value={f.desired_area} onChange={(e) => set('desired_area', e.target.value)} placeholder="Granada centro" />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="rd">Fecha de entrada</Label>
                    <Input id="rd" type="date" value={f.move_in_date} onChange={(e) => set('move_in_date', e.target.value)} />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="rbio">Sobre mí</Label>
                  <Textarea id="rbio" rows={3} maxLength={1000} value={f.bio} onChange={(e) => set('bio', e.target.value)} />
                </div>
                <PrivacyConsent id="roomie-register-privacy" checked={privacyAccepted} onChange={setPrivacyAccepted} />
                <Button className="w-full bg-roomie-green text-white hover:bg-roomie-ink" onClick={register} disabled={saving}>
                  {saving ? 'Creando cuenta...' : 'Crear mi cuenta de Roomie Finder'}
                </Button>
                <p className="text-xs text-muted-foreground text-center">
                  Al registrarte también se crea tu ficha de búsqueda, que podrás completar en "Mi ficha".
                </p>
              </CardContent>
            </Card>

            <p className="mt-5 text-center text-sm text-muted-foreground">
              ¿Ya tienes cuenta?{' '}
              <Button
                type="button"
                variant="link"
                onClick={() => setMode('login')}
                className="h-auto p-0 font-bold text-primary underline underline-offset-4"
              >
                Entrar
              </Button>
            </p>
          </>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default RoomieRegister;