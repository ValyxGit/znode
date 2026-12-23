import { transformWithEsbuild, type Plugin } from 'vite';

/**
 * Keeps Univer's stylesheets to Univer. As published they also restyle the page around it (and zoolander, which loads
 * znode's CSS): `* { scrollbar-… }` resets every scrollbar, and `@keyframes enter` and `exit` replace the animations
 * of the same names that tw-animate-css gives popovers and menus. A new version that no longer matches fails the build.
 */
export function scopeUniverCss(): Plugin {
  return {
    name: 'scope-univer-css',
    enforce: 'pre',
    transform(code, id) {
      if (!/@univerjs\/[^/]+\/lib\/index\.css(\?|$)/.test(id)) return null;
      const scoped = code
        .replace(/^\* \{\n(\s+scrollbar-[a-z]+: initial;\n)+\}\n/gm, '')
        .replace(/@keyframes (enter|exit) \{/g, '@keyframes univer-$1 {')
        .replace(/(animation-name: )(enter|exit);/g, '$1univer-$2;');
      const leaked = /^\* \{|@keyframes (enter|exit)\b|animation(-name)?: (enter|exit)\b/m.exec(scoped);
      if (leaked) throw new Error(`Univer's CSS would restyle the whole page: "${leaked[0]}" in ${id}`);
      return { code: scoped, map: null };
    },
  };
}

/** Minifies the chunk Univer is in: znode ships readable code, but this one is 15 MB of someone else's. */
export function minifyUniver(): Plugin {
  return {
    name: 'minify-univer',
    apply: 'build',
    async renderChunk(code, chunk) {
      if (chunk.name !== 'univerGrid') return null;
      const { code: minified } = await transformWithEsbuild(code, chunk.fileName, {
        loader: 'js',
        minify: true,
        charset: 'utf8',
        target: 'chrome89',
        sourcemap: false,
      });
      return { code: minified, map: null };
    },
  };
}
