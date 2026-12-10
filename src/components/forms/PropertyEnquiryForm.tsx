import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { Property } from '@/types';
import { enquirySchema, type EnquiryValues } from '@/lib/schemas';
import { ConsentField, FormError, FormSuccess, Honeypot, SubmitButton, TextAreaField, TextField } from './Fields';
import { useEnquirySubmit } from './useEnquirySubmit';

export function PropertyEnquiryForm({ property, idPrefix = 'pe' }: { property: Property; idPrefix?: string }) {
  const defaultMessage = `I'm interested in ${property.title} (Ref: ${property.id}). Please send me more details${property.purpose === 'buy' ? ' and arrange a viewing' : ' about availability'}.`;
  const { reference, error, submit, reset } = useEnquirySubmit();
  const {
    register,
    handleSubmit,
    reset: resetForm,
    formState: { errors, isSubmitting },
  } = useForm<EnquiryValues>({
    resolver: zodResolver(enquirySchema),
    defaultValues: { name: '', email: '', phone: '', message: defaultMessage, propertyId: property.id, website: '' },
  });

  if (reference) {
    return (
      <FormSuccess
        reference={reference}
        onReset={() => {
          resetForm();
          reset();
        }}
      />
    );
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit((v) => {
        const parsed = enquirySchema.parse(v);
        return submit(
          {
            kind: 'property',
            name: parsed.name,
            email: parsed.email,
            phone: parsed.phone,
            message: parsed.message,
            propertyId: property.id,
            propertyTitle: property.title,
          },
          v.website,
        );
      })}
      className="relative space-y-4"
    >
      <div className="rounded-sm bg-sand-100 px-4 py-3 text-sm">
        <span className="text-ink-muted">Enquiring about</span>{' '}
        <strong className="font-semibold text-ocean-900">{property.title}</strong>
        <span className="block text-xs uppercase tracking-wide2 text-ink-muted">Ref: {property.id}</span>
      </div>
      <input type="hidden" {...register('propertyId')} />
      <TextField id={`${idPrefix}-name`} label="Full name" autoComplete="name" error={errors.name?.message} {...register('name')} />
      <TextField id={`${idPrefix}-email`} label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register('email')} />
      <TextField id={`${idPrefix}-phone`} label="Phone" type="tel" autoComplete="tel" placeholder="+254 7XX XXX XXX" error={errors.phone?.message} {...register('phone')} />
      <TextAreaField id={`${idPrefix}-message`} label="Message" rows={4} error={errors.message?.message} {...register('message')} />
      <ConsentField error={errors.consent?.message} {...register('consent')} />
      <Honeypot {...register('website')} />
      {error && <FormError message={error} />}
      <SubmitButton pending={isSubmitting} className="w-full">
        Send enquiry
      </SubmitButton>
    </form>
  );
}
