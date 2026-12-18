import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { MedimateBrandMark } from '@/components/icons/medical-icons';
import { ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="container flex min-h-[70vh] flex-col items-center justify-center py-12 text-center">
      <div className="clinical-surface max-w-md rounded-3xl p-8 sm:p-10">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-soft">
          <MedimateBrandMark size={36} />
        </div>
        <p className="text-xs font-semibold uppercase tracking-wider text-primary">
          Page Not Found
        </p>
        <h1 className="mt-2 font-heading text-2xl font-bold">
          We couldn’t find that page
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you are looking for may have moved. You can return to the home
          screen or open any clinical tool below.
        </p>
        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Button asChild className="gap-2 rounded-full">
            <Link href="/">
              <ArrowLeft className="h-4 w-4" />
              Back to Home
            </Link>
          </Button>
          <Button asChild variant="outline" className="rounded-full">
            <Link href="/chatbot">Ask Doctor AI</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
