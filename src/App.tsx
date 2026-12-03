import { lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import SiteHead from "@/components/SiteHead";
import Index from "./pages/Index";

const NotFound = lazy(() => import("./pages/NotFound"));
const Login = lazy(() => import("./pages/auth/Login"));
const Signup = lazy(() => import("./pages/auth/Signup"));
const ForgotPassword = lazy(() => import("./pages/auth/ForgotPassword"));
const ResetPassword = lazy(() => import("./pages/auth/ResetPassword"));
const ChefDiscovery = lazy(() => import("./pages/ChefDiscovery"));
const ChefProfile = lazy(() => import("./pages/ChefProfile"));
const ExtrasJobBoard = lazy(() => import("./pages/ExtrasJobBoard"));
const PostJobPage = lazy(() => import("./pages/PostJob"));
const BookingFlow = lazy(() => import("./pages/BookingFlow"));
const ClientDashboard = lazy(() => import("./pages/dashboard/ClientDashboard"));
const ChefDashboard = lazy(() => import("./pages/dashboard/ChefDashboard"));
const ExtraDashboard = lazy(() => import("./pages/dashboard/ExtraDashboard"));
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard"));
const About = lazy(() => import("./pages/About"));
const FAQ = lazy(() => import("./pages/FAQ"));
const HowItWorksPage = lazy(() => import("./pages/HowItWorksPage"));
const Legal = lazy(() => import("./pages/Legal"));
const Privacy = lazy(() => import("./pages/Privacy"));
const Contact = lazy(() => import("./pages/Contact"));
const ProjectRequest = lazy(() => import("./pages/ProjectRequest"));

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
              <Route path="/auth/signup" element={<Signup />} />
              <Route path="/auth/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route path="/chefs" element={<ChefDiscovery />} />
              <Route path="/chefs/:id" element={<ChefProfile />} />
              <Route path="/extras-jobs" element={<ExtrasJobBoard />} />
              <Route path="/extras-jobs/post" element={<ProtectedRoute requiredRole="chef"><PostJobPage /></ProtectedRoute>} />
              <Route path="/booking/:chefId" element={<BookingFlow />} />
              <Route path="/projet-sur-mesure" element={<ProjectRequest />} />
              <Route path="/dashboard/client" element={<ProtectedRoute requiredRole="client"><ClientDashboard /></ProtectedRoute>} />
              <Route path="/dashboard/chef" element={<ProtectedRoute requiredRole="chef"><ChefDashboard /></ProtectedRoute>} />
              <Route path="/dashboard/extra" element={<ProtectedRoute requiredRole="extra"><ExtraDashboard /></ProtectedRoute>} />
              <Route path="/admin" element={<ProtectedRoute requiredRole="admin"><AdminDashboard /></ProtectedRoute>} />
              <Route path="/a-propos" element={<About />} />
              <Route path="/faq" element={<FAQ />} />
              <Route path="/comment-ca-marche" element={<HowItWorksPage />} />
              <Route path="/mentions-legales" element={<Legal />} />
              <Route path="/confidentialite" element={<Privacy />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
