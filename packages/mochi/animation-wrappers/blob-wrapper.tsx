import React, { useState } from "react";
import { SimpleWrapper } from "./simple-wrapper";
import type { ToastAnimationWrapperProps } from "./types";
import { useSelfManagedAnimationState } from "./use-animation-state";

// Lazy-load Three.js dependencies
let Canvas: React.ComponentType<any> | null = null;
let BlobMeshComponent: React.ComponentType<any> | null = null;

const loadDeps = (() => {
  let promise: Promise<boolean> | null = null;
  return () => {
    if (!promise) {
      promise = Promise.all([
        import("@react-three/fiber").then((m) => {
          Canvas = m.Canvas;
        }),
        import("./blob/blob-mesh").then((m) => {
          BlobMeshComponent = m.BlobMesh;
        }),
      ])
        .then(() => true)
        .catch(() => false);
    }
    return promise;
  };
})();

const IDLE_INTENSITY = 0.15;
const TRANSITION_INTENSITY = 1.0;

export const BlobWrapper = (props: ToastAnimationWrapperProps) => {
  const { children, toast, dimensions } = props;
  const state = useSelfManagedAnimationState(toast.type ?? "default");
  const [depsLoaded, setDepsLoaded] = useState(false);
  const [depsFailed, setDepsFailed] = useState(false);

  React.useEffect(() => {
    loadDeps().then((success) => {
      if (success) {
        setDepsLoaded(true);
      } else {
        setDepsFailed(true);
      }
    });
  }, []);

  // Fall back to simple mode if Three.js isn't available
  if (depsFailed || !depsLoaded || !Canvas || !BlobMeshComponent) {
    return <SimpleWrapper {...props} />;
  }

  const intensity =
    state === "transitioning" || state === "entering"
      ? TRANSITION_INTENSITY
      : IDLE_INTENSITY;

  const color = "#ffffff";

  return (
    <div
      style={{
        position: "relative",
        width: dimensions.width,
        height: dimensions.height,
      }}
    >
      <div style={{ position: "absolute", inset: 0, zIndex: 0 }}>
        <Canvas
          camera={{ position: [0, 0, 3] }}
          style={{
            width: "100%",
            height: "100%",
            borderRadius: "inherit",
          }}
        >
          <BlobMeshComponent
            color={color}
            height={dimensions.height}
            intensity={intensity}
            width={dimensions.width}
          />
        </Canvas>
      </div>
      <div style={{ position: "relative", zIndex: 1 }}>{children}</div>
    </div>
  );
};
