import type {
  Appliance,
  ApplianceInput,
  ApplianceStatus,
  CodeRequestInput,
  CompleteTaskInput,
  DocumentItem,
  DocumentUploadInput,
  FeedbackInput,
  HouseholdInvitation,
  HouseholdRole,
  InviteMemberInput,
  IssueInput,
  MaintenanceInput,
  ManualLinkInput,
  ProfileInput,
  PublishErrorCodeInput,
  Purchase,
  PurchaseInput,
  ReminderInput,
  ReminderItem,
  Repair,
  RepairInput,
  ReturnWindowInput,
  SkipTaskInput,
  User,
  WarrantyInput,
  Workspace,
} from '../api/schemas';
import type { AuthActionResult } from '../state';

export interface PasswordCredential {
  salt: string;
  hash: string;
}

/** Supplied by each platform, because web and mobile have different crypto APIs. */
export interface PasswordHasher {
  create: (password: string) => Promise<PasswordCredential>;
  verify: (password: string, credential: PasswordCredential) => Promise<boolean>;
}

export interface FileUpload {
  name: string;
  content: ArrayBuffer;
}

export interface StoredFile {
  content: ArrayBuffer;
  mimeType: string;
}

/** Private files. Each household's files are kept apart and can be removed together. */
export interface FileStore {
  put: (ownerId: string, fileId: string, file: StoredFile) => Promise<void>;
  get: (ownerId: string, fileId: string) => Promise<StoredFile | null>;
  remove: (ownerId: string, fileId: string) => Promise<void>;
  clear: (ownerId: string) => Promise<void>;
}

export type SharableKind = 'appliances' | 'purchases' | 'documents';

export interface InvitationPreview {
  householdName: string;
  invitedBy: string;
  role: HouseholdRole;
}

export interface AccountExport {
  exportedAt: string;
  profile: User;
  /** The household that is open now. */
  records: Workspace;
  otherHouseholds: Workspace[];
}

export interface AuthService {
  /** Reopens the saved session, or finishes start-up signed out. */
  restoreSession: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<AuthActionResult>;
  /** Opens the sample household as its owner, administrator or member (mock/test only). */
  signInDemo?: (role?: HouseholdRole) => Promise<AuthActionResult>;
  signUp: (name: string, email: string, password: string) => Promise<AuthActionResult>;
  requestPasswordReset: (email: string) => Promise<AuthActionResult>;
  resetPassword: (email: string, code: string, newPassword: string) => Promise<AuthActionResult>;
  updateProfile: (patch: Partial<ProfileInput>) => Promise<User>;
  verifyEmail: (code: string, email?: string) => Promise<void>;
  resendVerification: (email?: string) => Promise<string>;
  completeOnboarding: (profile: Partial<ProfileInput>, householdName: string) => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  /** Everything stored for the signed-in account, without credentials. */
  exportData: () => Promise<AccountExport>;
  /** Removes the account and all its records for good, then signs out. */
  deleteAccount: (password?: string) => Promise<void>;
  signOut: () => Promise<void>;
}

/**
 * The only way screens change data. Each call updates the shared stores that screens read from,
 * so a real API client can replace the mock without changing any screen.
 * Every method except the auth form actions rejects with a ServiceError on failure.
 */
