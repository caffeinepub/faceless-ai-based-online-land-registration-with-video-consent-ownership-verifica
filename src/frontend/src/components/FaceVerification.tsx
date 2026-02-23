import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useCamera } from '../camera/useCamera';
import { Camera, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';
import { simulateFaceMatch } from '../utils/faceMatching';

interface FaceVerificationProps {
  profilePhotoUrl: string;
  onVerificationSuccess: () => void;
}

export default function FaceVerification({ profilePhotoUrl, onVerificationSuccess }: FaceVerificationProps) {
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [matchScore, setMatchScore] = useState<number | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [verificationStatus, setVerificationStatus] = useState<'idle' | 'capturing' | 'verifying' | 'success' | 'failed'>('idle');

  const { isActive, isSupported, error, isLoading, startCamera, stopCamera, capturePhoto, videoRef, canvasRef } = useCamera({
    facingMode: 'user',
    width: 640,
    height: 480,
  });

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const handleStartCamera = async () => {
    setVerificationStatus('capturing');
    await startCamera();
  };

  const handleCapture = async () => {
    const photo = await capturePhoto();
    if (!photo) return;

    const imageUrl = URL.createObjectURL(photo);
    setCapturedImage(imageUrl);
    setVerificationStatus('verifying');

    // Simulate face matching
    setTimeout(() => {
      const score = simulateFaceMatch();
      setMatchScore(score);

      if (score >= 70) {
        setVerificationStatus('success');
        setTimeout(() => {
          onVerificationSuccess();
        }, 1500);
      } else {
        setVerificationStatus('failed');
        setAttempts(attempts + 1);
      }
    }, 2000);
  };

  const handleRetry = () => {
    setCapturedImage(null);
    setMatchScore(null);
    setVerificationStatus('capturing');
  };

  const threshold = 70;
  const maxAttempts = 3;

  if (isSupported === false) {
    return (
      <Alert variant="destructive">
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>Camera is not supported on this device.</AlertDescription>
      </Alert>
    );
  }

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Camera className="h-5 w-5" />
          Face Verification
        </CardTitle>
        <CardDescription>
          We need to verify your identity by comparing your live photo with your profile picture.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {error && (
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>{error.message}</AlertDescription>
          </Alert>
        )}

        {attempts >= maxAttempts && (
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              Maximum attempts reached. Your case has been flagged for manual verification. Please contact support.
            </AlertDescription>
          </Alert>
        )}

        {verificationStatus === 'idle' && (
          <Button onClick={handleStartCamera} disabled={isLoading || attempts >= maxAttempts} className="w-full">
            <Camera className="mr-2 h-4 w-4" />
            Start Face Verification
          </Button>
        )}

        {(verificationStatus === 'capturing' || isActive) && !capturedImage && (
          <div className="space-y-4">
            <div className="relative w-full aspect-video bg-black rounded-lg overflow-hidden">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
              />
            </div>
            <canvas ref={canvasRef} style={{ display: 'none' }} />
            <Button onClick={handleCapture} disabled={!isActive || isLoading} className="w-full">
              Capture Photo
            </Button>
          </div>
        )}

        {capturedImage && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium mb-2">Profile Photo</p>
                <img src={profilePhotoUrl} alt="Profile" className="w-full rounded-lg border" />
              </div>
              <div>
                <p className="text-sm font-medium mb-2">Captured Photo</p>
                <img src={capturedImage} alt="Captured" className="w-full rounded-lg border" />
              </div>
            </div>

            {verificationStatus === 'verifying' && (
              <Alert>
                <AlertDescription>Verifying face match...</AlertDescription>
              </Alert>
            )}

            {matchScore !== null && verificationStatus === 'success' && (
              <Alert className="border-green-500 bg-green-50">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <AlertDescription className="text-green-800">
                  Face verification successful! Match score: {matchScore}%
                </AlertDescription>
              </Alert>
            )}

            {matchScore !== null && verificationStatus === 'failed' && (
              <Alert variant="destructive">
                <XCircle className="h-4 w-4" />
                <AlertDescription>
                  Face mismatch detected. Match score: {matchScore}% (Required: {threshold}%). Please try again.
                  <br />
                  Attempts: {attempts}/{maxAttempts}
                </AlertDescription>
              </Alert>
            )}

            {verificationStatus === 'failed' && attempts < maxAttempts && (
              <Button onClick={handleRetry} variant="outline" className="w-full">
                Retry Verification
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
