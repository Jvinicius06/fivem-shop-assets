import { z } from 'zod';
import {
  LICENSE_TYPE,
  ORDER_STATUS,
  PRODUCT_CATEGORY,
  PAYMENT_METHOD,
  SUPPORTED_LOCALES,
  SUPPORTED_CURRENCIES,
  FRAMEWORKS,
} from './constants.js';

// --- Helpers ---

const licenseTypeValues = Object.values(LICENSE_TYPE) as [string, ...string[]];
const categoryValues = Object.values(PRODUCT_CATEGORY) as [string, ...string[]];
const paymentMethodValues = Object.values(PAYMENT_METHOD) as [string, ...string[]];

// --- Auth ---

export const discordCallbackSchema = z.object({
  code: z.string().min(1),
  state: z.string().min(1),
});

// --- User ---

export const updateProfileSchema = z.object({
  displayName: z.string().min(1).max(100).optional(),
  githubUsername: z
    .string()
    .min(1)
    .max(39)
    .regex(/^[a-zA-Z0-9-]+$/)
    .optional(),
  preferredLocale: z.enum(SUPPORTED_LOCALES).optional(),
});

// --- Products ---

export const listScriptsQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(50).default(20),
  startAfter: z.string().optional(),
  category: z.enum(categoryValues).optional(),
  framework: z.enum(FRAMEWORKS).optional(),
  search: z.string().max(200).optional(),
  sort: z.enum(['createdAt', 'price', 'rating', 'downloads']).default('createdAt'),
  order: z.enum(['asc', 'desc']).default('desc'),
});

// --- Checkout ---

export const checkoutItemSchema = z.object({
  scriptId: z.string().min(1),
  licenseType: z.enum(licenseTypeValues),
});

export const checkoutSchema = z.object({
  items: z.array(checkoutItemSchema).min(1).max(10),
  paymentMethod: z.enum(paymentMethodValues),
  couponCode: z.string().optional(),
  currency: z.enum(SUPPORTED_CURRENCIES),
});

// --- License Validation ---

export const validateLicenseSchema = z.object({
  licenseKey: z.string().regex(/^LIC-[A-Z]{4}-[0-9a-f]{16}$/),
  cfxLicense: z.string().min(1),
  serverIp: z.string().min(1),
  resourceName: z.string().min(1).max(128),
  clientVersion: z.string().max(32).optional(),
  nonce: z.string().max(128).optional(),
});

// --- License Binding ---

export const bindLicenseSchema = z.object({
  cfxLicense: z.string().min(1),
  serverIp: z.string().min(1),
  hostname: z.string().min(1).max(256),
});

// --- Admin: Create Script ---

export const createScriptSchema = z.object({
  name: z.string().min(1).max(200),
  slug: z
    .string()
    .min(1)
    .max(100)
    .regex(/^[a-z0-9-]+$/),
  description: z.string().min(1),
  shortDescription: z.string().min(1).max(300),
  price: z.number().int().min(0),
  currency: z.enum(SUPPORTED_CURRENCIES),
  category: z.enum(categoryValues),
  tags: z.array(z.string()).default([]),
  frameworks: z.array(z.enum(FRAMEWORKS)).min(1),
  licenseType: z.enum(licenseTypeValues),
  maxServers: z.number().int().min(1).default(1),
  maxTransfers: z.number().int().min(0).default(2),
  gitRepoName: z.string().min(1),
  trialDurationDays: z.number().int().min(1).nullable().optional(),
  gracePeriodDays: z.number().int().min(0).default(3),
});

// --- Admin: Generate License ---

export const generateLicenseSchema = z.object({
  userId: z.string().min(1),
  scriptId: z.string().min(1),
  type: z.enum(licenseTypeValues),
  maxActivations: z.number().int().min(1).default(1),
  expiresAt: z.string().datetime().nullable().optional(),
});

// --- Admin: Create Coupon ---

export const createCouponSchema = z.object({
  code: z
    .string()
    .min(1)
    .max(50)
    .regex(/^[A-Z0-9-]+$/),
  type: z.enum(['percentage', 'fixed']),
  value: z.number().int().min(1),
  maxUses: z.number().int().min(1).nullable().optional(),
  applicableProducts: z.array(z.string()).default([]),
  minOrderValue: z.number().int().min(0).nullable().optional(),
  expiresAt: z.string().datetime().nullable().optional(),
});

// --- Pagination ---

export const paginationSchema = z.object({
  limit: z.coerce.number().int().min(1).max(50).default(20),
  startAfter: z.string().optional(),
});
