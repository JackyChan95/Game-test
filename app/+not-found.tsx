import { Redirect } from 'expo-router';

/** Any unknown path (e.g. the web build hosted under a sub-folder) opens the glasshouse. */
export default function NotFound() {
  return <Redirect href="/" />;
}
