import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { ProtectedRoute, RoleRoute } from './components/RouteGuards';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import AnimatedPageTransition from './components/AnimatedPageTransition';
import ScrollToTop from './components/ScrollToTop';
import RouteLoading from './components/RouteLoading';
import ClerkGlassInteractions from './components/ClerkGlassInteractions';

// Eagerly loaded core pages
import ExploreEvents from './pages/ExploreEvents';
import EventDetail from './pages/EventDetail';
import Login from './pages/Login';
import Register from './pages/Register';
import NotFound from './pages/NotFound';

// Lazy loaded secondary / heavy pages for fast initial load
const MyRegistrations = lazy(() => import('./pages/MyRegistrations'));
const MyCertificates = lazy(() => import('./pages/MyCertificates'));
const VerifyCertificate = lazy(() => import('./pages/VerifyCertificate'));
const OrganizerDashboard = lazy(() => import('./pages/OrganizerDashboard'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const EventLiveRoom = lazy(() => import('./pages/EventLiveRoom'));
const AttendeeScanCheckin = lazy(() => import('./pages/AttendeeScanCheckin'));
const ChitChat = lazy(() => import('./pages/ChitChat'));
const Flashback = lazy(() => import('./pages/Flashback'));

function AppRoutes() {
  const location = useLocation();

  return (
    <AnimatedPageTransition>
      <Suspense fallback={<RouteLoading />}>
        <Routes location={location}>
          {/* Public routes */}
          <Route path="/" element={<ExploreEvents />} />
          <Route path="/events/:eventId" element={<EventDetail />} />
          <Route path="/flashback" element={<Flashback />} />
          <Route path="/chitchat/*" element={<ChitChat />} />
          <Route path="/login/*" element={<Login />} />
          <Route path="/register/*" element={<Register />} />
          <Route
            path="/scan"
            element={
              <ProtectedRoute>
                <AttendeeScanCheckin />
              </ProtectedRoute>
            }
          />

          {/* Student route */}
          <Route
            path="/my-registrations"
            element={
              <RoleRoute allowedRoles={['STUDENT']}>
                <MyRegistrations />
              </RoleRoute>
            }
          />
          <Route
            path="/my-certificates"
            element={
              <RoleRoute allowedRoles={['STUDENT', 'ORGANIZER', 'ADMIN']}>
                <MyCertificates />
              </RoleRoute>
            }
          />
          <Route path="/verify/:code" element={<VerifyCertificate />} />

          {/* Organizer routes */}
          <Route
            path="/organizer"
            element={
              <RoleRoute allowedRoles={['ORGANIZER', 'ADMIN']}>
                <OrganizerDashboard />
              </RoleRoute>
            }
          />
          {/* Event Room route: Accessible to students, organizers, and admins */}
          <Route
            path="/events/:eventId/room"
            element={
              <ProtectedRoute>
                <EventLiveRoom />
              </ProtectedRoute>
            }
          />

          {/* Admin route */}
          <Route
            path="/admin"
            element={
              <RoleRoute allowedRoles={['ADMIN']}>
                <AdminDashboard />
              </RoleRoute>
            }
          />

          {/* 404 Route */}
          <Route path="/404" element={<NotFound />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </AnimatedPageTransition>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <ScrollToTop />
            <ClerkGlassInteractions />
            <div className="relative flex min-h-svh flex-col bg-[#0B0B0C] text-[#F5F5F5] selection:bg-[#FF6A00] selection:text-black">
              <Navbar />
              <main className="flex flex-1 flex-col">
                <AppRoutes />
              </main>
              <Footer />
            </div>
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
