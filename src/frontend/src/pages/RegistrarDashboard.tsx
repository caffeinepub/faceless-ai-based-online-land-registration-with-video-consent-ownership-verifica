import { useAllRegistrations, useAllDocuments, useAllVideoConsents, useApproveReview, useRejectReview } from '../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import RegistrationDetailCard from '../components/RegistrationDetailCard';
import { Skeleton } from '@/components/ui/skeleton';
import { Clock, CheckCircle, XCircle, FileText } from 'lucide-react';
import { toast } from 'sonner';

export default function RegistrarDashboard() {
  const { data: registrations = [], isLoading: regsLoading } = useAllRegistrations();
  const { data: documents = [] } = useAllDocuments();
  const { data: videoConsents = [] } = useAllVideoConsents();
  const approveReview = useApproveReview();
  const rejectReview = useRejectReview();

  const pendingRegistrations = registrations.filter((r) => r.status === 'pending');
  const approvedRegistrations = registrations.filter((r) => r.status === 'approved');
  const rejectedRegistrations = registrations.filter((r) => r.status === 'rejected');

  const handleApprove = async (registrationId: string) => {
    try {
      await approveReview.mutateAsync(registrationId);
      toast.success('Registration approved successfully!');
    } catch (error) {
      console.error('Approval error:', error);
      toast.error('Failed to approve registration');
    }
  };

  const handleReject = async (registrationId: string) => {
    try {
      await rejectReview.mutateAsync(registrationId);
      toast.success('Registration rejected');
    } catch (error) {
      console.error('Rejection error:', error);
      toast.error('Failed to reject registration');
    }
  };

  const getVideoConsent = (registrationId: string) => {
    return videoConsents.find((vc) => vc.registrationId === registrationId) || null;
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-blue-900 mb-2">Registrar Dashboard</h1>
        <p className="text-gray-600">Review and approve land registration applications</p>
      </div>

      {/* Stats */}
      <div className="grid md:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Applications</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <FileText className="h-8 w-8 text-blue-600" />
              <span className="text-3xl font-bold">{registrations.length}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Pending Review</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Clock className="h-8 w-8 text-orange-600" />
              <span className="text-3xl font-bold">{pendingRegistrations.length}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Approved</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <CheckCircle className="h-8 w-8 text-green-600" />
              <span className="text-3xl font-bold">{approvedRegistrations.length}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Rejected</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <XCircle className="h-8 w-8 text-red-600" />
              <span className="text-3xl font-bold">{rejectedRegistrations.length}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Registrations Tabs */}
      <Tabs defaultValue="pending">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="pending">
            Pending ({pendingRegistrations.length})
          </TabsTrigger>
          <TabsTrigger value="approved">
            Approved ({approvedRegistrations.length})
          </TabsTrigger>
          <TabsTrigger value="rejected">
            Rejected ({rejectedRegistrations.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="space-y-4 mt-6">
          {regsLoading ? (
            <div className="space-y-4">
              <Skeleton className="h-48" />
              <Skeleton className="h-48" />
            </div>
          ) : pendingRegistrations.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center text-muted-foreground">
                No pending registrations
              </CardContent>
            </Card>
          ) : (
            pendingRegistrations.map((reg) => (
              <RegistrationDetailCard
                key={reg.id}
                registration={reg}
                documents={documents}
                videoConsent={getVideoConsent(reg.id)}
                onApprove={handleApprove}
                onReject={handleReject}
              />
            ))
          )}
        </TabsContent>

        <TabsContent value="approved" className="space-y-4 mt-6">
          {approvedRegistrations.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center text-muted-foreground">
                No approved registrations
              </CardContent>
            </Card>
          ) : (
            approvedRegistrations.map((reg) => (
              <RegistrationDetailCard
                key={reg.id}
                registration={reg}
                documents={documents}
                videoConsent={getVideoConsent(reg.id)}
                onApprove={handleApprove}
                onReject={handleReject}
              />
            ))
          )}
        </TabsContent>

        <TabsContent value="rejected" className="space-y-4 mt-6">
          {rejectedRegistrations.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center text-muted-foreground">
                No rejected registrations
              </CardContent>
            </Card>
          ) : (
            rejectedRegistrations.map((reg) => (
              <RegistrationDetailCard
                key={reg.id}
                registration={reg}
                documents={documents}
                videoConsent={getVideoConsent(reg.id)}
                onApprove={handleApprove}
                onReject={handleReject}
              />
            ))
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
