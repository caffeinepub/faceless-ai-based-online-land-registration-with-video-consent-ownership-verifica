import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export interface AuditLog {
    id: string;
    action: Action;
    initiator: Principal;
    timestamp: Time;
}
export type Time = bigint;
export interface DocumentMetaData {
    contentType: string;
    name: string;
    size: bigint;
    uploadDate: Time;
}
export interface LandRegistration {
    id: string;
    status: RegistrationStatus;
    value: bigint;
    owner: Principal;
    size: string;
    propertyId: string;
    address: string;
    registrationId: string;
}
export interface DocumentVerification {
    id: string;
    ocrResult: string;
    ownershipMatchScore: bigint;
    authenticityScore: bigint;
    documentId: string;
    verificationStatus: boolean;
}
export interface Document {
    id: string;
    url: ExternalBlob;
    ownerName: string;
    metadata: DocumentMetaData;
    user: Principal;
    docType: DocType;
}
export interface BasicUserProfile {
    appRole: AppRole;
    dateOfBirth: string;
    fullName: string;
    photoUrl?: ExternalBlob;
    email: string;
    idNumber: string;
    signatureUrl?: ExternalBlob;
    address: string;
    phone: string;
}
export interface VideoConsent {
    sentimentScore: bigint;
    coersionScore: bigint;
    consentScore: bigint;
    registrationId: string;
    videoUrl: ExternalBlob;
    transcript: string;
}
export enum Action {
    profileUpdate = "profileUpdate",
    registrationCreate = "registrationCreate",
    reviewRejection = "reviewRejection",
    registrationVerification = "registrationVerification",
    documentVerification = "documentVerification",
    reviewApproval = "reviewApproval",
    documentUpload = "documentUpload",
    consentVideoUpload = "consentVideoUpload"
}
export enum AppRole {
    admin = "admin",
    citizen = "citizen",
    registrar = "registrar"
}
export enum DocType {
    propertyTitle = "propertyTitle",
    idProof = "idProof",
    evidence = "evidence",
    saleDeed = "saleDeed"
}
export enum RegistrationStatus {
    verified = "verified",
    pending = "pending",
    approved = "approved",
    rejected = "rejected"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addDocumentVerification(verification: DocumentVerification): Promise<void>;
    allDocuments(): Promise<Array<Document>>;
    allRegistrations(): Promise<Array<LandRegistration>>;
    allVideoConsents(): Promise<Array<VideoConsent>>;
    approveReview(registrationId: string): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createLandRegistration(registration: LandRegistration): Promise<void>;
    createProfile(profile: BasicUserProfile): Promise<void>;
    getCallerUserProfile(): Promise<BasicUserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getDocument(id: string): Promise<Document | null>;
    getMyDocuments(): Promise<Array<Document>>;
    getMyRegistrations(): Promise<Array<LandRegistration>>;
    getUserAuditLog(user: Principal): Promise<Array<AuditLog>>;
    getUserProfile(user: Principal): Promise<BasicUserProfile | null>;
    getVideoConsent(registrationId: string): Promise<VideoConsent | null>;
    isCallerAdmin(): Promise<boolean>;
    rejectReview(registrationId: string): Promise<void>;
    saveCallerUserProfile(profile: BasicUserProfile): Promise<void>;
    updateRegistrationStatus(registrationId: string, newStatus: RegistrationStatus): Promise<void>;
    uploadConsentVideo(consent: VideoConsent): Promise<void>;
    uploadDocument(document: Document): Promise<void>;
}
