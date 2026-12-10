import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { contactSchema, type ContactValues } from '@/lib/schemas';
import { getPropertyOptions, getServices } from '@/services/api';
import { useAsync } from '@/hooks/useAsync';
import { ConsentField, FormError, FormSuccess, Honeypot, SelectField, SubmitButton, TextAreaField, TextField } from './Fields';
import { useEnquirySubmit } from './useEnquirySubmit';

type Props = { defaultService?: string; defaultPropertyId?: string };

export function ContactForm({ defaultService = '', defaultPropertyId = '' }: Props) {
  const { data: options } = useAsync(getPropertyOptions, [], 'property-options');
  const { data: services } = useAsync(getServices, [], 'services');
  const { reference, error, submit, reset } = useEnquirySubmit();
  const {
    register,
    handleSubmit,
    setValue,
    reset: resetForm,
    formState: { errors, isSubmitting },
  } = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: '', email: '', phone: '', service: defaultService, propertyId: defaultPropertyId, message: '', website: '' },
  });

  // Options load asynchronously; re-apply pre-selected values once they exist in the DOM.
  useEffect(() => {
    if (services && defaultService && services.some((s) => s.title === defaultService)) setValue('service', defaultService);
  }, [services, defaultService, setValue]);
  useEffect(() => {
    if (options && defaultPropertyId && options.some((o) => o.id === defaultPropertyId)) setValue('propertyId', defaultPropertyId);
  }, [options, defaultPropertyId, setValue]);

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
      className="relative grid gap-5 md:grid-cols-2"
      onSubmit={handleSubmit((v) => {
        const parsed = contactSchema.parse(v);
        const prop = options?.find((o) => o.id === parsed.propertyId);
        return submit(
          {
            kind: 'contact',
            name: parsed.name,
            email: parsed.email,
            phone: parsed.phone,
            service: parsed.service,
            message: parsed.message,
            propertyId: prop?.id,
            propertyTitle: prop?.title,
          },
          v.website,
        );
      })}
    >
      <TextField label="Full name" autoComplete="name" error={errors.name?.message} {...register('name')} />
      <TextField label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register('email')} />
      <TextField
        label="Phone"
        type="tel"
        autoComplete="tel"
        placeholder="+254 7XX XXX XXX"
        hint="Kenyan (07…, +254…) or international (+44…) format"
        error={errors.phone?.message}
        {...register('phone')}
      />
      <SelectField label="Service of interest" error={errors.service?.message} {...register('service')}>
        <option value="">Choose a service…</option>
        {services?.map((s) => (
          <option key={s.slug} value={s.title}>
            {s.title}
          </option>
        ))}
        <option value="General enquiry">General enquiry</option>
      </SelectField>
      <SelectField label="Property of interest" optional className="md:col-span-2" error={errors.propertyId?.message} {...register('propertyId')}>
        <option value="">None in particular</option>
        {options?.map((o) => (
          <option key={o.id} value={o.id}>
            {o.title} — {o.location} ({o.id})
          </option>
        ))}
      </SelectField>
      <TextAreaField label="Message" className="md:col-span-2" error={errors.message?.message} {...register('message')} />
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
        <SubmitButton pending={isSubmitting}>Send message</SubmitButton>
      </div>
    </form>
  );
}
