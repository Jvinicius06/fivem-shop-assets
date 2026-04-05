import type {
  LicenseStatus,
  LicenseType,
  LicenseEventType,
  OrderStatus,
  UserRole,
  ProductStatus,
  ProductCategory,
  PaymentMethod,
  TicketStatus,
  SupportedLocale,
  SupportedCurrency,
  Framework,
} from './constants.js';

// --- User ---

export interface UserSubscription {
  active: boolean;
  plan: 'monthly' | 'yearly' | null;
  stripeCustomerId: string | null;
  stripeSubscriptionId: string | null;
  currentPeriodEnd: Date | null;
}

export interface User {
  email: string;
  displayName: string;
  avatarUrl: string | null;
  discordId: string | null;
  discordUsername: string | null;
  githubUsername: string | null;
  role: UserRole;
  subscription: UserSubscription;
  preferredLocale: SupportedLocale;
  totalSpent: number;
  purchaseCount: number;
  banned: boolean;
  banReason: string | null;
  createdAt: Date;
  lastLoginAt: Date;
}

export interface DiscordLink {
  firebaseUid: string;
  linkedAt: Date;
}

// --- Product ---

export interface ProductChangelog {
  version: string;
  date: Date;
  notes: string;
}

export interface ProductMedia {
  thumbnail: string;
  screenshots: string[];
  videoUrl: string | null;
}

export interface Product {
  name: string;
  slug: string;
  description: string;
  shortDescription: string;
  price: number;
  currency: SupportedCurrency;
  category: ProductCategory;
  tags: string[];
  frameworks: Framework[];
  status: ProductStatus;
  media: ProductMedia;
  version: string;
  changelog: ProductChangelog[];
  dependencies: string[];
  gitRepoName: string;
  downloadCount: number;
  averageRating: number;
  reviewCount: number;
  licenseType: LicenseType;
  maxServers: number;
  maxTransfers: number;
  trialDurationDays: number | null;
  gracePeriodDays: number;
  tebexPackageId: number | null;
  discordRoleId: string | null;
  discordChannelId: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProductVersion {
  tag: string;
  githubReleaseId: string;
  changelog: string;
  minFivemBuild: number;
  isLatest: boolean;
  isDeprecated: boolean;
  artifactSha256: string;
  releasedAt: Date;
}

export interface ProductReview {
  userId: string;
  displayName: string;
  rating: number;
  comment: string;
  createdAt: Date;
  updatedAt: Date;
}

// --- Order ---

export interface OrderItem {
  scriptId: string;
  scriptName: string;
  price: number;
  licenseType: LicenseType;
}

export interface Order {
  userId: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  total: number;
  currency: SupportedCurrency;
  couponCode: string | null;
  paymentMethod: PaymentMethod;
  paymentIntentId: string;
  tebexTransactionId: string | null;
  status: OrderStatus;
  licenseKeys: string[];
  createdAt: Date;
  paidAt: Date | null;
}

// --- License ---

export interface License {
  key: string;
  keyPrefix: string;
  ownerUid: string;
  scriptId: string;
  orderId: string;
  status: LicenseStatus;
  type: LicenseType;
  maxActivations: number;
  currentActivationCount: number;
  maxTransfers: number;
  transferCount: number;
  createdAt: Date;
  activatedAt: Date | null;
  expiresAt: Date | null;
  graceUntil: Date | null;
  suspendedAt: Date | null;
  suspendedReason: string | null;
  revokedAt: Date | null;
  revokedReason: string | null;
  stripeSubscriptionId: string | null;
  tebexSubscriptionRef: string | null;
  canaryToken: string;
  artifactHash: string | null;
  lastValidatedAt: Date | null;
  validationCount: number;
  metadata: Record<string, unknown>;
}

export interface Activation {
  cfxLicense: string;
  serverIp: string;
  hostname: string;
  maxClients: string;
  isActive: boolean;
  activatedAt: Date;
  deactivatedAt: Date | null;
  lastSeenAt: Date;
  lastSeenIp: string;
  lastClientVersion: string;
  validationCount: number;
  fingerprint: Record<string, unknown>;
}

export interface LicenseEvent {
  licenseId: string;
  eventType: LicenseEventType;
  actorUid: string | null;
  actorType: 'user' | 'admin' | 'system' | 'bot';
  timestamp: Date;
  ipAddress: string | null;
  details: Record<string, unknown>;
}

// --- Ticket ---

export interface Ticket {
  userId: string;
  discordChannelId: string | null;
  subject: string;
  status: TicketStatus;
  priority: 'low' | 'medium' | 'high';
  relatedScriptId: string | null;
  relatedLicenseId: string | null;
  createdAt: Date;
  updatedAt: Date;
  resolvedAt: Date | null;
}

export interface TicketMessage {
  authorId: string;
  authorRole: 'customer' | 'admin';
  content: string;
  createdAt: Date;
}

// --- Coupon ---

export interface Coupon {
  code: string;
  type: 'percentage' | 'fixed';
  value: number;
  maxUses: number | null;
  usedCount: number;
  applicableProducts: string[];
  minOrderValue: number | null;
  expiresAt: Date | null;
  active: boolean;
  createdAt: Date;
  createdBy: string;
}

// --- Tebex ---

export interface TebexMapping {
  scriptId: string;
  licenseType: LicenseType;
  maxActivations: number;
  syncedAt: Date;
}

// --- Analytics ---

export interface DailyAnalytics {
  revenue: number;
  orderCount: number;
  newUsers: number;
  validationCount: number;
  topScripts: Array<{
    scriptId: string;
    sales: number;
    revenue: number;
  }>;
}

// --- API Response Types ---

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    hasMore: boolean;
    lastId: string | null;
  };
}

export interface ApiErrorResponse {
  error: {
    code: string;
    message: string;
    status: number;
  };
}

// --- Validation ---

export interface ValidationRequest {
  licenseKey: string;
  cfxLicense: string;
  serverIp: string;
  resourceName: string;
  clientVersion: string;
  nonce: string;
}

export interface ValidationSuccessResponse {
  valid: true;
  status: 'active' | 'grace';
  expiresAt: string | null;
  latestVersion: string;
  remoteConfig: Record<string, unknown>;
  signature: string;
  nonceEcho: string;
}

export interface ValidationFailureResponse {
  valid: false;
  status: 'invalid' | 'expired' | 'suspended' | 'revoked';
  message: string;
  errorCode: string;
}

export type ValidationResponse = ValidationSuccessResponse | ValidationFailureResponse;
