import { useState } from 'react';
import { useGetMyDocuments, useUploadDocument } from '../hooks/useQueries';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import DocumentUploadCard from '../components/DocumentUploadCard';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ExternalBlob, DocType } from '../backend';
import type { Document } from '../backend';
import { toast } from 'sonner';
import { FileText, Eye } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

export default function DocumentManagement() {
  const { identity } = useInternetIdentity();
  const { data: documents = [], isLoading } = useGetMyDocuments();
  const uploadDocument = useUploadDocument();

  const handleUpload = async (file: File, docType: DocType) => {
    if (!identity) {
      toast.error('Please login to upload documents');
      return;
    }

    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const blob = ExternalBlob.fromBytes(bytes);

      const document: Document = {
        id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        user: identity.getPrincipal(),
        docType,
        url: blob,
        metadata: {
          name: file.name,
          size: BigInt(file.size),
          contentType: file.type,
          uploadDate: BigInt(Date.now() * 1000000),
        },
        ownerName: '',
      };

      await uploadDocument.mutateAsync(document);
      toast.success('Document uploaded successfully!');
    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Failed to upload document');
    }
  };

  const docTypeLabels: Record<string, string> = {
    [DocType.idProof]: 'Government ID Proof',
    [DocType.propertyTitle]: 'Property Title Document',
    [DocType.saleDeed]: 'Sale Deed',
    [DocType.evidence]: 'Supporting Evidence',
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-blue-900 mb-2">Document Management</h1>
        <p className="text-gray-600">Upload and manage your property documents</p>
      </div>

      {/* Upload Section */}
      <div className="mb-12">
        <h2 className="text-2xl font-semibold mb-6">Upload Documents</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          <DocumentUploadCard title="Government ID" docType={DocType.idProof} onUpload={handleUpload} />
          <DocumentUploadCard title="Property Title" docType={DocType.propertyTitle} onUpload={handleUpload} />
          <DocumentUploadCard title="Sale Deed" docType={DocType.saleDeed} onUpload={handleUpload} />
          <DocumentUploadCard title="Supporting Docs" docType={DocType.evidence} onUpload={handleUpload} />
        </div>
      </div>

      {/* Uploaded Documents */}
      <Card>
        <CardHeader>
          <CardTitle>My Documents</CardTitle>
          <CardDescription>View and manage your uploaded documents</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-20" />
              <Skeleton className="h-20" />
              <Skeleton className="h-20" />
            </div>
          ) : documents.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <p className="text-muted-foreground">No documents uploaded yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {documents.map((doc) => (
                <div key={doc.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                  <div className="flex items-center gap-4">
                    <FileText className="h-8 w-8 text-blue-600" />
                    <div>
                      <p className="font-medium">{doc.metadata.name}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant="outline">{docTypeLabels[doc.docType] || doc.docType}</Badge>
                        <span className="text-xs text-muted-foreground">
                          {(Number(doc.metadata.size) / 1024).toFixed(2)} KB
                        </span>
                      </div>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => window.open(doc.url.getDirectURL(), '_blank')}
                  >
                    <Eye className="mr-2 h-4 w-4" />
                    View
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