export interface HomeKeepServices {
  auth: AuthService;
  appliances: {
    create: (input: ApplianceInput) => Promise<Appliance>;
    update: (id: string, patch: Partial<ApplianceInput>) => Promise<void>;
    setStatus: (id: string, status: ApplianceStatus) => Promise<void>;
    saveWarranty: (id: string, input: WarrantyInput) => Promise<void>;
    removeWarranty: (id: string) => Promise<void>;
    /** Also updates the purchase it came from, and anything else bought in it. */
    saveReturnWindow: (id: string, input: ReturnWindowInput) => Promise<void>;
    removeReturnWindow: (id: string) => Promise<void>;
    /** Replaces the photo, or removes it when there is no file. */
    setImage: (id: string, file: FileUpload | null) => Promise<void>;
    openImage: (id: string) => Promise<StoredFile>;
  };
  purchases: {
    create: (input: PurchaseInput) => Promise<Purchase>;
    update: (id: string, input: PurchaseInput) => Promise<void>;
    archive: (id: string) => Promise<void>;
    restore: (id: string) => Promise<void>;
  };
  reminders: {
    create: (input: ReminderInput) => Promise<ReminderItem>;
    remove: (id: string) => Promise<void>;
    /** Delivers a clearly marked test and leaves the real reminders as they are. */
    sendTest: () => Promise<void>;
    /** Delivers reminders that are due. Safe to call at any time. */
    refresh: () => Promise<void>;
  };
  notifications: {
    markRead: (id: string) => Promise<void>;
    markAllRead: () => Promise<void>;
    remove: (id: string) => Promise<void>;
  };
  issues: {
    create: (input: IssueInput) => Promise<void>;
    update: (id: string, input: IssueInput) => Promise<void>;
    toggleResolved: (id: string) => Promise<void>;
    remove: (id: string) => Promise<void>;
  };
  repairs: {
    /** A repair saved as repaired also marks its linked issue as solved. */
    create: (input: RepairInput) => Promise<Repair>;
    update: (id: string, input: RepairInput) => Promise<void>;
    /** Attached files stay with the appliance. */
    remove: (id: string) => Promise<void>;
  };
  maintenance: {
    create: (input: MaintenanceInput) => Promise<void>;
    update: (id: string, input: MaintenanceInput) => Promise<void>;
    /** Finishing a repeating task schedules its next round. */
    complete: (id: string, input: CompleteTaskInput) => Promise<void>;
    skip: (id: string, input: SkipTaskInput) => Promise<void>;
    reschedule: (id: string, dueDate: string) => Promise<void>;
    /** Undoes completing or skipping, and removes the round that it scheduled. */
    reopen: (id: string) => Promise<void>;
    remove: (id: string) => Promise<void>;
  };
  documents: {
    upload: (input: DocumentUploadInput, file: FileUpload) => Promise<DocumentItem>;
    addManualLink: (input: ManualLinkInput) => Promise<void>;
    open: (id: string) => Promise<StoredFile>;
    remove: (id: string) => Promise<void>;
  };
  household: {
    /** Creates a household owned by this person and opens it. */
    create: (name: string) => Promise<void>;
    switchTo: (householdId: string) => Promise<void>;
    /** Accepts an invitation and opens that household. */
    join: (code: string) => Promise<void>;
    /** What a person sees before deciding to join. */
    getInvitation: (code: string) => Promise<InvitationPreview>;
    /** Shared records stay behind; private ones move to a household of their own. */
    leave: () => Promise<void>;
    /** The records of any household this person belongs to, without opening it. */
    readRecords: (householdId: string) => Promise<Workspace>;

    // Only for the owner.
    rename: (name: string) => Promise<void>;
    invite: (input: InviteMemberInput) => Promise<HouseholdInvitation>;
    cancelInvitation: (code: string) => Promise<void>;
    /** Giving someone the owner role makes the present owner an administrator. */
    setRole: (userId: string, role: HouseholdRole) => Promise<void>;
    setCanEditShared: (userId: string, canEditShared: boolean) => Promise<void>;
    remove: (userId: string) => Promise<void>;
    delete: () => Promise<void>;
  };
  sharing: {
    /** Shows a record only to the person who added it, or to the whole household again. */
    setPrivate: (kind: SharableKind, id: string, isPrivate: boolean) => Promise<void>;
  };
  decoder: {
    submitFeedback: (input: FeedbackInput) => Promise<void>;
    /** Tells editors which missing codes people look for. Works without an account. */
    requestCode: (input: CodeRequestInput) => Promise<void>;
    publish: (input: PublishErrorCodeInput) => Promise<void>;
    addCategory: (name: string) => Promise<void>;
    addBrand: (name: string) => Promise<void>;
    addModel: (modelNumber: string) => Promise<void>;
  };
}
