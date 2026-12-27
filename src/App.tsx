import { lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/toaster";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import AdminRoute from "@/components/admin/AdminRoute";
import SiteHead from "@/components/SiteHead";
import Index from "./pages/Index";

const NotFound = lazy(() => import("./pages/NotFound"));
const Login = lazy(() => import("./pages/auth/Login"));
const ForgotPassword = lazy(() => import("./pages/auth/ForgotPassword"));
const ResetPassword = lazy(() => import("./pages/auth/ResetPassword"));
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

/** Addresses of the former marketplace, still present in links and search results. */
const REDIRECTS = {
  "/chefs/*": "/#besoin",
  "/booking/*": "/#besoin",
  "/projet-sur-mesure": "/#besoin",
  "/extras-jobs": "/extras",
  "/extras-jobs/post": "/extras#demande",
  "/auth/signup": "/contact",
  "/dashboard/*": "/",
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <Toaster />
    <BrowserRouter>
      <SiteHead />
      <AuthProvider>
        <Suspense fallback={null}>
          <Routes>
            <Route path="/" element={<Index />} />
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
            <Route path="/auth/login" element={<Login />} />
            <Route path="/auth/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
            {Object.entries(REDIRECTS).map(([from, to]) => (
              <Route key={from} path={from} element={<Navigate to={to} replace />} />
            ))}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </AuthProvider>
    </BrowserRouter>
  </QueryClientProvider>
);

export default App;
