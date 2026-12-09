import { defineComponent } from '@/contract';
import { cn } from '@/lib/utils';
import { FileDropTargetBase, fileDropTargetClass } from './FileDropTargetBase';
import { FileDropTargetPropsSchema, fileDropTargetMeta } from './FileDropTarget.schema';

export const FileDropTarget = defineComponent({
  name: 'FileDropTarget',
  tier: 'atom',
  category: 'display',
  propsSchema: FileDropTargetPropsSchema,
  meta: fileDropTargetMeta,
  render: function FileDropTargetView({ props }) {
    return (
      <div className={cn(fileDropTargetClass, 'cursor-default hover:bg-transparent')}>
        <FileDropTargetBase description={props.description}>{props.label}</FileDropTargetBase>
      </div>
    );
  },
});
