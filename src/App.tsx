import { lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import SiteHead from "@/components/SiteHead";
import Index from "./pages/Index";

const NotFound = lazy(() => import("./pages/NotFound"));
const Login = lazy(() => import("./pages/auth/Login"));
const ForgotPassword = lazy(() => import("./pages/auth/ForgotPassword"));
const ResetPassword = lazy(() => import("./pages/auth/ResetPassword"));
const ClientDashboard = lazy(() => import("./pages/dashboard/ClientDashboard"));
const ChefDashboard = lazy(() => import("./pages/dashboard/ChefDashboard"));
const ExtraDashboard = lazy(() => import("./pages/dashboard/ExtraDashboard"));
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard"));
const Entreprises = lazy(() => import("./pages/Entreprises"));
const Extras = lazy(() => import("./pages/Extras"));
const DevenirExtra = lazy(() => import("./pages/DevenirExtra"));
const DevenirChef = lazy(() => import("./pages/DevenirChef"));
const About = lazy(() => import("./pages/About"));
const FAQ = lazy(() => import("./pages/FAQ"));
const HowItWorksPage = lazy(() => import("./pages/HowItWorksPage"));
const Legal = lazy(() => import("./pages/Legal"));
const Privacy = lazy(() => import("./pages/Privacy"));
const Contact = lazy(() => import("./pages/Contact"));

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <SiteHead />
        <AuthProvider>
          <Suspense fallback={null}>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/auth/login" element={<Login />} />
              <Route path="/auth/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route path="/dashboard/client" element={<ProtectedRoute requiredRole="client"><ClientDashboard /></ProtectedRoute>} />
              <Route path="/dashboard/chef" element={<ProtectedRoute requiredRole="chef"><ChefDashboard /></ProtectedRoute>} />
              <Route path="/dashboard/extra" element={<ProtectedRoute requiredRole="extra"><ExtraDashboard /></ProtectedRoute>} />
              <Route path="/admin" element={<ProtectedRoute requiredRole="admin"><AdminDashboard /></ProtectedRoute>} />
              <Route path="/entreprises" element={<Entreprises />} />
              <Route path="/extras" element={<Extras />} />
              <Route path="/devenir-extra" element={<DevenirExtra />} />
              <Route path="/devenir-chef" element={<DevenirChef />} />
              <Route path="/a-propos" element={<About />} />
              <Route path="/faq" element={<FAQ />} />
              <Route path="/comment-ca-marche" element={<HowItWorksPage />} />
              <Route path="/mentions-legales" element={<Legal />} />
              <Route path="/confidentialite" element={<Privacy />} />
              <Route path="/contact" element={<Contact />} />
              {/* Former marketplace addresses: the public site is now a showcase with request forms. */}
              <Route path="/chefs" element={<Navigate to="/#besoin" replace />} />
              <Route path="/chefs/:id" element={<Navigate to="/#besoin" replace />} />
              <Route path="/booking/:chefId" element={<Navigate to="/#besoin" replace />} />
              <Route path="/projet-sur-mesure" element={<Navigate to="/#besoin" replace />} />
              <Route path="/auth/signup" element={<Navigate to="/contact" replace />} />
              <Route path="/extras-jobs" element={<Navigate to="/extras" replace />} />
              <Route path="/extras-jobs/post" element={<Navigate to="/extras#demande" replace />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
