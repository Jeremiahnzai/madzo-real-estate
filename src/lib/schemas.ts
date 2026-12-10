import { z } from 'zod';

/** Accepts Kenyan numbers (07…, 01…, +254…, 254…) or international E.164 (+44…). Spaces, dashes and brackets are ignored. */
export const phoneSchema = z
  .string()
  .trim()
  .min(1, 'Please enter a phone number')
  .transform((v) => v.replace(/[\s\-().]/g, ''))
  .refine((v) => /^(?:\+?254|0)[17]\d{8}$/.test(v) || /^\+[1-9]\d{7,14}$/.test(v), {
    message: 'Use a Kenyan number (e.g. 0712 345 678 or +254 712 345 678) or international format (+44…)',
  });

const name = z.string().trim().min(2, 'Please enter your full name').max(100, 'That name looks too long');
const email = z.string().trim().min(1, 'Please enter your email address').email('Please enter a valid email address');
const consent = z.literal(true, {
  errorMap: () => ({ message: 'Please confirm we may contact you about this enquiry' }),
});
/** Honeypot: hidden from people; bots tend to fill it. */
const honeypot = z.string().max(0).optional().or(z.literal(''));
const optionalText = (max = 2000) => z.string().trim().max(max, `Please keep this under ${max} characters`).optional().or(z.literal(''));

export const enquirySchema = z.object({
  name,
  email,
  phone: phoneSchema,
  message: z.string().trim().min(10, 'Please add a short message (at least 10 characters)').max(2000),
  propertyId: z.string().optional(),
  consent,
  website: honeypot,
});
export type EnquiryValues = z.input<typeof enquirySchema>;

export const contactSchema = z.object({
  name,
  email,
  phone: phoneSchema,
  service: z.string().min(1, 'Please choose a service'),
  propertyId: z.string().optional().or(z.literal('')),
  message: z.string().trim().min(10, 'Please add a short message (at least 10 characters)').max(2000),
  consent,
  website: honeypot,
});
export type ContactValues = z.input<typeof contactSchema>;

export const managementSchema = z.object({
  name,
  email,
  phone: phoneSchema,
  propertyLocation: z.string().trim().min(2, 'Where is the property?'),
  propertyType: z.string().min(1, 'Please choose a property type'),
  units: z.coerce
    .number({ invalid_type_error: 'Please enter a number' })
    .int('Please enter a whole number')
    .min(1, 'At least 1 unit')
    .max(500, 'For more than 500 units, please call us'),
  currentStatus: z.string().min(1, 'Please choose the current status'),
  message: optionalText(),
  consent,
  website: honeypot,
});
export type ManagementValues = z.input<typeof managementSchema>;

export const listingSchema = z.object({
  name,
  email,
  phone: phoneSchema,
  location: z.string().trim().min(2, 'Where is the property?'),
  propertyType: z.string().min(1, 'Please choose a property type'),
  purpose: z.enum(['sell', 'let'], { errorMap: () => ({ message: 'Sell or let?' }) }),
  size: z.string().trim().min(1, 'e.g. 1/8 acre, 2 acres, or 4 bedrooms'),
  askingPrice: z
    .string()
    .trim()
    .optional()
    .or(z.literal(''))
    .refine((v) => !v || /^[\d,\s]+$/.test(v), 'Digits only, e.g. 12,500,000'),
  message: optionalText(),
  consent,
  website: honeypot,
});
export type ListingValues = z.input<typeof listingSchema>;
