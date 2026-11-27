/// <reference types="vite/client" />

declare module '*.css' {
  const content: Record<string, string>;
  export default content;
}

interface AlphaDebugApi {
  goTo: (id: string, opts?: { immediate?: boolean }) => void;
  focusProduct: (id: string) => void;
  selectExhibit?: (idx: number, immediate?: boolean) => void;
  getWorldState?: () => {
    station: string;
    progress: number;
    quality: string;
    isMobile: boolean;
    isTablet: boolean;
    activeCoord: number;
    rippleTriggerTime: number;
    focusActive: boolean;
    focusIndex: number;
    focusZoom: number;
  };
}

interface Window {
  __alpha?: AlphaDebugApi;
  lenis?: {
    scrollTo: (target: string | number | HTMLElement, options?: Record<string, unknown>) => void;
    stop: () => void;
    start: () => void;
  };
}
