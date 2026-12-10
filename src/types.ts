export type Purpose = 'buy' | 'rent';

/** Built-in property types. Admins can add further categories, so the stored value is a string. */
export type CorePropertyType = 'beachfront-land' | 'land' | 'villa' | 'house' | 'apartment' | 'commercial';

/** Built-in locations. Admins can add further locations, so the stored value is a string. */
export type CoreLocation = 'Bofa' | 'Kilifi' | 'Watamu' | 'Malindi' | 'Vipingo' | 'Mtwapa';

export type PropertyStatus = 'available' | 'under-offer' | 'sold' | 'let';

export type Property = {
  /** Reference shown to users, e.g. "MZ-BOF-001". */
  id: string;
  slug: string;
  title: string;
  purpose: Purpose;
  type: CorePropertyType | (string & {});
  location: CoreLocation | (string & {});
  /** e.g. "Off Bofa Road, near the beach" */
  area: string;
  /** KES. For rentals, the monthly rent. */
  price: number;
  /** e.g. "per month", "per 1/8 acre" */
  priceLabel?: string;
  landSize?: string;
  bedrooms?: number;
  bathrooms?: number;
  builtUpArea?: string;
  status: PropertyStatus;
  featured: boolean;
  /** ISO date */
  dateAdded: string;
  summary: string;
  description: string;
  features: string[];
  amenities: { name: string; distance: string }[];
  investmentHighlights: string[];
  images: string[];
  coords: { lat: number; lng: number };
  isDemo: boolean;
};

export type SortKey = 'newest' | 'price-asc' | 'price-desc';

export type PropertyFilters = {
  q?: string;
  location?: string;
  type?: string;
  purpose?: Purpose;
  status?: PropertyStatus;
  minPrice?: number;
  maxPrice?: number;
  sort?: SortKey;
};

export type LocationInfo = {
  /** Display name, e.g. "Watamu". Also the value stored on properties. */
  name: string;
  /** URL value, e.g. "watamu". */
  slug: string;
  image: string;
  /** Two sentences on the area's character. */
  description: string;
  /** The kind of property the area suits. */
  suits: string;
};

export type PropertyTypeInfo = {
  value: string;
  label: string;
};

export type EnquiryKind = 'property' | 'contact' | 'management' | 'listing';
export type EnquiryStatus = 'new' | 'contacted' | 'closed';

export type Enquiry = {
  /** Reference shown to the visitor, e.g. "ENQ-7K2F9Q". */
  id: string;
  kind: EnquiryKind;
  status: EnquiryStatus;
  createdAt: string;
  name: string;
  email: string;
  phone: string;
  message?: string;
  service?: string;
  propertyId?: string;
  propertyTitle?: string;
  /** Extra form fields (management / listing forms). Label → value. */
  details?: Record<string, string>;
};

export type NewEnquiry = Omit<Enquiry, 'id' | 'status' | 'createdAt'>;

export type Testimonial = {
  id: string;
  /** First name and initial only. */
  name: string;
  context: string;
  quote: string;
  /** false = sample/demo testimonial, which the public site labels as such. */
  verified: boolean;
};

export type ServiceInfo = {
  slug: string;
  title: string;
  short: string;
  description: string;
  icon: string;
  image: string;
  note?: string;
};
