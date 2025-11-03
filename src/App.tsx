import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import AboutUs from "./pages/AboutUs";
import ContactUs from "./pages/ContactUs";
import Courses from "./pages/Courses";
import CourseDetail from "./pages/CourseDetail";
import AdminContentPage from "./pages/AdminPanel";
import CourseManager from "./pages/CourseManager";
import TestimonialApproval from "./pages/admin/TestimonialApproval";
import Profile from "./pages/Profile";
import Testimonials from "./pages/Testimonials";
import NotFound from "./pages/NotFound";
import AuthPage from "./pages/AuthPage";
import { SessionContextProvider } from "./components/auth/SessionContextProvider";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import AdminRoute from "./components/auth/AdminRoute";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <SessionContextProvider>
          <Routes>
            {/* Public Routes wrapped in Layout */}
            <Route path="/" element={<Layout><Home /></Layout>} />
            <Route path="/about" element={<Layout><AboutUs /></Layout>} />
            <Route path="/contact" element={<Layout><ContactUs /></Layout>} />
            <Route path="/courses" element={<Layout><Courses /></Layout>} />
            <Route path="/courses/:courseId" element={<Layout><CourseDetail /></Layout>} /> {/* New Course Detail Route */}
            <Route path="/testimonials" element={<Layout><Testimonials /></Layout>} />
            
            {/* Protected Routes (Authenticated users only) */}
            <Route path="/profile" element={
              <ProtectedRoute>
                <Layout>
                  <Profile />
                </Layout>
              </ProtectedRoute>
            } />

            {/* Admin Routes (Authenticated users with 'admin' role only) */}
            <Route path="/admin" element={
              <AdminRoute>
                <Layout>
                  <AdminContentPage />
                </Layout>
              </AdminRoute>
            } />
            <Route path="/admin/courses" element={
              <AdminRoute>
                <Layout>
                  <CourseManager />
                </Layout>
              </AdminRoute>
            } />
            <Route path="/admin/testimonials" element={
              <AdminRoute>
                <Layout>
                  <TestimonialApproval />
                </Layout>
              </AdminRoute>
            } />
            
            {/* Authentication Routes (Unified AuthPage) */}
            <Route path="/login" element={<AuthPage />} />
            <Route path="/signup" element={<AuthPage />} />
            
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            
            {/* NotFound page remains outside the standard layout for simplicity */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </SessionContextProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;