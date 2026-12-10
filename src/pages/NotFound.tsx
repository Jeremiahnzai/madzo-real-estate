import { Link } from 'react-router-dom';
import { Seo } from '@/components/ui/Seo';
import { SmartImage } from '@/components/ui/SmartImage';
import { media } from '@/config/media';

export default function NotFound({ message }: { message?: string }) {
  return (
    <>
      <Seo title="Page not found" description="The page you were looking for could not be found." noindex />
      <section className="on-dark relative isolate flex min-h-[100svh] items-center overflow-hidden bg-ocean-900">
        <SmartImage src={media.notFound.src} alt={media.notFound.alt} width={1920} height={1080} priority wrapperClassName="!absolute inset-0 -z-10" />
        <div className="absolute inset-0 -z-10 bg-ocean-900/75" aria-hidden="true" />
        <div className="container-x py-40 text-ivory">
          <p className="eyebrow eyebrow-light">Error 404</p>
          <h1 className="mt-5 max-w-3xl text-[2.6rem] leading-[1.05] text-ivory md:text-4xl">The tide has carried this page away.</h1>
          <p className="mt-6 max-w-xl text-lg text-ivory/85">
            {message ?? 'The page you were looking for has moved or no longer exists.'} Let us point you back to shore.
          </p>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <Link to="/" className="btn btn-light">
              Back to home
            </Link>
            <Link to="/properties" className="btn btn-outline-light">
              Browse properties
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
