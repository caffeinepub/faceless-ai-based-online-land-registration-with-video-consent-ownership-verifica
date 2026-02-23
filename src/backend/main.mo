import Set "mo:core/Set";
import Text "mo:core/Text";
import Iter "mo:core/Iter";
import Array "mo:core/Array";
import Map "mo:core/Map";
import Order "mo:core/Order";
import Time "mo:core/Time";
import List "mo:core/List";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Blob "mo:core/Blob";
import Nat64 "mo:core/Nat64";
import MixinStorage "blob-storage/Mixin";
import Storage "blob-storage/Storage";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  // === Add Components ===
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);
  include MixinStorage();

  // === User Roles === 
  // #admin -> Admin
  // #user -> Registrar
  // #guest -> Citizen (unauthenticated or basic authenticated users)

  // === Data Models ===
  public type BasicUserProfile = {
    fullName : Text;
    dateOfBirth : Text;
    address : Text;
    idNumber : Text;
    phone : Text;
    email : Text;
    photoUrl : ?Storage.ExternalBlob;
    signatureUrl : ?Storage.ExternalBlob;
    // Role indicator for application logic
    appRole : AppRole;
  };

  public type AppRole = {
    #citizen;
    #registrar;
    #admin;
  };

  public type Document = {
    id : Text;
    user : Principal;
    docType : DocType;
    url : Storage.ExternalBlob;
    metadata : DocumentMetaData;
    ownerName : Text;
  };

  public type DocumentMetaData = {
    name : Text;
    size : Nat;
    contentType : Text;
    uploadDate : Time.Time;
  };

  public type DocType = {
    #idProof;
    #propertyTitle;
    #saleDeed;
    #evidence;
  };

  public type DocumentVerification = {
    id : Text;
    documentId : Text;
    ocrResult : Text;
    authenticityScore : Nat;
    ownershipMatchScore : Nat;
    verificationStatus : Bool;
  };

  public type LandRegistration = {
    id : Text;
    owner : Principal;
    registrationId : Text;
    propertyId : Text;
    address : Text;
    size : Text;
    value : Nat;
    status : RegistrationStatus;
  };

  public type RegistrationStatus = {
    #pending;
    #verified;
    #approved;
    #rejected;
  };

  public type VideoConsent = {
    registrationId : Text;
    videoUrl : Storage.ExternalBlob;
    transcript : Text;
    consentScore : Nat;
    coersionScore : Nat;
    sentimentScore : Nat;
  };

  public type AuditLog = {
    id : Text;
    initiator : Principal;
    action : Action;
    timestamp : Time.Time;
  };

  public type Action = {
    #profileUpdate;
    #documentUpload;
    #documentVerification;
    #registrationCreate;
    #registrationVerification;
    #consentVideoUpload;
    #reviewApproval;
    #reviewRejection;
  };

  // === Persistent State ===
  let nextRoleId = (0 : Nat);
  let userProfiles = Map.empty<Principal, BasicUserProfile>();
  let documents = Map.empty<Text, Document>();
  let landRegistrations = Map.empty<Text, LandRegistration>();
  let videoConsents = Map.empty<Text, VideoConsent>();
  let registrationAuditLogs = Map.empty<Text, List.List<AuditLog>>();

  // === Helper Functions ===
  func isRegistrarOrAdmin(caller : Principal) : Bool {
    // Registrars have #user role, Admins have #admin role
    AccessControl.hasPermission(accessControlState, caller, #user) or 
    AccessControl.isAdmin(accessControlState, caller)
  };

  func getCallerAppRole(caller : Principal) : AppRole {
    switch (userProfiles.get(caller)) {
      case (null) { #citizen };
      case (?profile) { profile.appRole };
    }
  };

  func isRegistrarRole(caller : Principal) : Bool {
    let appRole = getCallerAppRole(caller);
    switch (appRole) {
      case (#registrar) { true };
      case (#admin) { true };
      case (_) { false };
    }
  };

  // === Required User Profile Management Functions ===
  public query ({ caller }) func getCallerUserProfile() : async ?BasicUserProfile {
    userProfiles.get(caller);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : BasicUserProfile) : async () {
    userProfiles.add(caller, profile);
    await logAction(caller, #profileUpdate);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?BasicUserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  // === User Profile Management ===
  public shared ({ caller }) func createProfile(profile : BasicUserProfile) : async () {
    userProfiles.add(caller, profile);
    await logAction(caller, #profileUpdate);
  };

  public shared ({ caller }) func uploadDocument(document : Document) : async () {
    // Verify ownership
    if (document.user != caller) {
      Runtime.trap("Unauthorized: Can only upload documents for yourself");
    };
    documents.add(document.id, document);
    await logAction(caller, #documentUpload);
  };

  public query ({ caller }) func getDocument(id : Text) : async ?Document {
    let doc = switch (documents.get(id)) {
      case (null) { return null };
      case (?d) { d };
    };
    
    // Users can only view their own documents, registrars and admins can view all
    if (doc.user != caller and not isRegistrarOrAdmin(caller)) {
      Runtime.trap("Unauthorized: Can only view your own documents");
    };
    
    ?doc;
  };

  public shared ({ caller }) func addDocumentVerification(verification : DocumentVerification) : async () {
    let documentId = verification.documentId;
    let existingDoc = switch (documents.get(documentId)) {
      case (null) { Runtime.trap("Document not found") };
      case (?doc) { doc };
    };

    // Verify ownership - only document owner can verify their documents
    if (existingDoc.user != caller) {
      Runtime.trap("Unauthorized: Can only verify your own documents");
    };

    documents.add(documentId, existingDoc);
    await logAction(caller, #documentVerification);
  };

  public shared ({ caller }) func createLandRegistration(registration : LandRegistration) : async () {
    // Verify ownership
    if (registration.owner != caller) {
      Runtime.trap("Unauthorized: Can only create registrations for yourself");
    };
    landRegistrations.add(registration.id, registration);
    await logAction(caller, #registrationCreate);
  };

  public shared ({ caller }) func uploadConsentVideo(consent : VideoConsent) : async () {
    // Verify the caller owns the registration
    let registration = switch (landRegistrations.get(consent.registrationId)) {
      case (null) { Runtime.trap("Registration not found") };
      case (?r) { r };
    };
    
    if (registration.owner != caller) {
      Runtime.trap("Unauthorized: Can only upload consent video for your own registration");
    };
    
    videoConsents.add(consent.registrationId, consent);
    await logAction(caller, #consentVideoUpload);
  };

  public shared ({ caller }) func updateRegistrationStatus(registrationId : Text, newStatus : RegistrationStatus) : async () {
    // Only Registrars and Admins can update registration status
    if (not isRegistrarOrAdmin(caller)) {
      Runtime.trap("Unauthorized: Only registrars and admins can update registration status");
    };

    let reg = switch (landRegistrations.get(registrationId)) {
      case (null) { Runtime.trap("Registration not found") };
      case (?r) { r };
    };
    let updatedReg : LandRegistration = {
      id = reg.id;
      owner = reg.owner;
      registrationId = reg.registrationId;
      propertyId = reg.propertyId;
      address = reg.address;
      size = reg.size;
      value = reg.value;
      status = newStatus;
    };
    landRegistrations.add(registrationId, updatedReg);
  };

  public shared ({ caller }) func approveReview(registrationId : Text) : async () {
    // Only Registrars and Admins can approve reviews
    if (not isRegistrarOrAdmin(caller)) {
      Runtime.trap("Unauthorized: Only registrars and admins can approve reviews");
    };
    await updateRegistrationStatus(registrationId, #approved);
    await logAction(caller, #reviewApproval);
  };

  public shared ({ caller }) func rejectReview(registrationId : Text) : async () {
    // Only Registrars and Admins can reject reviews
    if (not isRegistrarOrAdmin(caller)) {
      Runtime.trap("Unauthorized: Only registrars and admins can reject reviews");
    };
    await updateRegistrationStatus(registrationId, #rejected);
    await logAction(caller, #reviewRejection);
  };

  // === Audit Logging ===
  func logAction(initiator : Principal, action : Action) : async () {
    let timestamp = Time.now();
    let logId = initiator.toText() # "-" # timestamp.toText();
    let log = {
      id = logId;
      initiator;
      action;
      timestamp;
    };
    let logs = switch (registrationAuditLogs.get(initiator.toText())) {
      case (null) { List.empty<AuditLog>() };
      case (?existingLogs) { existingLogs };
    };
    logs.add(log);
    registrationAuditLogs.add(initiator.toText(), logs);
  };

  // === Query Functions ===
  public query ({ caller }) func allDocuments() : async [Document] {
    // Registrars and Admins can view all documents
    if (not isRegistrarOrAdmin(caller)) {
      Runtime.trap("Unauthorized: Only registrars and admins can view all documents");
    };
    documents.values().toArray();
  };

  public query ({ caller }) func getMyDocuments() : async [Document] {
    // Users can view their own documents
    let allDocs = documents.values().toArray();
    allDocs.filter<Document>(func(doc) { doc.user == caller });
  };

  public query ({ caller }) func allRegistrations() : async [LandRegistration] {
    // Registrars and Admins can view all registrations
    if (not isRegistrarOrAdmin(caller)) {
      Runtime.trap("Unauthorized: Only registrars and admins can view all registrations");
    };
    landRegistrations.values().toArray();
  };

  public query ({ caller }) func getMyRegistrations() : async [LandRegistration] {
    // Users can view their own registrations
    let allRegs = landRegistrations.values().toArray();
    allRegs.filter<LandRegistration>(func(reg) { reg.owner == caller });
  };

  public query ({ caller }) func allVideoConsents() : async [VideoConsent] {
    // Registrars and Admins can view all video consents
    if (not isRegistrarOrAdmin(caller)) {
      Runtime.trap("Unauthorized: Only registrars and admins can view all video consents");
    };
    videoConsents.values().toArray();
  };

  public query ({ caller }) func getVideoConsent(registrationId : Text) : async ?VideoConsent {
    let consent = videoConsents.get(registrationId);
    
    switch (consent) {
      case (null) { return null };
      case (?c) {
        // Verify ownership or registrar/admin access
        let registration = switch (landRegistrations.get(registrationId)) {
          case (null) { Runtime.trap("Registration not found") };
          case (?r) { r };
        };
        
        if (registration.owner != caller and not isRegistrarOrAdmin(caller)) {
          Runtime.trap("Unauthorized: Can only view your own consent videos");
        };
        
        ?c;
      };
    }
  };

  public query ({ caller }) func getUserAuditLog(user : Principal) : async [AuditLog] {
    // Users can only view their own audit logs, admins can view all
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own audit log");
    };
    
    switch (registrationAuditLogs.get(user.toText())) {
      case (null) { [] };
      case (?logs) { logs.toArray() };
    }
  };

  // === Document Comparison and Filtering ===
  module Document {
    public func compare(doc1 : Document, doc2 : Document) : Order.Order {
      Text.compare(doc1.metadata.name, doc2.metadata.name);
    };

    public func compareByUploadDate(doc1 : Document, doc2 : Document) : Order.Order {
      if (doc1.metadata.uploadDate < doc2.metadata.uploadDate) { return #less };
      if (doc1.metadata.uploadDate > doc2.metadata.uploadDate) { return #greater };
      #equal;
    };
  };
};
