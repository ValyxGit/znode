# UI illustration exports

The original PNG/WebP files remain the source artwork. Components use `*-ui.webp`
copies: lossless WebP with alpha, resized with Lanczos to three times their rendered
size (336x336 for 112px illustrations; 720x540 for the 240px recovery illustration).
Do not upscale these UI copies for larger placements; export from the originals.

These exports use Pillow WebP `lossless=True, exact=True, method=6`. Each decoded
export was checked byte-for-byte against its resized RGBA reference, including the
alpha channel. No opaque matte or lossy color compression is applied.

The six files total 378,238 bytes instead of 4,542,898 bytes (91.7% reduction).
The existing small login and phone illustrations were already efficient WebP files
and remain unchanged. Original source artwork is not imported into the UI build.

Production `*-ui-<hash>.webp` exports use browser caching for one year with
`Cache-Control: public, max-age=31536000, immutable`, configured in `vercel.json`.
The content hash changes when the file changes, so updated artwork gets a new URL.
The rule excludes unversioned public assets, HTML, and build metadata. Local Vite
keeps its normal development cache behavior so edits remain visible.
