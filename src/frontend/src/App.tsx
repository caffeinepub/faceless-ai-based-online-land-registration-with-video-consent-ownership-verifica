import { createRouter, createRoute, createRootRoute, RouterProvider, Outlet, useNavigate } from '@tanstack/react-router';
import { useInternetIdentity } from './hooks/useInternetIdentity';
import { useGetCallerUserProfile } from './hooks/useQueries';
import { Toaster } from '@/components/ui/sonner';
import { ThemeProvider } from 'next-themes';
import Layout from './components/Layout';
import ProfileSetupModal from './components/ProfileSetupModal';
import HomePage from './pages/HomePage';
import DocumentManagement from './pages/DocumentManagement';
import LandRegistration from './pages/LandRegistration';
import VideoConsent from './pages/VideoConsent';
import RegistrarDashboard from './pages/RegistrarDashboard';
import CitizenDashboard from './pages/CitizenDashboard';
import { useEffect } from 'react';

function LayoutWrapper() {
  return (
    <Layout>
      <Outlet />
    </Layout>
  );
}

function AppContent() {
  const { identity } = useInternetIdentity();
  const { data: userProfile, isLoading: profileLoading, isFetched } = useGetCallerUserProfile();
  const navigate = useNavigate();

  const isAuthenticated = !!identity;
  const showProfileSetup = isAuthenticated && !profileLoading && isFetched && userProfile === null;

  // Redirect to home if not authenticated
  useEffect(() => {
    if (!isAuthenticated) {
      navigate({ to: '/' });
    }
  }, [isAuthenticated, navigate]);

  return (
    <>
      {showProfileSetup && <ProfileSetupModal />}
      <Outlet />
    </>
  );
}

const rootRoute = createRootRoute({
  component: LayoutWrapper,
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: HomePage,
});

const appRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/app',
  component: AppContent,
});

const dashboardRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/dashboard',
  component: CitizenDashboard,
});

const documentsRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/documents',
  component: DocumentManagement,
});

const registerRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/register-land',
  component: LandRegistration,
});

const videoConsentRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/video-consent',
  component: VideoConsent,
});

const registrarRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/registrar-dashboard',
  component: RegistrarDashboard,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  appRoute.addChildren([
    dashboardRoute,
    documentsRoute,
    registerRoute,
    videoConsentRoute,
    registrarRoute,
  ]),
]);

const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
      <RouterProvider router={router} />
      <Toaster />
    </ThemeProvider>
  );
}
