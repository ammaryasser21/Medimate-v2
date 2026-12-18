import { HomePageView } from '@/features/home/home-page';
import { createRouteMetadata, HOME_TITLE } from '@/lib/config/metadata';

export const metadata = createRouteMetadata({
  absoluteTitle: HOME_TITLE,
  description:
    'Photograph a prescription or lab report to read back medication names, doses, daily schedules, and potential interactions in plain language.',
  path: '/',
});

export default function HomePage() {
  return <HomePageView />;
}
