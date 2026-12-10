import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ImagePlus, X } from 'lucide-react';
import { listingSchema, type ListingValues } from '@/lib/schemas';
import { useTaxonomy } from '@/hooks/useTaxonomy';
import { ConsentField, FormError, FormSuccess, Honeypot, SelectField, SubmitButton, TextAreaField, TextField } from './Fields';
import { useEnquirySubmit } from './useEnquirySubmit';

const MAX_PHOTOS = 8;

export function ListingForm() {
  const { types, locations } = useTaxonomy();
  const { reference, error, submit, reset } = useEnquirySubmit();
  const [photos, setPhotos] = useState<{ file: File; url: string }[]>([]);
  const [photoNote, setPhotoNote] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    reset: resetForm,
    formState: { errors, isSubmitting },
  } = useForm<ListingValues>({
    resolver: zodResolver(listingSchema),
    defaultValues: { name: '', email: '', phone: '', location: '', propertyType: '', purpose: 'sell', size: '', askingPrice: '', message: '', website: '' },
  });

  // Release every preview URL when the form unmounts.
  const photosRef = useRef(photos);
  photosRef.current = photos;
  useEffect(() => () => photosRef.current.forEach((p) => URL.revokeObjectURL(p.url)), []);

  const addPhotos = (files: FileList | null) => {
    if (!files) return;
    const images = Array.from(files).filter((f) => f.type.startsWith('image/'));
    const room = MAX_PHOTOS - photos.length;
    setPhotoNote(images.length > room ? `Up to ${MAX_PHOTOS} photos — the extra ones were not added.` : null);
    setPhotos((prev) => [...prev, ...images.slice(0, room).map((file) => ({ file, url: URL.createObjectURL(file) }))]);
  };

  const removePhoto = (index: number) =>
    setPhotos((prev) => {
      URL.revokeObjectURL(prev[index].url);
      return prev.filter((_, j) => j !== index);
    });

  const clearPhotos = () =>
    setPhotos((prev) => {
      prev.forEach((p) => URL.revokeObjectURL(p.url));
      return [];
    });

  if (reference) {
    return (
      <FormSuccess
        reference={reference}
        title="Thank you — we’ll be in touch to arrange a visit."
        onReset={() => {
          resetForm();
          clearPhotos();
          reset();
        }}
      />
    );
  }

  return (
    <form
      noValidate
      className="relative grid gap-5 md:grid-cols-2"
      onSubmit={handleSubmit((v) => {
        const p = listingSchema.parse(v);
        return submit(
          {
            kind: 'listing',
            name: p.name,
            email: p.email,
            phone: p.phone,
            message: p.message || undefined,
            service: p.purpose === 'sell' ? 'Property Sales' : 'Lettings & Rentals',
            details: {
              'Sell or let': p.purpose === 'sell' ? 'Sell' : 'Let',
              Location: p.location,
              'Property type': types.find((t) => t.value === p.propertyType)?.label ?? p.propertyType,
              Size: p.size,
              'Asking price (KES)': p.askingPrice || 'Not stated',
              Photos: photos.length ? `${photos.length} selected (not uploaded in preview): ${photos.map((x) => x.file.name).join(', ')}` : 'None',
            },
          },
          v.website,
        );
      })}
    >
      <fieldset className="md:col-span-2">
        <legend className="field-label">I would like to</legend>
        <div className="mt-1 flex gap-3">
          {(['sell', 'let'] as const).map((v) => (
            <label key={v} className="flex min-h-[48px] cursor-pointer items-center gap-2 rounded border border-sand-300 bg-white px-5 has-[:checked]:border-ocean-900 has-[:checked]:bg-sand-100">
              <input type="radio" value={v} className="accent-ocean-900" {...register('purpose')} />
              <span className="font-semibold text-ocean-900">{v === 'sell' ? 'Sell' : 'Let'}</span>
            </label>
          ))}
        </div>
        {errors.purpose && <p className="field-error">{errors.purpose.message}</p>}
      </fieldset>
      <TextField label="Your name" autoComplete="name" error={errors.name?.message} {...register('name')} />
      <TextField label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register('email')} />
      <TextField label="Phone" type="tel" autoComplete="tel" placeholder="+254 7XX XXX XXX" error={errors.phone?.message} {...register('phone')} />
      <TextField label="Property location" list="listing-locations" placeholder="e.g. Bofa, near the beach" error={errors.location?.message} {...register('location')} />
      <datalist id="listing-locations">
        {locations.map((l) => (
          <option key={l.slug} value={l.name} />
        ))}
      </datalist>
      <SelectField label="Property type" error={errors.propertyType?.message} {...register('propertyType')}>
        <option value="">Choose…</option>
        {types.map((t) => (
          <option key={t.value} value={t.value}>
            {t.label}
          </option>
        ))}
      </SelectField>
      <TextField label="Size" placeholder="e.g. 1/8 acre, 2 acres, 4-bed villa" error={errors.size?.message} {...register('size')} />
      <TextField label="Asking price (KES)" optional inputMode="numeric" placeholder="e.g. 12,500,000" className="md:col-span-2" error={errors.askingPrice?.message} {...register('askingPrice')} />

      <div className="md:col-span-2">
        <p className="field-label">
          Photos <span className="font-normal text-ink-muted">(optional, up to {MAX_PHOTOS})</span>
        </p>
        <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded border border-dashed border-sand-300 bg-white px-6 py-8 text-center text-sm text-ink-muted transition-colors hover:border-ocean-700 focus-within:ring-2 focus-within:ring-bronze-500">
          <ImagePlus size={26} strokeWidth={1.25} className="text-ocean-700" aria-hidden="true" />
          <span>
            <span className="font-semibold text-ocean-900">Choose photos</span> to preview them here
          </span>
          <input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => (addPhotos(e.target.files), (e.target.value = ''))} />
        </label>
        <p className="mt-2 text-xs text-ink-muted">In this preview, photos are shown on your device only and are not uploaded. We’ll ask for them when we follow up.</p>
        {photoNote && <p className="mt-2 text-sm text-status-offer">{photoNote}</p>}
        {photos.length > 0 && (
          <ul className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-4">
            {photos.map((p, i) => (
              <li key={p.url} className="relative aspect-square overflow-hidden rounded bg-sand-200">
                <img src={p.url} alt={`Selected photo ${i + 1}: ${p.file.name}`} className="h-full w-full object-cover" />
                <button
                  type="button"
                  onClick={() => removePhoto(i)}
                  className="absolute right-1 top-1 inline-flex h-8 w-8 items-center justify-center rounded-full bg-ocean-900/80 text-ivory hover:bg-ocean-900"
                  aria-label={`Remove photo ${i + 1}`}
                >
                  <X size={16} strokeWidth={1.5} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <TextAreaField label="Tell us about the property" optional className="md:col-span-2" rows={4} error={errors.message?.message} {...register('message')} />
      <div className="md:col-span-2">
        <ConsentField error={errors.consent?.message} {...register('consent')} />
      </div>
      <Honeypot {...register('website')} />
      {error && (
        <div className="md:col-span-2">
          <FormError message={error} />
        </div>
      )}
      <div className="md:col-span-2">
        <SubmitButton pending={isSubmitting}>Submit property details</SubmitButton>
      </div>
    </form>
  );
}
