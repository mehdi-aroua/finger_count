// Web preview: no real detector (see HandCamera.web.tsx for the simulator).
import type { ReactNode } from 'react';

export type Facing = 'user' | 'environment';

export function DetectorProvider({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
