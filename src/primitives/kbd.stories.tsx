import type { Meta, StoryObj } from '@storybook/react-vite';
import { Kbd } from './kbd';

const meta: Meta<typeof Kbd> = { title: 'Molecules/Chat session/Atoms/kbd', component: Kbd };
export default meta;
type Story = StoryObj<typeof Kbd>;

export const NumberedOption: Story = { render: () => <Kbd>1</Kbd> };
export const Shortcut: Story = { render: () => <Kbd>↵</Kbd> };
