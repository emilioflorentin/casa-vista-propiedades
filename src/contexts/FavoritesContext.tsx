
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useToast } from '@/hooks/use-toast';
import { getUserId } from '@/utils/userIdentification';
import Cookies from 'js-cookie';
import { trackListingEvent, type EntityType } from '@/utils/analyticsEvents';

type PropertyId = number | string;

interface FavoriteMeta {
  entityType?: EntityType;
  entityId?: string | number | null;
  ownerId?: string | null;
}

interface FavoritesContextType {
  favorites: PropertyId[];
  toggleFavorite: (propertyId: PropertyId, meta?: FavoriteMeta) => void;
  isFavorite: (propertyId: PropertyId) => boolean;
  clearAllFavorites: () => void;
}

const FavoritesContext = createContext<FavoritesContextType | undefined>(undefined);

export const FavoritesProvider = ({ children }: { children: ReactNode }) => {
  const [favorites, setFavorites] = useState<PropertyId[]>([]);
  const [cookiesAccepted, setCookiesAccepted] = useState(false);
  const { toast } = useToast();

  // Check cookie consent on mount
  useEffect(() => {
    const checkCookieConsent = () => {
      const consent = Cookies.get('cookie_consent');
      console.log('FAVORITES: Initial cookie consent check:', consent);
      setCookiesAccepted(consent === 'accepted');
      
      if (consent === 'accepted') {
        const userId = getUserId();
        const savedFavorites = Cookies.get(`favorites_${userId}`);
        console.log('FAVORITES: Loading saved favorites:', savedFavorites);
        
        if (savedFavorites) {
          try {
            const parsed = JSON.parse(savedFavorites);
            if (Array.isArray(parsed)) {
              setFavorites(parsed);
              console.log('FAVORITES: Loaded favorites:', parsed);
            }
          } catch (error) {
            console.error('FAVORITES: Error parsing favorites:', error);
          }
        }
      }
    };

    checkCookieConsent();
  }, []);

  // Listen for cookie acceptance
  useEffect(() => {
    const handleCookiesAccepted = () => {
      console.log('FAVORITES: Cookies accepted event received');
      setCookiesAccepted(true);
      
      // Load saved favorites
      const userId = getUserId();
      const savedFavorites = Cookies.get(`favorites_${userId}`);
      console.log('FAVORITES: Loading favorites after acceptance:', savedFavorites);
      
      if (savedFavorites) {
        try {
          const parsed = JSON.parse(savedFavorites);
          if (Array.isArray(parsed)) {
            setFavorites(parsed);
            console.log('FAVORITES: Loaded favorites after acceptance:', parsed);
          }
        } catch (error) {
          console.error('FAVORITES: Error parsing favorites after acceptance:', error);
        }
      }
    };

    const handleCookiesRejected = () => {
      setCookiesAccepted(false);
      setFavorites([]);
    };
    window.addEventListener('cookies-accepted', handleCookiesAccepted);
    window.addEventListener('cookies-rejected', handleCookiesRejected);
    return () => {
      window.removeEventListener('cookies-accepted', handleCookiesAccepted);
      window.removeEventListener('cookies-rejected', handleCookiesRejected);
    };
  }, []);

  const toggleFavorite = (propertyId: PropertyId, meta?: FavoriteMeta) => {
    console.log('FAVORITES: Toggle favorite called for property:', propertyId);
    console.log('FAVORITES: Current cookies accepted state:', cookiesAccepted);
    
    if (!cookiesAccepted) {
      console.log('FAVORITES: Cookies not accepted, showing toast');
      toast({
        title: "Cookies requeridas",
        description: "Para usar favoritos activa las cookies de preferencias en «Configuración de cookies», al pie de la página.",
        variant: "destructive"
      });
      return;
    }

    console.log('FAVORITES: Proceeding with favorite toggle');

    console.log('Toggling favorite for property:', propertyId);
    
    setFavorites(currentFavorites => {
      console.log('Current favorites before toggle:', currentFavorites);
      
      // Compare as strings to handle both number and string IDs
      const isCurrentlyFavorite = currentFavorites.some(id => String(id) === String(propertyId));
      const newFavorites = isCurrentlyFavorite
        ? currentFavorites.filter(id => String(id) !== String(propertyId))
        : [...currentFavorites, propertyId];
      
      console.log('New favorites after toggle:', newFavorites);

      // Anonymous analytics event so the owner can see how many people saved the listing
      trackListingEvent(
        meta?.entityType || 'property',
        meta?.entityId || propertyId,
        isCurrentlyFavorite ? 'favorite_remove' : 'favorite_add',
        meta?.ownerId,
        { dedupe: false }
      );
      
      // Save to cookies with user ID
      const userId = getUserId();
      Cookies.set(`favorites_${userId}`, JSON.stringify(newFavorites), { 
        expires: 365, 
        sameSite: 'strict' 
      });
      console.log('Saved to cookies for user:', userId, newFavorites);
      
      // Show toast notification
      toast({
        title: isCurrentlyFavorite ? "Eliminado de favoritos" : "Añadido a favoritos",
        description: isCurrentlyFavorite 
          ? "La propiedad se ha eliminado de tus favoritos" 
          : "La propiedad se ha añadido a tus favoritos",
      });
      
      return newFavorites;
    });
  };

  const clearAllFavorites = () => {
    console.log('Clearing all favorites');
    setFavorites([]);
    
    // Clear from cookies
    const userId = getUserId();
    Cookies.remove(`favorites_${userId}`);
    
    toast({
      title: "Favoritos eliminados",
      description: "Todos los favoritos han sido eliminados",
    });
  };

  const isFavorite = (propertyId: PropertyId) => {
    // Compare as strings to handle both number and string IDs
    const result = favorites.some(id => String(id) === String(propertyId));
    console.log(`Checking if property ${propertyId} is favorite:`, result, 'Current favorites:', favorites);
    return result;
  };

  console.log('FavoritesProvider - current favorites:', favorites);

  return (
    <FavoritesContext.Provider value={{ favorites, toggleFavorite, isFavorite, clearAllFavorites }}>
      {children}
    </FavoritesContext.Provider>
  );
};

export const useFavorites = () => {
  const context = useContext(FavoritesContext);
  if (context === undefined) {
    throw new Error('useFavorites must be used within a FavoritesProvider');
  }
  return context;
};
