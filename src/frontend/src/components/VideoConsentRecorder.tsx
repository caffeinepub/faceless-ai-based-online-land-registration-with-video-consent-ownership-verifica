import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useCamera } from '../camera/useCamera';
import { Video, StopCircle, RotateCcw, AlertTriangle, CheckCircle } from 'lucide-react';
import { Progress } from '@/components/ui/progress';

interface VideoConsentRecorderProps {
  userName: string;
  propertyAddress: string;
  onRecordingComplete: (videoBlob: Blob) => void;
}

export default function VideoConsentRecorder({ userName, propertyAddress, onRecordingComplete }: VideoConsentRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [showLivenessPrompt, setShowLivenessPrompt] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const { isActive, isSupported, error, startCamera, stopCamera, videoRef, canvasRef } = useCamera({
    facingMode: 'user',
    width: 1280,
    height: 720,
  });

  const maxRecordingTime = 30;
  const consentScript = `I, ${userName}, voluntarily agree to register the property located at ${propertyAddress}. I confirm that this transaction is made without force, coercion, or pressure.`;

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      stopCamera();
    };
  }, []);

  const handleStartRecording = async () => {
    await startCamera();
    
    // Show liveness detection prompt
    setShowLivenessPrompt(true);
    setTimeout(() => setShowLivenessPrompt(false), 3000);

    // Wait for camera to be ready
    setTimeout(() => {
      const stream = videoRef.current?.srcObject as MediaStream;
      if (!stream) return;

      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'video/webm;codecs=vp8,opus',
      });

      chunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'video/webm' });
        setRecordedBlob(blob);
        stopCamera();
      };

      mediaRecorder.start();
      mediaRecorderRef.current = mediaRecorder;
      setIsRecording(true);
      setRecordingTime(0);

      // Start timer
      timerRef.current = setInterval(() => {
        setRecordingTime((prev) => {
          if (prev >= maxRecordingTime) {
            handleStopRecording();
            return prev;
          }
          return prev + 1;
        });
      }, 1000);
    }, 500);
  };

  const handleStopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) clearInterval(timerRef.current);
    }
  };

  const handleReRecord = () => {
    setRecordedBlob(null);
    setRecordingTime(0);
  };

  const handleSubmit = () => {
    if (recordedBlob) {
      onRecordingComplete(recordedBlob);
    }
  };

  if (isSupported === false) {
    return (
      <Alert variant="destructive">
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>Camera is not supported on this device.</AlertDescription>
      </Alert>
    );
  }

  return (
    <Card className="w-full max-w-3xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Video className="h-5 w-5" />
          Video Consent Recording
        </CardTitle>
        <CardDescription>Record your consent statement for the land registration.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {error && (
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>{error.message}</AlertDescription>
          </Alert>
        )}

        <Alert>
          <AlertDescription>
            <strong>Please read the following statement clearly:</strong>
            <p className="mt-2 italic">{consentScript}</p>
          </AlertDescription>
        </Alert>

        {showLivenessPrompt && (
          <Alert className="border-blue-500 bg-blue-50">
            <AlertDescription className="text-blue-800">
              Please blink and turn your head slightly during recording for liveness verification.
            </AlertDescription>
          </Alert>
        )}

        {!recordedBlob && (
          <div className="space-y-4">
            <div className="relative w-full aspect-video bg-black rounded-lg overflow-hidden">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
              />
              {isRecording && (
                <div className="absolute top-4 right-4 bg-red-600 text-white px-3 py-1 rounded-full flex items-center gap-2">
                  <span className="w-2 h-2 bg-white rounded-full animate-pulse" />
                  Recording: {recordingTime}s / {maxRecordingTime}s
                </div>
              )}
            </div>
            <canvas ref={canvasRef} style={{ display: 'none' }} />

            {isRecording && (
              <Progress value={(recordingTime / maxRecordingTime) * 100} className="w-full" />
            )}

            {!isRecording && !isActive && (
              <Button onClick={handleStartRecording} className="w-full">
                <Video className="mr-2 h-4 w-4" />
                Start Recording
              </Button>
            )}

            {isRecording && (
              <Button onClick={handleStopRecording} variant="destructive" className="w-full">
                <StopCircle className="mr-2 h-4 w-4" />
                Stop Recording
              </Button>
            )}
          </div>
        )}

        {recordedBlob && (
          <div className="space-y-4">
            <Alert className="border-green-500 bg-green-50">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-800">
                Recording completed successfully! Duration: {recordingTime} seconds
              </AlertDescription>
            </Alert>

            <video
              src={URL.createObjectURL(recordedBlob)}
              controls
              className="w-full rounded-lg border"
            />

            <div className="flex gap-2">
              <Button onClick={handleReRecord} variant="outline" className="flex-1">
                <RotateCcw className="mr-2 h-4 w-4" />
                Re-record
              </Button>
              <Button onClick={handleSubmit} className="flex-1">
                Submit Consent Video
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
