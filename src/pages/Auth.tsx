import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Eye, EyeOff, ArrowLeft } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import RoomieHeader from '@/components/roomie/RoomieHeader';
import RoomieFooter from '@/components/roomie/RoomieFooter';
import { supabase } from '@/integrations/supabase/client';
import PrivacyConsent from '@/components/PrivacyConsent';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PROFESSIONAL_TYPES, ProfessionalType, canPublishListings, getProfessionalExamples, getProfessionalTypeLabel, isValidRadius, isValidTaxId, normalizeTaxId, parseKeywords } from '@/lib/professionals';


const Auth = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [userType, setUserType] = useState('particular');
  const [companyName, setCompanyName] = useState('');
  const [phone, setPhone] = useState('');
  const [professionalType, setProfessionalType] = useState<ProfessionalType>('inmobiliario');
  const [taxId, setTaxId] = useState('');
  const [workLocation, setWorkLocation] = useState('');
  const [travelRadius, setTravelRadius] = useState('10');
  const [keywordsText, setKeywordsText] = useState('');
  const [platform, setPlatform] = useState('nazari');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  
  const { signIn, signUp, signInWithGoogle, user } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const roomieMode = pathname.startsWith('/roomie-finder');
  const PageHeader = roomieMode ? RoomieHeader : Header;
  const PageFooter = roomieMode ? RoomieFooter : Footer;

  useEffect(() => {
    if (roomieMode) setPlatform('roomie');
  }, [roomieMode]);

  // Redirect if already authenticated
  useEffect(() => {
    if (user) {
      if (user.email === 'multiservicios@nazarihomes.com') {
        navigate('/service-board');
      } else if (roomieMode) {
        navigate('/roomie-finder/matches');
      } else {
        navigate('/account');
      }
    }
  }, [user, navigate, roomieMode]);

  const isProfessional = !isLogin && userType === 'empresa';
  // Inmobiliarias: solicitud que aprueba PisoGo. Oficios: cuenta directa, sin publicar viviendas.
  const isCompanyRequest = isProfessional && canPublishListings(professionalType);
  const isTrade = isProfessional && !canPublishListings(professionalType);

  const validateForm = () => {
    if (!isLogin && !privacyAccepted) {
      setError('Debes aceptar la política de privacidad para continuar.');
      return false;
    }
    if (isProfessional) {
      if (!fullName.trim() || !companyName.trim() || !phone.trim() || !taxId.trim() || !workLocation.trim()) {
        setError('Por favor, completa todos los campos requeridos.');
        return false;
      }
      if (!isValidTaxId(taxId)) {
        setError('Introduce un CIF/NIF válido (por ejemplo B12345678).');
        return false;
      }
      if (!isValidRadius(travelRadius)) {
        setError('El radio de desplazamiento debe estar entre 1 y 500 km.');
        return false;
      }
      if (parseKeywords(keywordsText).length === 0) {
        setError('Añade al menos una palabra clave que describa tu trabajo.');
        return false;
      }
      if (!/^[+0-9][0-9\s-]{5,19}$/.test(phone.trim())) {
        setError('Introduce un número de teléfono válido.');
        return false;
      }
    }
    if (isCompanyRequest) {
      if (!fullName.trim() || !companyName.trim() || !email.trim() || !phone.trim()) {
        setError('Por favor, completa todos los campos requeridos.');
        return false;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        setError('Introduce un correo electrónico válido.');
        return false;
      }
      if (!/^[+0-9][0-9\s-]{5,19}$/.test(phone.trim())) {
        setError('Introduce un número de teléfono válido.');
        return false;
      }
      return true;
    }

    if (!email || !password) {
      setError('Por favor, completa todos los campos requeridos.');
      return false;
    }

    if (!isLogin && password !== confirmPassword) {
      setError('Las contraseñas no coinciden.');
      return false;
    }

    // Validación de contraseña segura solo para registro
    if (!isLogin) {
      if (password.length < 8) {
        setError('La contraseña debe tener al menos 8 caracteres.');
        return false;
      }

      if (!/[A-Z]/.test(password)) {
        setError('La contraseña debe contener al menos una letra mayúscula.');
        return false;
      }

      if (!/[a-z]/.test(password)) {
        setError('La contraseña debe contener al menos una letra minúscula.');
        return false;
      }

      if (!/[0-9]/.test(password)) {
        setError('La contraseña debe contener al menos un número.');
        return false;
      }

      if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
        setError('La contraseña debe contener al menos un carácter especial (!@#$%^&*()_+-=[]{};\':"\\|,.<>/?}');
        return false;
      }
    } else {
      // Para login, solo verificar longitud mínima
      if (password.length < 6) {
        setError('La contraseña debe tener al menos 6 caracteres.');
        return false;
      }
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!validateForm()) return;

    setLoading(true);

    try {
      if (isLogin) {
        const { error } = await signIn(email, password);
        if (error) {
          setError(error);
        } else {
          // Redirect multiservicios to service board
          if (email.toLowerCase() === 'multiservicios@nazarihomes.com') {
            navigate('/service-board');
          } else if (roomieMode) {
            navigate('/roomie-finder/matches');
          } else {
            navigate('/account');
          }
        }
      } else if (isCompanyRequest) {
        const { data, error: fnError } = await supabase.functions.invoke('company-request', {
          body: {
            companyName,
            contactName: fullName,
            email,
            phone,
            taxId: normalizeTaxId(taxId),
            workLocation: workLocation.trim(),
            travelRadiusKm: Number(travelRadius),
            keywords: parseKeywords(keywordsText),
          },
        });

        if (fnError || !data?.ok) {
          setError('No hemos podido enviar la solicitud. Escríbenos a info@nazarihomes.com o inténtalo de nuevo.');
          setLoading(false);
          return;
        }

        alert('Hemos recibido tu solicitud de cuenta profesional. Te contactaremos por teléfono o correo para validar los datos de la empresa y activar tu cuenta.');
        setIsLogin(true);
        resetForm();


      } else {
        const { error } = isTrade
          ? await signUp(email, password, fullName, 'profesional', companyName.trim(), 'nazari', {
              professional_type: professionalType,
              phone: phone.trim(),
              tax_id: normalizeTaxId(taxId),
              work_location: workLocation.trim(),
              travel_radius_km: Number(travelRadius),
              keywords: parseKeywords(keywordsText),
            })
          : await signUp(email, password, fullName, userType, companyName, platform);
        
        if (error) {
          setError(error);
        } else {
          setError('');
          alert('¡Cuenta creada! Revisa tu email para confirmar tu cuenta antes de iniciar sesión.');
          setIsLogin(true);
        }
      }
    } catch (err) {
      setError('Ocurrió un error inesperado. Por favor, inténtalo de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError('');
    setLoading(true);

    try {
      const { error } = await signInWithGoogle();
      if (error) {
        setError('Error al iniciar sesión con Google. Inténtalo de nuevo.');
      }
    } catch (err) {
      setError('Error al conectar con Google.');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setFullName('');
    setUserType('particular');
    setCompanyName('');
    setPhone('');
    setProfessionalType('inmobiliario');
    setTaxId('');
    setWorkLocation('');
    setTravelRadius('10');
    setKeywordsText('');
    setPlatform(roomieMode ? 'roomie' : 'nazari');
    setError('');
    setShowPassword(false);
    setShowConfirmPassword(false);
  };

  const toggleMode = () => {
    setIsLogin(!isLogin);
    resetForm();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-muted to-muted">
      <PageHeader />
      
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-md mx-auto">
          <Link 
            to={roomieMode ? "/roomie-finder" : "/"} 
            className="inline-flex items-center text-muted-foreground hover:text-foreground mb-6 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Volver al inicio
          </Link>

          <Card className="shadow-xl border-0 bg-white/90 backdrop-blur-sm">
            <CardHeader className="text-center pb-6">
              <CardTitle className="text-2xl font-bold text-foreground">
                {isLogin ? t('account.login') : t('account.register')}
              </CardTitle>
              <p className="text-muted-foreground mt-2">
                {isLogin ? t('account.loginDescription') : t('account.registerDescription')}
              </p>
            </CardHeader>
            
            <CardContent className="space-y-6">

              {/* Error Message */}
              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              {/* Auth Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                {!isLogin && (
                  <>
                    <div className="space-y-2">
                      <label htmlFor="fullName" className="text-sm font-medium text-foreground">
                        {t('account.fullName')}
                      </label>
                      <Input
                        id="fullName"
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder={t('account.enterName')}
                        required={!isLogin}
                        className="h-12 border-border"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium text-foreground">
                        Tipo de usuario
                      </label>
                      <div className="grid grid-cols-2 gap-3">
                        <button
                          type="button"
                          className={`p-3 rounded-lg border-2 transition-all ${
                            userType === 'particular'
                              ? 'border-primary bg-muted text-foreground'
                              : 'border-border hover:border-border'
                          }`}
                          onClick={() => setUserType('particular')}
                        >
                          <div className="text-sm font-medium">Particular</div>
                          <div className="text-xs text-muted-foreground mt-1">Uso personal</div>
                        </button>
                        <button
                          type="button"
                          className={`p-3 rounded-lg border-2 transition-all ${
                            userType === 'empresa'
                              ? 'border-primary bg-muted text-foreground'
                              : 'border-border hover:border-border'
                          }`}
                          onClick={() => { setUserType('empresa'); setPlatform('nazari'); }}
                        >
                          <div className="text-sm font-medium">Profesional</div>
                          <div className="text-xs text-muted-foreground mt-1">Empresa u oficio</div>
                        </button>
                      </div>
                    </div>

                    {userType === 'empresa' && (
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-foreground">
                          Sector profesional
                        </label>
                        <Select value={professionalType} onValueChange={(v) => setProfessionalType(v as ProfessionalType)}>
                          <SelectTrigger id="professionalType" aria-label="Sector profesional" className="h-12 border-border text-foreground">
                            <SelectValue>{getProfessionalTypeLabel(professionalType)}</SelectValue>
                          </SelectTrigger>
                          <SelectContent className="max-h-72">
                            {PROFESSIONAL_TYPES.map((type) => (
                              <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <p className="text-xs text-muted-foreground">
                          Elige tu sector principal; más abajo podrás detallar lo que haces.
                        </p>
                      </div>
                    )}

                    {userType === 'empresa' && (
                      <div className="space-y-2">
                        <label htmlFor="companyName" className="text-sm font-medium text-foreground">
                          Nombre de la empresa
                        </label>
                        <Input
                          id="companyName"
                          type="text"
                          value={companyName}
                          onChange={(e) => setCompanyName(e.target.value)}
                          placeholder={professionalType === 'inmobiliario' ? 'Ej. Inmobiliaria López S.L.' : 'Nombre comercial de tu empresa'}
                          required={userType === 'empresa'}
                          className="h-12 border-border"
                        />
                      </div>
                    )}

                    {userType === 'empresa' && (
                      <div className="space-y-2">
                        <label htmlFor="phone" className="text-sm font-medium text-foreground">
                          Teléfono de contacto
                        </label>
                        <Input
                          id="phone"
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="Ej. 600 123 456"
                          required={userType === 'empresa'}
                          className="h-12 border-border"
                        />
                      </div>
                    )}
                    {userType === 'empresa' && (
                      <>
                        <div className="space-y-2">
                          <label htmlFor="taxId" className="text-sm font-medium text-foreground">
                            CIF/NIF de la empresa
                          </label>
                          <Input
                            id="taxId"
                            type="text"
                            value={taxId}
                            onChange={(e) => setTaxId(e.target.value)}
                            placeholder="Ej. B12345678"
                            maxLength={12}
                            required
                            className="h-12 border-border"
                          />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div className="space-y-2">
                            <label htmlFor="workLocation" className="text-sm font-medium text-foreground">
                              Dónde trabajas
                            </label>
                            <Input
                              id="workLocation"
                              type="text"
                              value={workLocation}
                              onChange={(e) => setWorkLocation(e.target.value)}
                              placeholder="Ej. Granada"
                              maxLength={150}
                              required
                              className="h-12 border-border"
                            />
                          </div>
                          <div className="space-y-2">
                            <label htmlFor="travelRadius" className="text-sm font-medium text-foreground">
                              Radio de desplazamiento (km)
                            </label>
                            <Input
                              id="travelRadius"
                              type="number"
                              min={1}
                              max={500}
                              value={travelRadius}
                              onChange={(e) => setTravelRadius(e.target.value)}
                              required
                              className="h-12 border-border"
                            />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <label htmlFor="keywords" className="text-sm font-medium text-foreground">
                            Qué servicios ofreces (palabras clave)
                          </label>
                          <Textarea
                            id="keywords"
                            rows={3}
                            value={keywordsText}
                            onChange={(e) => setKeywordsText(e.target.value)}
                            placeholder={`Ej. ${getProfessionalExamples(professionalType)}`}
                            className="border-border"
                          />
                          <p className="text-xs text-muted-foreground">Sepáralas con comas.</p>
                          {parseKeywords(keywordsText).length > 0 && (
                            <div className="flex flex-wrap gap-1.5">
                              {parseKeywords(keywordsText).map((k) => (
                                <Badge key={k} variant="secondary">{k}</Badge>
                              ))}
                            </div>
                          )}
                        </div>
                      </>
                    )}
                    {userType === 'empresa' ? (
                      <div className="rounded-lg border border-border bg-muted/50 p-3 space-y-1">
                        <div className="text-sm font-medium text-foreground">Cuenta profesional en PisoGo</div>
                        <p className="text-xs text-muted-foreground">
                          {professionalType === 'inmobiliario'
                            ? 'Las cuentas de empresa tiene una tarificación especial. Déjanos tu número de teléfono y correo electrónico y te contactaremos para validar los datos y activar tu cuenta.'
                            : 'Tu cuenta te da a conocer como profesional. Las cuentas de oficios no pueden publicar viviendas ni habitaciones.'}
                        </p>
                      </div>
                    ) : (
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-foreground">
                        ¿Para qué quieres la cuenta?
                      </label>
                      <div className="grid grid-cols-2 gap-3">
                        <button
                          type="button"
                          className={`p-3 rounded-lg border-2 transition-all ${
                            platform === 'nazari'
                              ? 'border-primary bg-muted text-foreground'
                              : 'border-border hover:border-border'
                          }`}
                          onClick={() => setPlatform('nazari')}
                        >
                          <div className="text-sm font-medium">PisoGo</div>
                          <div className="text-xs text-muted-foreground mt-1">Comprar o alquilar vivienda</div>
                        </button>
                        <button
                          type="button"
                          className={`p-3 rounded-lg border-2 transition-all ${
                            platform === 'roomie'
                              ? 'border-primary bg-muted text-foreground'
                              : 'border-border hover:border-border'
                          }`}
                          onClick={() => setPlatform('roomie')}
                        >
                          <div className="text-sm font-medium">Roomie Finder</div>
                          <div className="text-xs text-muted-foreground mt-1">Publicar habitación</div>
                        </button>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Si solo buscas habitación no necesitas cuenta: rellena tu ficha en Roomie Finder.
                      </p>
                    </div>
                    )}
                  </>
                )}

                <div className="space-y-2">
                  <label htmlFor="email" className="text-sm font-medium text-foreground">
                    {t('account.email')}
                  </label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t('account.enterEmail')}
                    required
                    className="h-12 border-border"
                  />
                </div>

                {!isCompanyRequest && (
                <div className="space-y-2">
                  <label htmlFor="password" className="text-sm font-medium text-foreground">
                    {t('account.password')}
                  </label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={t('account.enterPassword')}
                      required
                      className="h-12 border-border pr-10"
                    />
                    <button
                      type="button"
                      className="absolute inset-y-0 right-0 pr-3 flex items-center"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4 text-muted-foreground" />
                      ) : (
                        <Eye className="h-4 w-4 text-muted-foreground" />
                      )}
                    </button>
                  </div>
                </div>
                )}

                {!isLogin && !isCompanyRequest && (
                  <div className="space-y-2">
                    <label htmlFor="confirmPassword" className="text-sm font-medium text-foreground">
                      {t('account.confirmPassword')}
                    </label>
                    <div className="relative">
                      <Input
                        id="confirmPassword"
                        type={showConfirmPassword ? "text" : "password"}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder={t('account.confirmPasswordPlaceholder')}
                        required={!isLogin}
                        className="h-12 border-border pr-10"
                      />
                      <button
                        type="button"
                        className="absolute inset-y-0 right-0 pr-3 flex items-center"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      >
                        {showConfirmPassword ? (
                          <EyeOff className="h-4 w-4 text-muted-foreground" />
                        ) : (
                          <Eye className="h-4 w-4 text-muted-foreground" />
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {isLogin && (
                  <div className="text-right">
                    <button
                      type="button"
                      className="text-sm text-muted-foreground hover:text-foreground hover:underline"
                    >
                      {t('account.forgotPassword')}
                    </button>
                  </div>
                )}

                {!isLogin && (
                  <PrivacyConsent id="auth-privacy" checked={privacyAccepted} onChange={setPrivacyAccepted} />
                )}

                <Button
                  type="submit"
                  className="w-full h-12 bg-primary hover:bg-primary/90 text-white font-medium"
                  disabled={loading}
                >
                  {loading
                    ? (isLogin ? 'Iniciando sesión...' : (isCompanyRequest ? 'Enviando solicitud...' : 'Creando cuenta...'))
                    : (isLogin ? t('account.loginButton') : (isCompanyRequest ? 'Enviar solicitud' : t('account.registerButton')))
                  }
                </Button>
              </form>

              {/* Switch Mode */}
              <div className="text-center text-sm text-muted-foreground">
                {isLogin ? t('account.noAccount') : t('account.hasAccount')}
                {' '}
                <button
                  type="button"
                  onClick={toggleMode}
                  className="text-foreground hover:text-foreground font-medium hover:underline"
                >
                  {isLogin ? t('account.createAccount') : t('account.loginHere')}
                </button>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>

      <PageFooter />
    </div>
  );
};

export default Auth;