import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowDown, ArrowLeft, ArrowUp, ExternalLink, ImagePlus, Trash2 } from 'lucide-react';
import type { Property } from '@/types';
import { useTaxonomy } from '@/hooks/useTaxonomy';
import { createProperty, deleteProperty, getPropertyById, updateProperty } from '@/services/api';
import { statusLabel } from '@/lib/format';
import { sizedUrl } from '@/lib/images';
import { cn } from '@/lib/cn';
import { AdminPage, ConfirmButton, Panel, adminInput, adminLabel } from './ui';

const optionalNumber = z.preprocess((v) => (v === '' || v == null || Number.isNaN(v) ? undefined : Number(v)), z.number().int().min(0).max(99).optional());

const schema = z.object({
  title: z.string().trim().min(3, 'Title is required'),
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9-]*$/, 'Lowercase letters, numbers and dashes only')
    .optional(),
  purpose: z.enum(['buy', 'rent']),
  type: z.string().min(1, 'Choose a type'),
  location: z.string().min(1, 'Choose a location'),
  area: z.string().trim().min(2, 'Describe the area'),
  price: z.preprocess((v) => Number(String(v).replace(/[,\s]/g, '')), z.number({ invalid_type_error: 'Enter a price' }).positive('Enter a price')),
  priceLabel: z.string().trim().optional(),
  landSize: z.string().trim().optional(),
  bedrooms: optionalNumber,
  bathrooms: optionalNumber,
  builtUpArea: z.string().trim().optional(),
  status: z.enum(['available', 'under-offer', 'sold', 'let']),
  featured: z.boolean(),
  isDemo: z.boolean(),
  dateAdded: z.string().min(1),
  summary: z.string().trim().min(10, 'Add a one-line summary').max(220, 'Keep it under 220 characters'),
  description: z.string().trim().min(20, 'Add a description'),
  features: z.string(),
  amenities: z.string(),
  investmentHighlights: z.string(),
  lat: z.coerce.number().min(-5).max(-1, 'Latitude should be on the Kenyan coast (about -1 to -5)'),
  lng: z.coerce.number().min(38).max(42, 'Longitude should be on the Kenyan coast (about 38 to 42)'),
});
type FormValues = z.input<typeof schema>;

const lines = (s: string) =>
  s
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

const toForm = (p?: Property): FormValues => ({
  title: p?.title ?? '',
  slug: p?.slug ?? '',
  purpose: p?.purpose ?? 'buy',
  type: p?.type ?? '',
  location: p?.location ?? '',
  area: p?.area ?? '',
  price: p?.price ?? '',
  priceLabel: p?.priceLabel ?? '',
  landSize: p?.landSize ?? '',
  bedrooms: p?.bedrooms ?? '',
  bathrooms: p?.bathrooms ?? '',
  builtUpArea: p?.builtUpArea ?? '',
  status: p?.status ?? 'available',
  featured: p?.featured ?? false,
  isDemo: p?.isDemo ?? true,
  dateAdded: p?.dateAdded ?? new Date().toISOString().slice(0, 10),
  summary: p?.summary ?? '',
  description: p?.description ?? '',
  features: p?.features.join('\n') ?? '',
  amenities: p?.amenities.map((a) => `${a.name} | ${a.distance}`).join('\n') ?? '',
  investmentHighlights: p?.investmentHighlights.join('\n') ?? '',
  lat: p?.coords.lat ?? -3.59,
  lng: p?.coords.lng ?? 39.87,
});

/** Field errors for the editor, shared with the hoisted Field component. */
const ErrorsCtx = createContext<Partial<Record<keyof FormValues, string>>>({});

function Field({ name, label, className, children }: { name: keyof FormValues; label: string; className?: string; children: ReactNode }) {
  const error = useContext(ErrorsCtx)[name];
  return (
    <div className={className}>
      <label htmlFor={`pe-${name}`} className={adminLabel}>
        {label}
      </label>
      {children}
      {error && <p className="field-error">{error}</p>}
    </div>
  );
}

