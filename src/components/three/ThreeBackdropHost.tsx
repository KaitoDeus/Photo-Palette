import React, { Suspense, useEffect, useState } from "react";

const LazyThreePhotoBackdrop = React.lazy(
  () => import("./ThreePhotoBackdrop"),
);

interface ErrorBoundaryState {
  hasError: boolean;
}

class BackdropErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

const ThreeBackdropHost: React.FC = () => {
  const [enabled, setEnabled] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(min-width: 768px)").matches,
  );

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const onChange = (e: MediaQueryListEvent) => setEnabled(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  if (!enabled) return null;

  return (
    <BackdropErrorBoundary>
      <Suspense fallback={null}>
        <LazyThreePhotoBackdrop />
      </Suspense>
    </BackdropErrorBoundary>
  );
};

export default ThreeBackdropHost;
