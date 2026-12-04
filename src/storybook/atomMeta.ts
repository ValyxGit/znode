import type { ComponentType } from 'react';
import type { Meta } from '@storybook/react';

/** Shared Storybook defaults for atom catalog (look-and-feel + Controls). */
export function atomMeta<C extends ComponentType<unknown>>(component: C, title: string, extra?: Meta<C>): Meta<C> {
  return {
    title: `Atoms/${title}`,
    component,
    tags: ['autodocs'],
    parameters: {
      layout: 'padded',
      ...extra?.parameters,
    },
    ...extra,
  } as Meta<C>;
}

export const BOOLEAN_CONTROL = { control: 'boolean' as const };
export const TEXT_CONTROL = { control: 'text' as const };
