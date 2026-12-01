import React from 'react';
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
import checkinBg from './assets/checkin-bg.jpg';

// Pages
import ExploreEvents from './pages/ExploreEvents';
import EventDetail from './pages/EventDetail';
import Login from './pages/Login';
import Register from './pages/Register';
import MyRegistrations from './pages/MyRegistrations';
import MyCertificates from './pages/MyCertificates';
import VerifyCertificate from './pages/VerifyCertificate';
import OrganizerDashboard from './pages/OrganizerDashboard';
import AdminDashboard from './pages/AdminDashboard';
import EventLiveRoom from './pages/EventLiveRoom';
import AttendeeScanCheckin from './pages/AttendeeScanCheckin';
import Flashback from './pages/Flashback';
import ChitChat from './pages/ChitChat';
import NotFound from './pages/NotFound';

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
