/// <reference types="vite/client" />

declare module '@hugeicons-pro/core-stroke-standard';
declare module '@hugeicons-pro/core-solid-standard';

declare module '*.webp' {
  const src: string;
  export default src;
}

declare module '*.svg' {
  const src: string;
  export default src;
}

declare module '*.pdf?inline' {
  const src: string;
  export default src;
}
