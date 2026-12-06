import { TableSkeleton } from "./(utils)/components/skeletons/skeleton";

// Shown inside the admin shell while a page's server data loads, so a
// sidebar click gives feedback at once. Most admin pages are tables.
export default function Loading() {
  return <TableSkeleton />;
}
