import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { CheckCircle, XCircle, FileText, Video } from 'lucide-react';
import type { LandRegistration, Document, VideoConsent } from '../backend';
import { useState } from 'react';

interface RegistrationDetailCardProps {
  registration: LandRegistration;
  documents: Document[];
  videoConsent: VideoConsent | null;
  onApprove: (registrationId: string) => void;
  onReject: (registrationId: string) => void;
}

export default function RegistrationDetailCard({
  registration,
  documents,
  videoConsent,
  onApprove,
  onReject,
}: RegistrationDetailCardProps) {
  const [remarks, setRemarks] = useState('');
  const [expanded, setExpanded] = useState(false);

  const getStatusBadge = (status: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
      pending: 'secondary',
      verified: 'default',
      approved: 'default',
      rejected: 'destructive',
    };
    return <Badge variant={variants[status] || 'outline'}>{status.toUpperCase()}</Badge>;
  };

  const relatedDocs = documents.filter((doc) => doc.user.toString() === registration.owner.toString());

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-lg">Registration #{registration.registrationId}</CardTitle>
            <p className="text-sm text-muted-foreground mt-1">{registration.address}</p>
          </div>
          {getStatusBadge(registration.status)}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="font-medium">Property ID</p>
            <p className="text-muted-foreground">{registration.propertyId}</p>
          </div>
          <div>
            <p className="font-medium">Size</p>
            <p className="text-muted-foreground">{registration.size}</p>
          </div>
          <div>
            <p className="font-medium">Value</p>
            <p className="text-muted-foreground">₹{registration.value.toString()}</p>
          </div>
          <div>
            <p className="font-medium">Owner</p>
            <p className="text-muted-foreground text-xs">{registration.owner.toString().slice(0, 12)}...</p>
          </div>
        </div>

        <Button variant="outline" size="sm" onClick={() => setExpanded(!expanded)} className="w-full">
          {expanded ? 'Hide Details' : 'View Details'}
        </Button>

        {expanded && (
          <>
            <Separator />

            <div className="space-y-3">
              <h4 className="font-semibold flex items-center gap-2">
                <FileText className="h-4 w-4" />
                Documents ({relatedDocs.length})
              </h4>
              {relatedDocs.length > 0 ? (
                <div className="space-y-2">
                  {relatedDocs.map((doc) => (
                    <div key={doc.id} className="flex items-center justify-between p-2 bg-muted rounded">
                      <div>
                        <p className="text-sm font-medium">{doc.metadata.name}</p>
                        <p className="text-xs text-muted-foreground">{doc.docType}</p>
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => window.open(doc.url.getDirectURL(), '_blank')}
                      >
                        View
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No documents uploaded</p>
              )}
            </div>

            {videoConsent && (
              <>
                <Separator />
                <div className="space-y-3">
                  <h4 className="font-semibold flex items-center gap-2">
                    <Video className="h-4 w-4" />
                    Video Consent & AI Analysis
                  </h4>
                  <video
                    src={videoConsent.videoUrl.getDirectURL()}
                    controls
                    className="w-full rounded-lg border"
                  />
                  <div className="grid grid-cols-3 gap-2 text-sm">
                    <div className="p-2 bg-muted rounded">
                      <p className="font-medium">Consent Score</p>
                      <p className="text-lg font-bold text-green-600">{videoConsent.consentScore.toString()}%</p>
                    </div>
                    <div className="p-2 bg-muted rounded">
                      <p className="font-medium">Coercion Risk</p>
                      <p className="text-lg font-bold text-orange-600">{videoConsent.coersionScore.toString()}%</p>
                    </div>
                    <div className="p-2 bg-muted rounded">
                      <p className="font-medium">Sentiment</p>
                      <p className="text-lg font-bold text-blue-600">{videoConsent.sentimentScore.toString()}%</p>
                    </div>
                  </div>
                  <div className="p-3 bg-muted rounded">
                    <p className="text-xs font-medium mb-1">Transcript:</p>
                    <p className="text-sm">{videoConsent.transcript}</p>
                  </div>
                </div>
              </>
            )}

            {registration.status === 'pending' && (
              <>
                <Separator />
                <div className="space-y-3">
                  <Textarea
                    placeholder="Add remarks (optional)"
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    rows={3}
                  />
                  <div className="flex gap-2">
                    <Button
                      onClick={() => onApprove(registration.id)}
                      className="flex-1 bg-green-600 hover:bg-green-700"
                    >
                      <CheckCircle className="mr-2 h-4 w-4" />
                      Approve
                    </Button>
                    <Button
                      onClick={() => onReject(registration.id)}
                      variant="destructive"
                      className="flex-1"
                    >
                      <XCircle className="mr-2 h-4 w-4" />
                      Reject
                    </Button>
                  </div>
                </div>
              </>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
