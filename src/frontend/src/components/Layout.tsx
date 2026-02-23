import { Link, useNavigate } from '@tanstack/react-router';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useGetCallerUserProfile } from '../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Menu, X, FileText, Video, Home, LayoutDashboard } from 'lucide-react';
import { useState } from 'react';
import { SiCoffeescript } from 'react-icons/si';

export default function Layout({ children }: { children: React.ReactNode }) {
  const { identity, login, clear, loginStatus } = useInternetIdentity();
  const { data: userProfile } = useGetCallerUserProfile();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isAuthenticated = !!identity;
  const isLoggingIn = loginStatus === 'logging-in';

  const handleAuth = async () => {
    if (isAuthenticated) {
      await clear();
      navigate({ to: '/' });
    } else {
      try {
        await login();
      } catch (error: any) {
        console.error('Login error:', error);
        if (error.message === 'User is already authenticated') {
          await clear();
          setTimeout(() => login(), 300);
        }
      }
    }
  };

  const isRegistrar = userProfile?.appRole === 'registrar' || userProfile?.appRole === 'admin';

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-blue-50 via-white to-blue-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-blue-900 to-blue-800 text-white shadow-lg sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center gap-3 hover:opacity-90 transition-opacity">
              <img src="/assets/generated/govt-seal.dim_64x64.png" alt="Government Seal" className="h-12 w-12" />
              <div>
                <h1 className="text-xl font-bold tracking-tight">Land Registration Portal</h1>
                <p className="text-xs text-blue-200">AI-Powered Verification System</p>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-6">
              {isAuthenticated && userProfile && (
                <>
                  <Link
                    to="/app/dashboard"
                    className="flex items-center gap-2 hover:text-blue-200 transition-colors"
                  >
                    <Home className="h-4 w-4" />
                    Dashboard
                  </Link>
                  <Link
                    to="/app/documents"
                    className="flex items-center gap-2 hover:text-blue-200 transition-colors"
                  >
                    <FileText className="h-4 w-4" />
                    Documents
                  </Link>
                  {isRegistrar && (
                    <Link
                      to="/app/registrar-dashboard"
                      className="flex items-center gap-2 hover:text-blue-200 transition-colors"
                    >
                      <LayoutDashboard className="h-4 w-4" />
                      Registrar
                    </Link>
                  )}
                </>
              )}
              <Button
                onClick={handleAuth}
                disabled={isLoggingIn}
                variant={isAuthenticated ? 'outline' : 'default'}
                className={
                  isAuthenticated
                    ? 'bg-white text-blue-900 hover:bg-blue-50'
                    : 'bg-blue-600 hover:bg-blue-700 text-white'
                }
              >
                {isLoggingIn ? 'Logging in...' : isAuthenticated ? 'Logout' : 'Login'}
              </Button>
            </nav>

            {/* Mobile Menu Button */}
            <button
              className="md:hidden p-2"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>

          {/* Mobile Navigation */}
          {mobileMenuOpen && (
            <nav className="md:hidden mt-4 pb-4 border-t border-blue-700 pt-4 space-y-3">
              {isAuthenticated && userProfile && (
                <>
                  <Link
                    to="/app/dashboard"
                    className="flex items-center gap-2 hover:text-blue-200 transition-colors"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <Home className="h-4 w-4" />
                    Dashboard
                  </Link>
                  <Link
                    to="/app/documents"
                    className="flex items-center gap-2 hover:text-blue-200 transition-colors"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <FileText className="h-4 w-4" />
                    Documents
                  </Link>
                  {isRegistrar && (
                    <Link
                      to="/app/registrar-dashboard"
                      className="flex items-center gap-2 hover:text-blue-200 transition-colors"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <LayoutDashboard className="h-4 w-4" />
                      Registrar
                    </Link>
                  )}
                </>
              )}
              <Button
                onClick={() => {
                  handleAuth();
                  setMobileMenuOpen(false);
                }}
                disabled={isLoggingIn}
                variant={isAuthenticated ? 'outline' : 'default'}
                className="w-full"
              >
                {isLoggingIn ? 'Logging in...' : isAuthenticated ? 'Logout' : 'Login'}
              </Button>
            </nav>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Footer */}
      <footer className="bg-blue-900 text-white py-6 mt-auto">
        <div className="container mx-auto px-4 text-center">
          <p className="text-sm text-blue-200">
            © {new Date().getFullYear()} Land Registration Portal. All rights reserved.
          </p>
          <p className="text-xs text-blue-300 mt-2 flex items-center justify-center gap-1">
            Built with <SiCoffeescript className="h-3 w-3 text-red-400" /> using{' '}
            <a
              href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(
                window.location.hostname
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-white transition-colors"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
