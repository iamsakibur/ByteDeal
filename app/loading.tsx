export default function Loading() {
  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-background/90 text-foreground backdrop-blur-md">
      <div className="flex flex-col items-center">
        <div className="h-12 w-12 animate-spin rounded-full border-2 border-primary/20 border-t-primary"></div>
        <p className="mt-3 text-lg font-semibold tracking-tight">ByteDeal</p>
      </div>
    </div>
  );
}