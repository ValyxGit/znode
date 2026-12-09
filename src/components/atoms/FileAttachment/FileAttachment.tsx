import { defineComponent } from '@/contract';
import { FileAttachmentBase } from './FileAttachmentBase';
import { FileAttachmentPropsSchema, fileAttachmentMeta } from './FileAttachment.schema';

/** A prepared or attached file: name, a short detail and an optional download. */
export const FileAttachment = defineComponent({
  name: 'FileAttachment',
  tier: 'atom',
  category: 'display',
  propsSchema: FileAttachmentPropsSchema,
  meta: fileAttachmentMeta,
  render: function FileAttachmentView({ props }) {
    return (
      <FileAttachmentBase
        name={props.name}
        details={props.details}
        appearance={props.appearance}
        downloadUrl={props.downloadUrl}
      />
    );
  },
});
