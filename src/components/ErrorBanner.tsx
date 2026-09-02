interface ErrorBannerProps {
  children: React.ReactNode;
  className?: string;
}

export default function ErrorBanner({ children, className = '' }: ErrorBannerProps) {
  return (
    <div
      role="alert"
      className={`rounded-md border border-negative/40 bg-negative/5 px-3 py-2 font-mono text-xs text-negative ${className}`}
    >
      {children}
    </div>
  );
}
