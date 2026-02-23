import { useGetCallerUserProfile, useGetMyDocuments, useGetMyRegistrations } from '../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useNavigate } from '@tanstack/react-router';
import { FileText, Video, CheckCircle, Clock, XCircle, User } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { RegistrationStatus } from '../backend';

export default function CitizenDashboard() {
  const { data: userProfile, isLoading: profileLoading } = useGetCallerUserProfile();
  const { data: documents = [], isLoading: docsLoading } = useGetMyDocuments();
  const { data: registrations = [], isLoading: regsLoading } = useGetMyRegistrations();
  const navigate = useNavigate();

  if (profileLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Skeleton className="h-8 w-64 mb-6" />
        <div className="grid md:grid-cols-3 gap-6">
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
        </div>
      </div>
    );
  }

  const pendingRegistrations = registrations.filter((r) => r.status === RegistrationStatus.pending).length;
  const approvedRegistrations = registrations.filter((r) => r.status === RegistrationStatus.approved).length;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-blue-900 mb-2">Welcome, {userProfile?.fullName}</h1>
        <p className="text-gray-600">Manage your land registration applications</p>
      </div>

      {/* Stats Cards */}
      <div className="grid md:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Documents</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <FileText className="h-8 w-8 text-blue-600" />
              <span className="text-3xl font-bold">{documents.length}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Pending</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Clock className="h-8 w-8 text-orange-600" />
              <span className="text-3xl font-bold">{pendingRegistrations}</span>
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
              <span className="text-3xl font-bold">{approvedRegistrations}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <User className="h-8 w-8 text-blue-600" />
              <span className="text-3xl font-bold">{registrations.length}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid md:grid-cols-2 gap-6 mb-8">
        <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigate({ to: '/app/documents' })}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-blue-600" />
              Upload Documents
            </CardTitle>
            <CardDescription>Submit property documents for verification</CardDescription>
          </CardHeader>
        </Card>

        <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigate({ to: '/app/register-land' })}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Video className="h-5 w-5 text-blue-600" />
              New Registration
            </CardTitle>
            <CardDescription>Start a new land registration application</CardDescription>
          </CardHeader>
        </Card>
      </div>

      {/* Recent Registrations */}
      <Card>
        <CardHeader>
          <CardTitle>My Registrations</CardTitle>
          <CardDescription>Track your land registration applications</CardDescription>
        </CardHeader>
        <CardContent>
          {regsLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-20" />
              <Skeleton className="h-20" />
            </div>
          ) : registrations.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">No registrations yet. Start your first application!</p>
          ) : (
            <div className="space-y-3">
              {registrations.map((reg) => (
                <div key={reg.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                  <div>
                    <p className="font-medium">Registration #{reg.registrationId}</p>
                    <p className="text-sm text-muted-foreground">{reg.address}</p>
                  </div>
                  <Badge variant={reg.status === RegistrationStatus.approved ? 'default' : reg.status === RegistrationStatus.rejected ? 'destructive' : 'secondary'}>
                    {reg.status}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
