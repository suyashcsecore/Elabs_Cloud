import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { ProtectedRoute, RoleRoute } from './components/RouteGuards';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ThreeAmbientBackground from './components/ThreeAmbientBackground';
import AnimatedPageTransition from './components/AnimatedPageTransition';
import ScrollToTop from './components/ScrollToTop';
import Skeleton from './components/Skeleton';
import checkinBg from './assets/checkin-bg.jpg';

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

function CheckInLoading() {
  return (
    <div
      role="status"
      className="grid min-h-[calc(100svh-5rem)] w-full place-items-center bg-black text-sm text-neutral-400"
    >
      Loading check-in…
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <ScrollToTop />
            <div
              className="min-h-screen flex flex-col bg-[#0B0B0C] bg-repeat text-[#F5F5F5] transition-colors relative selection:bg-[#FF6A00] selection:text-black"
              style={{
                backgroundImage: `linear-gradient(rgba(11, 11, 12, 0.55), rgba(11, 11, 12, 0.65)), url(${checkinBg})`,
                backgroundSize: '420px auto',
              }}
            >
              <ThreeAmbientBackground />
              <Navbar />
              <main className="flex-1 flex flex-col">
                <AnimatedPageTransition>
                  <Suspense
                    fallback={
                      <div className="max-w-5xl mx-auto w-full px-4 py-12 space-y-6">
                        <Skeleton className="h-10 w-56 rounded-xl" />
                        <Skeleton className="h-64 w-full rounded-2xl" />
                      </div>
                    }
                  >
                    <Routes>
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
                        <ProtectedRoute loadingFallback={<CheckInLoading />}>
                          <Suspense fallback={<CheckInLoading />}>
                            <AttendeeScanCheckin />
                          </Suspense>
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
              </main>
              <Footer />
            </div>
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
