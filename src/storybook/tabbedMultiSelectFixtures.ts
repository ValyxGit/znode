import type { Static } from '@sinclair/typebox';

import type { ItemGroupSchema, SelectableItemSchema } from '@/chat-session/protocol/schemas/common';

import { STORY_SCOPE_CUSTOMERS } from './scopeCustomerFixtures';

type SelectableItem = Static<typeof SelectableItemSchema>;
type ItemGroup = Static<typeof ItemGroupSchema>;

/** Demo items for TabbedMultiSelect stories (matches `agent-interaction-card-customer-scope.json`). */
export const STORY_TABBED_ITEMS: SelectableItem[] = STORY_SCOPE_CUSTOMERS.map((customer) => ({
  id: customer.id,
  label: customer.name,
  description: customer.buyerId,
}));

export const STORY_TABBED_TABS = [
  { id: 'items', label: 'Customers' },
  { id: 'groups', label: 'Groups' },
] as const;

/** Groups reference item ids from {@link STORY_TABBED_ITEMS}. */
export const STORY_TABBED_GROUPS: ItemGroup[] = [
  {
    id: 'enterprise',
    label: 'Enterprise',
    itemIds: ['apex', 'northstar', 'meridian'],
  },
  {
    id: 'regional',
    label: 'Regional',
    itemIds: ['solstice'],
  },
];
