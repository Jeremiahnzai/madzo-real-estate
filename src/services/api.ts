/**
 * MADZO data service: the only module components use to read or write data.
 *
 * It forwards each call to one of two backends, chosen at build time
 * (see src/services/config.ts):
 *   - supabase.ts  the real database, when VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY are set
 *   - local.ts     seed data plus this browser's localStorage, for previews and offline development
 *
 * Both export the same functions; TypeScript checks that they match. Only the
 * backend in use is downloaded.
 */
import { backendMode } from './config';

export { backendMode } from './config';
export { DATA_CHANGED_EVENT, applyFilters, type LoginResult, type PropertyInput } from './shared';

type Backend = typeof import('./local');

const load = (): Promise<Backend> => (backendMode === 'supabase' ? import('./supabase') : import('./local'));

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyFn = (...args: any[]) => Promise<unknown>;

function call<K extends keyof Backend>(name: K): Backend[K] {
  return (async (...args: unknown[]) => ((await load())[name] as AnyFn)(...args)) as Backend[K];
}

// Properties
export const getProperties = call('getProperties');
export const getFeaturedProperties = call('getFeaturedProperties');
export const getProperty = call('getProperty');
export const getPropertyById = call('getPropertyById');
export const getSimilarProperties = call('getSimilarProperties');
/** Lightweight list for dropdowns (e.g. "property of interest"). */
export const getPropertyOptions = call('getPropertyOptions');
export const createProperty = call('createProperty');
export const updateProperty = call('updateProperty');
export const deleteProperty = call('deleteProperty');

// Locations & categories
export const getLocations = call('getLocations');
export const saveLocations = call('saveLocations');
export const getPropertyTypes = call('getPropertyTypes');
export const savePropertyTypes = call('savePropertyTypes');

// Site copy
export const getServices = call('getServices');

// Enquiries
export const createEnquiry = call('createEnquiry');
export const getEnquiries = call('getEnquiries');
export const updateEnquiryStatus = call('updateEnquiryStatus');
export const deleteEnquiry = call('deleteEnquiry');

// Testimonials
export const getTestimonials = call('getTestimonials');
export const saveTestimonial = call('saveTestimonial');
export const deleteTestimonial = call('deleteTestimonial');

// Admin
export const getDashboardStats = call('getDashboardStats');
/** Demo mode only: clears this browser's changes and restores the seed data. */
export const resetDemoData = call('resetDemoData');
export const adminLogin = call('adminLogin');
export const adminLogout = call('adminLogout');
export const getAdminSession = call('getAdminSession');
