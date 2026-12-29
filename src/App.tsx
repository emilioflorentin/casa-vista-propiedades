import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Routes, Route, Navigate } from "react-router-dom";
import { FavoritesProvider } from "@/contexts/FavoritesContext";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { AuthProvider } from "@/contexts/AuthContext";
import Index from "./pages/Index";
import Properties from "./pages/Properties";
import PropertyDetail from "./pages/PropertyDetail";
import Favorites from "./pages/Favorites";
import Contact from "./pages/Contact";
import Services from "./pages/Services";
import Professionals from "./pages/Professionals";
import About from "./pages/About";
import Account from "./pages/Account";
import Auth from "./pages/Auth";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import NotFound from "./pages/NotFound";
import ManageRental from "./pages/ManageRental";
import TenantIncidents from "./pages/TenantIncidents";
import OwnerIncidents from "./pages/OwnerIncidents";
import ServiceBoard from "./pages/ServiceBoard";
import SuperAdmin from "./pages/SuperAdmin";
import CompanyPanel from "./pages/CompanyPanel";
import SetPassword from "./pages/SetPassword";
import ShortRedirect from "./pages/ShortRedirect";
import RoomieFinder from "./pages/RoomieFinder";
import RoomieListingDetail from "./pages/RoomieListingDetail";
import RoomiePublish from "./pages/RoomiePublish";
import RoomieProfile from "./pages/RoomieProfile";
import RoomieRegister from "./pages/RoomieRegister";
import RoomieMatches from "./pages/RoomieMatches";
import CookieBanner from "./components/CookieBanner";
import LegalNotice from "./pages/LegalNotice";
import CookiePolicy from "./pages/CookiePolicy";
import ScrollToTop from "./components/ScrollToTop";
import NativeBootstrap from "./native/NativeBootstrap";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <LanguageProvider>
        <AuthProvider>
          <FavoritesProvider>
            <Toaster />
            <Sonner />
            <CookieBanner />
            <NativeBootstrap />
            <ScrollToTop />
            <Routes>
              <Route path="/" element={<Navigate to="/inicio" replace />} />
              <Route path="/inicio" element={<Index />} />
              <Route path="/properties" element={<Properties />} />
              <Route path="/property/:id" element={<PropertyDetail />} />
              <Route path="/favorites" element={<Favorites />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/services" element={<Services />} />
              <Route path="/profesionales" element={<Professionals />} />
              <Route path="/about" element={<About />} />
              <Route path="/account" element={<Account />} />
              <Route path="/auth" element={<Auth />} />
              <Route path="/manage-rental/:propertyId" element={<ManageRental />} />
              <Route path="/tenant-incidents" element={<TenantIncidents />} />
              <Route path="/owner-incidents" element={<OwnerIncidents />} />
              <Route path="/service-board" element={<ServiceBoard />} />
              <Route path="/superadmin" element={<SuperAdmin />} />
              <Route path="/empresa" element={<CompanyPanel />} />
              <Route path="/crear-contrasena" element={<SetPassword />} />
              <Route path="/roomie-finder" element={<RoomieFinder />} />
              <Route path="/roomie-finder/publicar" element={<RoomiePublish />} />
              <Route path="/roomie-finder/mi-perfil" element={<RoomieProfile />} />
              <Route path="/roomie-finder/acceso" element={<RoomieRegister />} />
              <Route path="/roomie-finder/registro" element={<RoomieRegister />} />
              <Route path="/roomie-finder/matches" element={<RoomieMatches />} />
              <Route path="/roomie-finder/:id" element={<RoomieListingDetail />} />
              <Route path="/privacy-policy" element={<PrivacyPolicy />} />
              <Route path="/aviso-legal" element={<LegalNotice />} />
              <Route path="/politica-cookies" element={<CookiePolicy />} />
              <Route path="/r/:code" element={<ShortRedirect />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </FavoritesProvider>
        </AuthProvider>
      </LanguageProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;