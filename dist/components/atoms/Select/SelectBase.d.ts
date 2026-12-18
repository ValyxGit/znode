import * as RadixSelect from '@radix-ui/react-select';
import * as React from 'react';
import '@/styles/overlay-motion.css';
import '@/styles/dropdown-sizing.css';
declare function SelectBase(props: React.ComponentProps<typeof RadixSelect.Root>): React.JSX.Element;
declare function SelectValue(props: React.ComponentProps<typeof RadixSelect.Value>): React.JSX.Element;
declare const SelectTrigger: React.ForwardRefExoticComponent<Omit<RadixSelect.SelectTriggerProps & React.RefAttributes<HTMLButtonElement>, "ref"> & React.RefAttributes<HTMLButtonElement>>;
declare const SelectContent: React.ForwardRefExoticComponent<Omit<RadixSelect.SelectContentProps & React.RefAttributes<HTMLDivElement>, "ref"> & React.RefAttributes<HTMLDivElement>>;
declare const SelectItem: React.ForwardRefExoticComponent<Omit<RadixSelect.SelectItemProps & React.RefAttributes<HTMLDivElement>, "ref"> & React.RefAttributes<HTMLDivElement>>;
export { SelectBase, SelectContent, SelectItem, SelectTrigger, SelectValue };
//# sourceMappingURL=SelectBase.d.ts.map