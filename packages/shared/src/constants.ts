// --- License ---

export const LICENSE_STATUS = {
  ACTIVE: 'active',
  EXPIRED: 'expired',
  SUSPENDED: 'suspended',
  REVOKED: 'revoked',
} as const;

export type LicenseStatus = (typeof LICENSE_STATUS)[keyof typeof LICENSE_STATUS];

export const LICENSE_TYPE = {
  PER_SERVER: 'per_server',
  PER_ACCOUNT: 'per_account',
  SUBSCRIPTION_MONTHLY: 'subscription_monthly',
  SUBSCRIPTION_YEARLY: 'subscription_yearly',
  LIFETIME: 'lifetime',
  TRIAL: 'trial',
} as const;

export type LicenseType = (typeof LICENSE_TYPE)[keyof typeof LICENSE_TYPE];

export const LICENSE_EVENT_TYPE = {
  CREATED: 'license_created',
  ACTIVATED: 'license_activated',
  DEACTIVATED: 'license_deactivated',
  VALIDATED: 'license_validated',
  VALIDATION_FAILED: 'license_validation_failed',
  EXPIRED: 'license_expired',
  RENEWED: 'license_renewed',
  SUSPENDED: 'license_suspended',
  UNSUSPENDED: 'license_unsuspended',
  REVOKED: 'license_revoked',
  TRANSFERRED: 'license_transferred',
  GRACE_ENTERED: 'license_grace_entered',
  GRACE_EXPIRED: 'license_grace_expired',
  DOWNLOAD_REQUESTED: 'download_requested',
  CANARY_DETECTED: 'canary_detected',
} as const;

export type LicenseEventType = (typeof LICENSE_EVENT_TYPE)[keyof typeof LICENSE_EVENT_TYPE];

// --- Order ---

export const ORDER_STATUS = {
  PENDING: 'pending',
  PAID: 'paid',
  REFUNDED: 'refunded',
  DISPUTED: 'disputed',
} as const;

export type OrderStatus = (typeof ORDER_STATUS)[keyof typeof ORDER_STATUS];

// --- User ---

export const USER_ROLE = {
  CUSTOMER: 'customer',
  ADMIN: 'admin',
  SUPERADMIN: 'superadmin',
} as const;

export type UserRole = (typeof USER_ROLE)[keyof typeof USER_ROLE];

// --- Product ---

export const PRODUCT_STATUS = {
  DRAFT: 'draft',
  PUBLISHED: 'published',
  ARCHIVED: 'archived',
} as const;

export type ProductStatus = (typeof PRODUCT_STATUS)[keyof typeof PRODUCT_STATUS];

export const PRODUCT_CATEGORY = {
  VEHICLES: 'vehicles',
  JOBS: 'jobs',
  UI: 'ui',
  ADMIN: 'admin',
  ECONOMY: 'economy',
  MISC: 'misc',
} as const;

export type ProductCategory = (typeof PRODUCT_CATEGORY)[keyof typeof PRODUCT_CATEGORY];

// --- Payment ---

export const PAYMENT_METHOD = {
  STRIPE: 'stripe',
  MERCADOPAGO: 'mercadopago',
  TEBEX: 'tebex',
} as const;

export type PaymentMethod = (typeof PAYMENT_METHOD)[keyof typeof PAYMENT_METHOD];

// --- Ticket ---

export const TICKET_STATUS = {
  OPEN: 'open',
  IN_PROGRESS: 'in_progress',
  RESOLVED: 'resolved',
  CLOSED: 'closed',
} as const;

export type TicketStatus = (typeof TICKET_STATUS)[keyof typeof TICKET_STATUS];

// --- i18n ---

export const SUPPORTED_LOCALES = ['pt-BR', 'en'] as const;
export type SupportedLocale = (typeof SUPPORTED_LOCALES)[number];

export const SUPPORTED_CURRENCIES = ['BRL', 'USD'] as const;
export type SupportedCurrency = (typeof SUPPORTED_CURRENCIES)[number];

// --- Frameworks ---

export const FRAMEWORKS = ['esx', 'qbcore', 'qbox', 'standalone'] as const;
export type Framework = (typeof FRAMEWORKS)[number];

// --- Defaults ---

export const MAX_ACTIVATIONS_DEFAULT = 1;
export const MAX_TRANSFERS_DEFAULT = 2;
export const GRACE_PERIOD_DAYS_DEFAULT = 3;
export const VALIDATION_CACHE_TTL_HOURS = 6;
