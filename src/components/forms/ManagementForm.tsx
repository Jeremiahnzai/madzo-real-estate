import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { managementSchema, type ManagementValues } from '@/lib/schemas';
import { ConsentField, FormError, FormSuccess, Honeypot, SelectField, SubmitButton, TextAreaField, TextField } from './Fields';
import { useEnquirySubmit } from './useEnquirySubmit';

const types = ['Villa', 'House', 'Apartment(s)', 'Holiday rental', 'Commercial', 'Land', 'Other'];
const statuses = ['Vacant — ready to let', 'Occupied — tenants in place', 'Under construction', 'Needs renovation', 'Holiday let — self-managed'];

export function ManagementForm() {
  const { reference, error, submit, reset } = useEnquirySubmit();
  const {
    register,
    handleSubmit,
    reset: resetForm,
    formState: { errors, isSubmitting },
  } = useForm<ManagementValues>({
    resolver: zodResolver(managementSchema),
    defaultValues: { name: '', email: '', phone: '', propertyLocation: '', propertyType: '', units: 1, currentStatus: '', message: '', website: '' },
  });

  if (reference) {
    return (
      <FormSuccess
        reference={reference}
        title="Thank you — we’ll be in touch about your property."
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
        const p = managementSchema.parse(v);
        return submit(
          {
            kind: 'management',
            name: p.name,
            email: p.email,
            phone: p.phone,
            message: p.message || undefined,
            service: 'Property Management',
            details: {
              'Property location': p.propertyLocation,
              'Property type': p.propertyType,
              'Number of units': String(p.units),
              'Current status': p.currentStatus,
            },
          },
          v.website,
        );
      })}
    >
      <TextField label="Owner name" autoComplete="name" error={errors.name?.message} {...register('name')} />
      <TextField label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register('email')} />
      <TextField label="Phone" type="tel" autoComplete="tel" placeholder="+254 7XX XXX XXX" error={errors.phone?.message} {...register('phone')} />
      <TextField label="Property location" placeholder="e.g. Bofa, Kilifi" error={errors.propertyLocation?.message} {...register('propertyLocation')} />
      <SelectField label="Property type" error={errors.propertyType?.message} {...register('propertyType')}>
        <option value="">Choose…</option>
        {types.map((t) => (
          <option key={t}>{t}</option>
        ))}
      </SelectField>
      <TextField label="Number of units" type="number" inputMode="numeric" min={1} error={errors.units?.message} {...register('units')} />
      <SelectField label="Current status" className="md:col-span-2" error={errors.currentStatus?.message} {...register('currentStatus')}>
        <option value="">Choose…</option>
        {statuses.map((t) => (
          <option key={t}>{t}</option>
        ))}
      </SelectField>
      <TextAreaField label="Anything else we should know?" optional className="md:col-span-2" rows={4} error={errors.message?.message} {...register('message')} />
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
        <SubmitButton pending={isSubmitting}>Request a management proposal</SubmitButton>
      </div>
    </form>
  );
}