function ImageManager({ images, onChange }: { images: string[]; onChange: (v: string[]) => void }) {
  const [url, setUrl] = useState('');
  const [error, setError] = useState<string | null>(null);
  const add = () => {
    try {
      const u = new URL(url.trim());
      if (!/^https?:$/.test(u.protocol)) throw new Error();
      onChange([...images, u.toString()]);
      setUrl('');
      setError(null);
    } catch {
      setError('Enter a full image URL starting with https://');
    }
  };
  const move = (i: number, d: -1 | 1) => {
    const next = [...images];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    onChange(next);
  };
  return (
    <div>
      <ol className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {images.map((src, i) => (
          <li key={src + i} className="overflow-hidden rounded border border-sand-200 bg-sand-100">
            <div className="relative aspect-[4/3] bg-sand-200">
              <img src={sizedUrl(src, 480, 360)} alt={`Image ${i + 1} preview`} className="h-full w-full object-cover" loading="lazy" />
              {i === 0 && <span className="absolute left-2 top-2 rounded-sm bg-ocean-900 px-2 py-0.5 text-[0.65rem] font-semibold uppercase tracking-wide2 text-ivory">Cover</span>}
            </div>
            <div className="flex items-center justify-between gap-1 p-2">
              <span className="text-xs text-ink-muted">#{i + 1}</span>
              <div className="flex gap-1">
                <button type="button" disabled={i === 0} onClick={() => move(i, -1)} className="inline-flex h-8 w-8 items-center justify-center rounded hover:bg-white disabled:opacity-30" aria-label={`Move image ${i + 1} earlier`}>
                  <ArrowUp size={15} strokeWidth={1.5} />
                </button>
                <button type="button" disabled={i === images.length - 1} onClick={() => move(i, 1)} className="inline-flex h-8 w-8 items-center justify-center rounded hover:bg-white disabled:opacity-30" aria-label={`Move image ${i + 1} later`}>
                  <ArrowDown size={15} strokeWidth={1.5} />
                </button>
                <button type="button" onClick={() => onChange(images.filter((_, j) => j !== i))} className="inline-flex h-8 w-8 items-center justify-center rounded text-danger hover:bg-white" aria-label={`Remove image ${i + 1}`}>
                  <Trash2 size={15} strokeWidth={1.5} />
                </button>
              </div>
            </div>
          </li>
        ))}
      </ol>
      {images.length === 0 && <p className="text-sm text-ink-muted">No images yet. The site shows a branded placeholder until one is added.</p>}
      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <label htmlFor="img-url" className="sr-only">
          Image URL
        </label>
        <input
          id="img-url"
          type="url"
          placeholder="https://images.unsplash.com/photo-…"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), add())}
          className={adminInput}
        />
        <button type="button" onClick={add} className="btn btn-outline btn-sm shrink-0">
          <ImagePlus size={16} strokeWidth={1.5} aria-hidden="true" /> Add image
        </button>
      </div>
      {error && <p className="field-error">{error}</p>}
      <p className="mt-2 text-xs text-ink-muted">The first image is the cover. Aim for 5–8 images.</p>
    </div>
  );
}

