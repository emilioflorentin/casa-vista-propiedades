
import { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X, Heart, User, Phone, LogOut, Plus, Shield, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { useFavorites } from "@/hooks/useFavorites";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/contexts/AuthContext";
import BrandLogo from "@/components/BrandLogo";
import { useSuperAdmin } from "@/hooks/useSuperAdmin";
import { useCompanyMembership } from "@/hooks/useCompanyMembership";
import { useProfessionalProfile } from "@/hooks/useProfessionalProfile";

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { favorites } = useFavorites();
  const { language, setLanguage, t } = useLanguage();
  const { user, signOut } = useAuth();
  const { isSuperAdmin } = useSuperAdmin();
  const { isCompanyOwner } = useCompanyMembership();
  const { data: tradeProfile } = useProfessionalProfile();
  const isTrade = !!tradeProfile;

  return (
    <header className="bg-header sticky top-0 z-50 border-b border-accent/40">
      <div className="container mx-auto px-6">
        <div className="flex items-center justify-between h-24 md:h-24">
          {/* Logo */}
          <Link to="/inicio" className="flex items-center space-x-3">
              <BrandLogo className="h-14 md:h-[4.5rem]" />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            <Link to="/inicio" className="text-primary-foreground/80 hover:text-accent font-medium transition-colors">
               {t('nav.home')}
             </Link>
             <Link to="/roomie-finder" className="text-primary-foreground/80 hover:text-accent font-medium transition-colors">
              Roomie Finder
            </Link>
            <Link to="/services" className="text-primary-foreground/80 hover:text-accent font-medium transition-colors">
              {t('nav.services')}
            </Link>
            <Link to="/about" className="text-primary-foreground/80 hover:text-accent font-medium transition-colors">
              {t('nav.about')}
            </Link>
            <Link to="/contact" className="text-primary-foreground/80 hover:text-accent font-medium transition-colors">
              {t('nav.contact')}
            </Link>
          </nav>

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center space-x-4">
            <Link to="/favorites">
               <Button variant="ghost" size="sm" className="text-primary-foreground hover:text-accent hover:bg-primary-foreground/10 relative">
                <Heart className="h-4 w-4 mr-2" />
                {t('nav.favorites')}
                {favorites.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                    {favorites.length}
                  </span>
                )}
              </Button>
            </Link>
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" className="text-primary-foreground hover:text-accent hover:bg-primary-foreground/10">
                    <User className="h-4 w-4 mr-2" />
                    {user.user_metadata?.full_name || user.email?.split('@')[0] || 'Usuario'}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <div className="px-2 py-1.5 text-sm font-medium">
                    {user.user_metadata?.full_name || 'Usuario'}
                  </div>
                  <div className="px-2 py-1.5 text-xs text-muted-foreground">
                    {user.email}
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link to="/account" className="w-full">
                      <User className="h-4 w-4 mr-2" />
                      Mi Perfil
                    </Link>
                  </DropdownMenuItem>
                  {isCompanyOwner && (
                    <DropdownMenuItem asChild>
                      <Link to="/empresa" className="w-full">
                        <Building2 className="h-4 w-4 mr-2" />
                        Panel de empresa
                      </Link>
                    </DropdownMenuItem>
                  )}
                  {isSuperAdmin && (
                    <DropdownMenuItem asChild>
                      <Link to="/superadmin" className="w-full">
                        <Shield className="h-4 w-4 mr-2" />
                        Panel de administración
                      </Link>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem 
                    onClick={signOut}
                    className="text-red-600 focus:text-red-600"
                  >
                    <LogOut className="h-4 w-4 mr-2" />
                    Cerrar Sesión
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Link to="/account">
                 <Button variant="ghost" size="sm" className="text-primary-foreground hover:text-accent hover:bg-primary-foreground/10">
                  <User className="h-4 w-4 mr-2" />
                  {t('nav.account')}
                </Button>
              </Link>
            )}
            {!isTrade && (
            <Link to="/account" aria-label="Publicar vivienda">
              <Button size="sm" className="bg-accent font-semibold text-accent-foreground hover:bg-accent/90">
                <Plus className="h-4 w-4 mr-1" />
                Publicar
              </Button>
            </Link>
            )}
            <Link to="/contact">
               <Button size="sm" variant="secondary">
                <Phone className="h-4 w-4" />
              </Button>
            </Link>
            
            {/* Language Flags */}
            <div className="flex items-center space-x-2 ml-4 border-l border-primary-foreground/20 pl-4">
              <button
                onClick={() => setLanguage('es')}
                className={`w-6 h-4 rounded overflow-hidden transition-all duration-200 hover:scale-110 ${
                  language === 'es' ? 'ring-2 ring-accent' : 'opacity-70 hover:opacity-100'
                }`}
                title="Español"
              >
                {/* Spain Flag */}
                <div className="w-full h-full relative">
                  <div className="w-full h-1/4 bg-red-600"></div>
                  <div className="w-full h-2/4 bg-yellow-400"></div>
                  <div className="w-full h-1/4 bg-red-600"></div>
                </div>
              </button>
              <button
                onClick={() => setLanguage('en')}
                className={`w-6 h-4 rounded overflow-hidden transition-all duration-200 hover:scale-110 ${
                  language === 'en' ? 'ring-2 ring-accent' : 'opacity-70 hover:opacity-100'
                }`}
                title="English"
              >
                {/* UK Flag */}
                <div className="w-full h-full relative bg-blue-800">
                  {/* Blue background */}
                  <div className="absolute inset-0 bg-blue-800"></div>
                  
                  {/* White diagonal cross */}
                  <div className="absolute inset-0">
                    <div className="absolute w-full h-0.5 bg-white top-1/2 transform -translate-y-0.5 rotate-45 origin-center"></div>
                    <div className="absolute w-full h-0.5 bg-white top-1/2 transform -translate-y-0.5 -rotate-45 origin-center"></div>
                  </div>
                  
                  {/* Red diagonal cross */}
                  <div className="absolute inset-0">
                    <div className="absolute w-full h-px bg-red-600 top-1/2 transform -translate-y-0.5 rotate-45 origin-center"></div>
                    <div className="absolute w-full h-px bg-red-600 top-1/2 transform -translate-y-0.5 -rotate-45 origin-center"></div>
                  </div>
                  
                  {/* White cross */}
                  <div className="absolute w-full h-0.5 bg-white top-1/2 transform -translate-y-0.5"></div>
                  <div className="absolute h-full w-0.5 bg-white left-1/2 transform -translate-x-0.5"></div>
                  
                  {/* Red cross */}
                  <div className="absolute w-full h-px bg-red-600 top-1/2 transform -translate-y-0.5"></div>
                  <div className="absolute h-full w-px bg-red-600 left-1/2 transform -translate-x-0.5"></div>
                </div>
              </button>
            </div>
          </div>

          {/* Mobile Actions */}
          <div className="md:hidden flex items-center gap-1">
            {!isTrade && (
            <Link to="/account" aria-label="Publicar vivienda" className="flex h-10 w-10 items-center justify-center rounded-full bg-accent text-accent-foreground shadow-md shadow-black/20">
              <Plus className="h-5 w-5" />
            </Link>
            )}
            <button
              className="p-2"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? (
                <X className="h-6 w-6 text-primary-foreground" />
              ) : (
                <Menu className="h-6 w-6 text-primary-foreground" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden py-4 border-t border-primary-foreground/10 bg-header">
            <nav className="flex flex-col space-y-4">
              <Link 
                to="/inicio" 
                className="text-primary-foreground text-lg font-medium hover:text-accent transition-colors"
                onClick={() => setIsMenuOpen(false)}
              >
                {t('nav.home')}
              </Link>
              <Link 
                to="/roomie-finder" 
                className="text-primary-foreground text-lg font-medium hover:text-accent transition-colors"
                onClick={() => setIsMenuOpen(false)}
              >
                Roomie Finder
              </Link>
              <Link 
                to="/services" 
                className="text-primary-foreground text-lg font-medium hover:text-accent transition-colors"
                onClick={() => setIsMenuOpen(false)}
              >
                {t('nav.services')}
              </Link>
              <Link 
                to="/about" 
                className="text-primary-foreground text-lg font-medium hover:text-accent transition-colors"
                onClick={() => setIsMenuOpen(false)}
              >
                {t('nav.about')}
              </Link>
              <Link 
                to="/contact" 
                className="text-primary-foreground text-lg font-medium hover:text-accent transition-colors"
                onClick={() => setIsMenuOpen(false)}
              >
                {t('nav.contact')}
              </Link>

              
              {/* Mobile Language Flags */}
              <div className="flex items-center space-x-3 pt-2">
                <span className="text-sm text-primary-foreground/70">{t('common.language')}</span>

                <button
                  onClick={() => {
                    setLanguage('es');
                    setIsMenuOpen(false);
                  }}
                  className={`w-5 h-3 rounded overflow-hidden transition-all duration-200 ${
                    language === 'es' ? 'ring-2 ring-ring' : 'opacity-70'
                  }`}
                  title="Español"
                >
                  {/* Spain Flag */}
                  <div className="w-full h-full relative">
                    <div className="w-full h-1/4 bg-red-600"></div>
                    <div className="w-full h-2/4 bg-yellow-400"></div>
                    <div className="w-full h-1/4 bg-red-600"></div>
                  </div>
                </button>
                <button
                  onClick={() => {
                    setLanguage('en');
                    setIsMenuOpen(false);
                  }}
                  className={`w-5 h-3 rounded overflow-hidden transition-all duration-200 ${
                    language === 'en' ? 'ring-2 ring-ring' : 'opacity-70'
                  }`}
                  title="English"
                >
                  {/* UK Flag */}
                  <div className="w-full h-full relative bg-blue-800">
                    <div className="absolute inset-0 bg-blue-800"></div>
                    <div className="absolute w-full h-0.5 bg-white top-1/2 transform -translate-y-0.5"></div>
                    <div className="absolute h-full w-0.5 bg-white left-1/2 transform -translate-x-0.5"></div>
                    <div className="absolute w-full h-px bg-red-600 top-1/2 transform -translate-y-0.5"></div>
                    <div className="absolute h-full w-px bg-red-600 left-1/2 transform -translate-x-0.5"></div>
                  </div>
                </button>
              </div>
              
              <div className="flex flex-col space-y-2 pt-4 border-t border-primary-foreground/10">
                <Link to="/favorites" onClick={() => setIsMenuOpen(false)}>
                  <Button variant="ghost" size="sm" className="justify-start text-primary-foreground hover:text-accent hover:bg-primary-foreground/10 w-full relative">
                    <Heart className="h-4 w-4 mr-2" />
                    {t('nav.favorites')}
                    {favorites.length > 0 && (
                      <span className="absolute right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                        {favorites.length}
                      </span>
                    )}
                  </Button>
                </Link>
                {user ? (
                  <div className="space-y-2">
                    <div className="px-2 py-2 text-sm font-medium text-primary-foreground">
                      {user.user_metadata?.full_name || user.email?.split('@')[0] || 'Usuario'}
                    </div>
                    <div className="px-2 text-xs text-primary-foreground/60">
                      {user.email}
                    </div>
                    <Link to="/account" onClick={() => setIsMenuOpen(false)}>
                      <Button variant="ghost" size="sm" className="justify-start text-primary-foreground hover:text-accent hover:bg-primary-foreground/10 w-full">
                        <User className="h-4 w-4 mr-2" />
                        Mi Perfil
                      </Button>
                    </Link>
                    {isCompanyOwner && (
                      <Link to="/empresa" onClick={() => setIsMenuOpen(false)}>
                        <Button variant="ghost" size="sm" className="justify-start text-primary-foreground hover:text-accent hover:bg-primary-foreground/10 w-full">
                          <Building2 className="h-4 w-4 mr-2" />
                          Panel de empresa
                        </Button>
                      </Link>
                    )}
                    {isSuperAdmin && (
                      <Link to="/superadmin" onClick={() => setIsMenuOpen(false)}>
                        <Button variant="ghost" size="sm" className="justify-start text-primary-foreground hover:text-accent hover:bg-primary-foreground/10 w-full">
                          <Shield className="h-4 w-4 mr-2" />
                          Panel de administración
                        </Button>
                      </Link>
                    )}

                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="justify-start text-red-300 hover:text-red-200 hover:bg-red-500/20 w-full"
                      onClick={() => {
                        signOut();
                        setIsMenuOpen(false);
                      }}
                    >
                      <LogOut className="h-4 w-4 mr-2" />
                      Cerrar Sesión
                    </Button>
                  </div>
                ) : (
                  <Link to="/account" onClick={() => setIsMenuOpen(false)}>
                    <Button variant="ghost" size="sm" className="justify-start text-primary-foreground hover:text-accent hover:bg-primary-foreground/10 w-full">

                      <User className="h-4 w-4 mr-2" />
                      {t('nav.account')}
                    </Button>
                  </Link>
                )}
                <Link to="/contact" onClick={() => setIsMenuOpen(false)}>
                  <Button size="sm" className="justify-start">
                    <Phone className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
