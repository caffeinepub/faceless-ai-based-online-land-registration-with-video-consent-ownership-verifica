import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useGetMyDocuments, useCreateLandRegistration } from '../hooks/useQueries';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertTriangle, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { RegistrationStatus } from '../backend';
import type { LandRegistration } from '../backend';

export default function LandRegistration() {
  const { identity } = useInternetIdentity();
  const { data: documents = [] } = useGetMyDocuments();
  const createRegistration = useCreateLandRegistration();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    propertyId: '',
    address: '',
    size: '',
    value: '',
  });

  const verifiedDocuments = documents.length > 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!identity) {
      toast.error('Please login to continue');
      return;
    }

    if (!verifiedDocuments) {
      toast.error('Please upload documents first');
      return;
    }

    try {
      const registration: LandRegistration = {
        id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        owner: identity.getPrincipal(),
        registrationId: `REG-${Date.now()}`,
        propertyId: formData.propertyId,
        address: formData.address,
        size: formData.size,
        value: BigInt(formData.value),
        status: RegistrationStatus.pending,
      };

      await createRegistration.mutateAsync(registration);
      toast.success('Registration created successfully!');
      navigate({ to: '/app/video-consent' });
    } catch (error) {
      console.error('Registration error:', error);
      toast.error('Failed to create registration');
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-blue-900 mb-2">Land Registration</h1>
          <p className="text-gray-600">Enter property details for registration</p>
        </div>

        {!verifiedDocuments && (
          <Alert variant="destructive" className="mb-6">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              Please upload and verify your documents before proceeding with registration.
            </AlertDescription>
          </Alert>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Property Information</CardTitle>
            <CardDescription>Provide accurate details about the property</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="propertyId">Property Survey Number *</Label>
                <Input
                  id="propertyId"
                  value={formData.propertyId}
                  onChange={(e) => setFormData({ ...formData, propertyId: e.target.value })}
                  required
                  disabled={!verifiedDocuments}
                />
              </div>

              <div>
                <Label htmlFor="address">Property Address *</Label>
                <Input
                  id="address"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  required
                  disabled={!verifiedDocuments}
                />
              </div>

              <div>
                <Label htmlFor="size">Land Area (sq. ft.) *</Label>
                <Input
                  id="size"
                  value={formData.size}
                  onChange={(e) => setFormData({ ...formData, size: e.target.value })}
                  required
                  disabled={!verifiedDocuments}
                />
              </div>

              <div>
                <Label htmlFor="value">Market Value (₹) *</Label>
                <Input
                  id="value"
                  type="number"
                  value={formData.value}
                  onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                  required
                  disabled={!verifiedDocuments}
                />
              </div>

              <Button type="submit" className="w-full" disabled={!verifiedDocuments || createRegistration.isPending}>
                {createRegistration.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating Registration...
                  </>
                ) : (
                  'Proceed to Video Consent'
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