export default function AdminPropertyEditor() {
  const { id } = useParams();
  const isNew = !id;
  const navigate = useNavigate();
  const { types, locations } = useTaxonomy();
  const [existing, setExisting] = useState<Property | null | undefined>(isNew ? null : undefined);
  const [images, setImages] = useState<string[]>([]);
  const [saved, setSaved] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: toForm() });

  useEffect(() => {
    if (isNew) return;
    getPropertyById(id!).then((p) => {
      setExisting(p);
      if (p) {
        reset(toForm(p));
        setImages(p.images);
      }
    });
  }, [id, isNew, reset]);

  if (existing === undefined) return <p className="text-ink-muted">Loading…</p>;
  if (!isNew && existing === null)
    return (
      <AdminPage title="Property not found">
        <Link to="/admin/properties" className="link-underline">
          Back to properties
        </Link>
      </AdminPage>
    );

  const onSubmit = handleSubmit(async (raw) => {
    const v = schema.parse(raw);
    const payload = {
      title: v.title,
      purpose: v.purpose,
      type: v.type,
      location: v.location,
      area: v.area,
      price: v.price,
      priceLabel: v.priceLabel || undefined,
      landSize: v.landSize || undefined,
      bedrooms: v.bedrooms,
      bathrooms: v.bathrooms,
      builtUpArea: v.builtUpArea || undefined,
      status: v.status,
      featured: v.featured,
      isDemo: v.isDemo,
      dateAdded: v.dateAdded,
      summary: v.summary,
      description: v.description,
      features: lines(v.features),
      amenities: lines(v.amenities).map((l) => {
        const [name, distance = ''] = l.split('|').map((x) => x.trim());
        return { name, distance };
      }),
      investmentHighlights: lines(v.investmentHighlights),
      images,
      coords: { lat: v.lat, lng: v.lng },
    };
    if (isNew) {
      const created = await createProperty({ ...payload, slug: v.slug || undefined });
      navigate(`/admin/properties/${created.id}`, { replace: true });
    } else {
      const updated = await updateProperty(existing!.id, { ...payload, slug: v.slug || existing!.slug });
      setExisting(updated);
      reset(toForm(updated));
      setSaved(`Saved ${new Date().toLocaleTimeString('en-KE', { hour: '2-digit', minute: '2-digit' })}`);
    }
  });

  const err = (k: keyof FormValues) => errors[k]?.message as string | undefined;
  const inputProps = (name: keyof FormValues) => ({ id: `pe-${name}`, 'aria-invalid': err(name) ? true : undefined, className: adminInput });

  return (
    <AdminPage
      title={isNew ? 'New property' : existing!.title}
      intro={isNew ? 'A reference ID is generated from the location when you save.' : `Ref ${existing!.id}`}
      actions={
        <>
          <Link to="/admin/properties" className="btn btn-sm btn-outline">
            <ArrowLeft size={16} strokeWidth={1.5} aria-hidden="true" /> All properties
          </Link>
          {!isNew && (
            <Link to={`/properties/${existing!.slug}`} target="_blank" className="btn btn-sm btn-outline">
              <ExternalLink size={16} strokeWidth={1.5} aria-hidden="true" /> View on site
            </Link>
          )}
        </>
      }
    >
      <ErrorsCtx.Provider value={Object.fromEntries(Object.entries(errors).map(([k, v]) => [k, v?.message as string]))}>
      <form onSubmit={onSubmit} noValidate className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <div className="min-w-0 space-y-6">
          <Panel title="Basics">
            <div className="grid gap-4 md:grid-cols-2">
              <Field name="title" label="Title" className="md:col-span-2">
                <input {...inputProps('title')} {...register('title')} />
              </Field>
              <Field name="slug" label="URL slug (optional)">
                <input {...inputProps('slug')} placeholder="generated from the title" {...register('slug')} />
              </Field>
              <Field name="purpose" label="Purpose">
                <select {...inputProps('purpose')} {...register('purpose')}>
                  <option value="buy">For sale</option>
                  <option value="rent">To rent</option>
                </select>
              </Field>
              <Field name="type" label="Type">
                <select {...inputProps('type')} {...register('type')}>
                  <option value="">Choose…</option>
                  {types.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </Field>
              <Field name="location" label="Location">
                <select {...inputProps('location')} {...register('location')}>
                  <option value="">Choose…</option>
                  {locations.map((l) => (
                    <option key={l.slug} value={l.name}>
                      {l.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field name="area" label="Area description" className="md:col-span-2">
                <input {...inputProps('area')} placeholder="e.g. Off Bofa Road, near the beach" {...register('area')} />
              </Field>
            </div>
          </Panel>

          <Panel title="Price & size">
            <div className="grid gap-4 md:grid-cols-3">
              <Field name="price" label="Price (KES; monthly for rentals)">
                <input {...inputProps('price')} inputMode="numeric" {...register('price')} />
              </Field>
              <Field name="priceLabel" label="Price label">
                <input {...inputProps('priceLabel')} placeholder="per 1/8 acre / per month" {...register('priceLabel')} />
              </Field>
              <Field name="landSize" label="Land size">
                <input {...inputProps('landSize')} placeholder="50 × 100 ft (1/8 acre)" {...register('landSize')} />
              </Field>
              <Field name="bedrooms" label="Bedrooms">
                <input {...inputProps('bedrooms')} type="number" min={0} {...register('bedrooms')} />
              </Field>
              <Field name="bathrooms" label="Bathrooms">
                <input {...inputProps('bathrooms')} type="number" min={0} {...register('bathrooms')} />
              </Field>
              <Field name="builtUpArea" label="Built-up area">
                <input {...inputProps('builtUpArea')} placeholder="Approx. 300 m²" {...register('builtUpArea')} />
              </Field>
            </div>
          </Panel>

          <Panel title="Description">
            <div className="grid gap-4">
              <Field name="summary" label="Card summary (1–2 lines)">
                <textarea {...inputProps('summary')} rows={2} {...register('summary')} />
              </Field>
              <Field name="description" label="Full description (blank line between paragraphs)">
                <textarea {...inputProps('description')} rows={9} {...register('description')} />
              </Field>
              <div className="grid gap-4 md:grid-cols-3">
                <Field name="features" label="Features (one per line)">
                  <textarea {...inputProps('features')} rows={7} {...register('features')} />
                </Field>
                <Field name="amenities" label="Nearby (Name | distance)">
                  <textarea {...inputProps('amenities')} rows={7} placeholder={'Bofa beach | 300 m'} {...register('amenities')} />
                </Field>
                <Field name="investmentHighlights" label="Highlights (one per line)">
                  <textarea {...inputProps('investmentHighlights')} rows={7} {...register('investmentHighlights')} />
                </Field>
              </div>
            </div>
          </Panel>

          <Panel title="Images">
            <ImageManager images={images} onChange={setImages} />
          </Panel>
        </div>

        <div className="space-y-6 xl:sticky xl:top-6 xl:self-start">
          <Panel title="Publishing">
            <div className="grid gap-4">
              <Field name="status" label="Status">
                <select {...inputProps('status')} {...register('status')}>
                  {Object.entries(statusLabel).map(([v, l]) => (
                    <option key={v} value={v}>
                      {l}
                    </option>
                  ))}
                </select>
              </Field>
              <Field name="dateAdded" label="Date added">
                <input {...inputProps('dateAdded')} type="date" {...register('dateAdded')} />
              </Field>
              <label className="flex items-center gap-3 text-sm">
                <input type="checkbox" className="h-4 w-4 accent-ocean-900" {...register('featured')} /> Featured on homepage
              </label>
              <label className="flex items-center gap-3 text-sm">
                <input type="checkbox" className="h-4 w-4 accent-ocean-900" {...register('isDemo')} /> Show “Demo listing” tag
              </label>
            </div>
          </Panel>

          <Panel title="Map position">
            <p className="mb-3 text-xs text-ink-muted">Shown publicly as an approximate location. Offset it from the real site.</p>
            <div className="grid grid-cols-2 gap-3">
              <Field name="lat" label="Latitude">
                <input {...inputProps('lat')} inputMode="decimal" {...register('lat')} />
              </Field>
              <Field name="lng" label="Longitude">
                <input {...inputProps('lng')} inputMode="decimal" {...register('lng')} />
              </Field>
            </div>
          </Panel>

          <div className="rounded border border-sand-200 bg-white p-5">
            {Object.keys(errors).length > 0 && (
              <p role="alert" className="mb-3 text-sm text-danger">
                Please fix the highlighted fields.
              </p>
            )}
            <button type="submit" disabled={isSubmitting} className={cn('btn btn-primary w-full')}>
              {isSubmitting ? 'Saving…' : isNew ? 'Create property' : 'Save changes'}
            </button>
            <p role="status" className="mt-2 min-h-[1.25rem] text-center text-xs text-ink-muted">
              {saved && !isDirty ? saved : isDirty ? 'Unsaved changes' : ''}
            </p>
            {!isNew && (
              <div className="mt-3 border-t border-sand-200 pt-3 text-center">
                <ConfirmButton
                  label="Delete property"
                  onConfirm={async () => {
                    await deleteProperty(existing!.id);
                    navigate('/admin/properties');
                  }}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-danger hover:underline"
                >
                  <Trash2 size={15} strokeWidth={1.5} aria-hidden="true" /> Delete property
                </ConfirmButton>
              </div>
            )}
          </div>
        </div>
      </form>
      </ErrorsCtx.Provider>
    </AdminPage>
  );
}
