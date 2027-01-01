export default function Loading() {
  return (
    <div role="status" className="flex min-h-[60vh] items-center justify-center">
      <div className="h-12 w-12 animate-spin rounded-full border-y-2 border-blue-500" />
      <span className="sr-only">Loading</span>
    </div>
  );
}
