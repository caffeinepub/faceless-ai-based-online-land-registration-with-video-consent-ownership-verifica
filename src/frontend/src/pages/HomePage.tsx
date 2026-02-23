import { useNavigate } from '@tanstack/react-router';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Shield, FileCheck, Video, CheckCircle } from 'lucide-react';

export default function HomePage() {
  const { identity } = useInternetIdentity();
  const navigate = useNavigate();

  const isAuthenticated = !!identity;

  const handleGetStarted = () => {
    if (isAuthenticated) {
      navigate({ to: '/app/dashboard' });
    }
  };

  return (
    <div className="container mx-auto px-4 py-12">
      {/* Hero Section */}
      <div className="text-center max-w-4xl mx-auto mb-16">
        <h1 className="text-4xl md:text-5xl font-bold text-blue-900 mb-4">
          Secure AI-Based Land Registration
        </h1>
        <p className="text-xl text-gray-600 mb-8">
          Experience the future of property registration with AI-powered document verification, face matching, and video consent recording.
        </p>
        {isAuthenticated && (
          <Button size="lg" onClick={handleGetStarted} className="bg-blue-600 hover:bg-blue-700">
            Go to Dashboard
          </Button>
        )}
        {!isAuthenticated && (
          <p className="text-gray-500">Please login to get started</p>
        )}
      </div>

      {/* Features Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
        <Card className="border-blue-200 hover:shadow-lg transition-shadow">
          <CardHeader>
            <Shield className="h-10 w-10 text-blue-600 mb-2" />
            <CardTitle>Secure Authentication</CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription>
              Internet Identity-based authentication ensures your data is protected with blockchain-level security.
            </CardDescription>
          </CardContent>
        </Card>

        <Card className="border-blue-200 hover:shadow-lg transition-shadow">
          <CardHeader>
            <FileCheck className="h-10 w-10 text-blue-600 mb-2" />
            <CardTitle>AI Document Verification</CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription>
              Advanced AI analyzes documents for authenticity, ownership matching, and tampering detection.
            </CardDescription>
          </CardContent>
        </Card>

        <Card className="border-blue-200 hover:shadow-lg transition-shadow">
          <CardHeader>
            <Video className="h-10 w-10 text-blue-600 mb-2" />
            <CardTitle>Video Consent</CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription>
              Live video recording with face matching and sentiment analysis prevents fraud and coercion.
            </CardDescription>
          </CardContent>
        </Card>

        <Card className="border-blue-200 hover:shadow-lg transition-shadow">
          <CardHeader>
            <CheckCircle className="h-10 w-10 text-blue-600 mb-2" />
            <CardTitle>Registrar Approval</CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription>
              Comprehensive review dashboard for registrars with complete audit trails and AI insights.
            </CardDescription>
          </CardContent>
        </Card>
      </div>

      {/* Process Steps */}
      <div className="max-w-4xl mx-auto">
        <h2 className="text-3xl font-bold text-center text-blue-900 mb-8">How It Works</h2>
        <div className="space-y-6">
          {[
            { step: 1, title: 'Create Profile', desc: 'Complete your profile with personal details and documents' },
            { step: 2, title: 'Upload Documents', desc: 'Submit property documents for AI verification' },
            { step: 3, title: 'Face Verification', desc: 'Verify your identity through live face matching' },
            { step: 4, title: 'Video Consent', desc: 'Record your consent statement with liveness detection' },
            { step: 5, title: 'Registrar Review', desc: 'Registrar reviews and approves your application' },
          ].map((item) => (
            <div key={item.step} className="flex items-start gap-4 p-4 bg-white rounded-lg shadow">
              <div className="flex-shrink-0 w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold">
                {item.step}
              </div>
              <div>
                <h3 className="font-semibold text-lg text-blue-900">{item.title}</h3>
                <p className="text-gray-600">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
