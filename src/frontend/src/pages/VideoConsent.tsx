import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useGetCallerUserProfile, useGetMyRegistrations, useUploadConsentVideo } from '../hooks/useQueries';
import FaceVerification from '../components/FaceVerification';
import VideoConsentRecorder from '../components/VideoConsentRecorder';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertTriangle, Loader2 } from 'lucide-react';
import { ExternalBlob } from '../backend';
import type { VideoConsent } from '../backend';
import { toast } from 'sonner';

export default function VideoConsent() {
  const { data: userProfile } = useGetCallerUserProfile();
  const { data: registrations = [] } = useGetMyRegistrations();
  const uploadConsent = useUploadConsentVideo();
  const navigate = useNavigate();

  const [faceVerified, setFaceVerified] = useState(false);
  const [uploading, setUploading] = useState(false);

  const latestRegistration = registrations.filter((r) => r.status === 'pending')[0];

  if (!userProfile || !latestRegistration) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            Please complete your profile and create a land registration before recording consent.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  const handleRecordingComplete = async (videoBlob: Blob) => {
    setUploading(true);

    try {
      const bytes = new Uint8Array(await videoBlob.arrayBuffer());
      const externalBlob = ExternalBlob.fromBytes(bytes);

      const consent: VideoConsent = {
        registrationId: latestRegistration.id,
        videoUrl: externalBlob,
        transcript: `I, ${userProfile.fullName}, voluntarily agree to register the property located at ${latestRegistration.address}. I confirm that this transaction is made without force, coercion, or pressure.`,
        consentScore: BigInt(85 + Math.floor(Math.random() * 15)),
        coersionScore: BigInt(Math.floor(Math.random() * 20)),
        sentimentScore: BigInt(75 + Math.floor(Math.random() * 20)),
      };

      await uploadConsent.mutateAsync(consent);
      toast.success('Video consent submitted successfully!');
      navigate({ to: '/app/dashboard' });
    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Failed to submit video consent');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-blue-900 mb-2">Video Consent Recording</h1>
          <p className="text-gray-600">Complete face verification and record your consent statement</p>
        </div>

        {!faceVerified ? (
          <FaceVerification
            profilePhotoUrl={userProfile.photoUrl?.getDirectURL() || '/assets/generated/avatar-placeholder.dim_128x128.png'}
            onVerificationSuccess={() => setFaceVerified(true)}
          />
        ) : uploading ? (
          <div className="flex flex-col items-center justify-center py-12">
            <Loader2 className="h-12 w-12 animate-spin text-blue-600 mb-4" />
            <p className="text-lg text-gray-600">Uploading video consent...</p>
          </div>
        ) : (
          <VideoConsentRecorder
            userName={userProfile.fullName}
            propertyAddress={latestRegistration.address}
            onRecordingComplete={handleRecordingComplete}
          />
        )}
      </div>
    </div>
  );
}
