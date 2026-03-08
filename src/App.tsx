import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import Login from "./pages/auth/Login";
import Signup from "./pages/auth/Signup";
import ForgotPassword from "./pages/auth/ForgotPassword";
import ResetPassword from "./pages/auth/ResetPassword";
import ChefDiscovery from "./pages/ChefDiscovery";
import ChefProfile from "./pages/ChefProfile";
import ExtrasJobBoard from "./pages/ExtrasJobBoard";
import PostJobPage from "./pages/PostJob";
import BookingFlow from "./pages/BookingFlow";
import ClientDashboard from "./pages/dashboard/ClientDashboard";
import ChefDashboard from "./pages/dashboard/ChefDashboard";
import ExtraDashboard from "./pages/dashboard/ExtraDashboard";
import AdminDashboard from "./pages/admin/AdminDashboard";
import About from "./pages/About";
import FAQ from "./pages/FAQ";
import HowItWorksPage from "./pages/HowItWorksPage";
import Legal from "./pages/Legal";
import Privacy from "./pages/Privacy";
import Contact from "./pages/Contact";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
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
            <Route path="/booking/:chefId" element={<ProtectedRoute><BookingFlow /></ProtectedRoute>} />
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
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
