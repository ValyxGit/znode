import { defineComponent } from '@/contract';
import { checkDownloadUrl } from '@/lib/links';
import { FileTileBase } from './FileTileBase';
import { FileTilePropsSchema, fileTileMeta } from './FileTile.schema';

/** A prepared or attached file: name, a short detail and an optional download. */
export const FileTile = defineComponent({
  name: 'FileTile',
  tier: 'atom',
  category: 'display',
  propsSchema: FileTilePropsSchema,
  meta: fileTileMeta,
  // Any kind of link works, but one that would run a script (or isn't a URL) is invalid props.
  validateProps: checkDownloadUrl,
  render: function FileTileView({ props }) {
    return (
      <FileTileBase
        name={props.name}
        details={props.details}
        appearance={props.appearance}
        downloadUrl={props.downloadUrl}
      />
    );
  },
});
