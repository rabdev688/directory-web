import DirectoryClient from "./DirectoryClient";

// Reads filters from the URL on the server for each request, so the first
// paint already has the full page (no hidden Suspense boundary).
export const dynamic = "force-dynamic";

export default function DirectoryPage() {
  return <DirectoryClient />;
}
