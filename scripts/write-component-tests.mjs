#!/usr/bin/env node
/**
 * Generates basic vitest smoke tests for Storybook chat atoms (zoolander-style __tests__ layout).
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const primitives = [
  {
    file: 'alert-dialog',
    name: 'AlertDialog',
    body: `renderWithProviders(<AlertDialog open><AlertDialogContent>Body</AlertDialogContent></AlertDialog>);\n    expect(screen.getByText('Body')).toBeInTheDocument();`,
    imports: `AlertDialog, AlertDialogContent`,
  },
  {
    file: 'button',
    name: 'Button',
    body: `render(<Button>Save</Button>);\n    expect(screen.getByRole('button', { name: 'Save' })).toBeInTheDocument();`,
    imports: 'Button',
  },
  {
    file: 'button-group',
    name: 'ButtonGroup',
    body: `render(<ButtonGroup><Button>One</Button></ButtonGroup>);\n    expect(screen.getByRole('button', { name: 'One' })).toBeInTheDocument();`,
    imports: 'ButtonGroup',
    extraImports: "import { Button } from '../button';",
  },
  {
    file: 'card',
    name: 'Card',
    body: `render(<Card><CardContent>Card body</CardContent></Card>);\n    expect(screen.getByText('Card body')).toBeInTheDocument();`,
    imports: 'Card, CardContent',
  },
  {
    file: 'checkbox',
    name: 'Checkbox',
    body: `render(<Checkbox aria-label="Row" defaultChecked />);\n    expect(screen.getByRole('checkbox', { name: 'Row' })).toBeChecked();`,
    imports: 'Checkbox',
  },
  {
    file: 'combobox',
    name: 'Combobox',
    body: `render(<Combobox options={[{ value: 'a', label: 'Alpha' }]} value={[]} onChange={() => {}} />);\n    expect(screen.getByRole('combobox')).toBeInTheDocument();`,
    imports: 'Combobox',
  },
  {
    file: 'date-field',
    name: 'DateField',
    body: `render(<DateField value="2026-01-01" onChange={() => {}} ariaLabel="Date" />);\n    expect(screen.getByLabelText('Date')).toBeInTheDocument();`,
    imports: 'DateField',
  },
  {
    file: 'dialog',
    name: 'Dialog',
    body: `renderWithProviders(<Dialog open><DialogContent>Modal</DialogContent></Dialog>);\n    expect(screen.getByText('Modal')).toBeInTheDocument();`,
    imports: 'Dialog, DialogContent',
  },
  {
    file: 'dropdown-menu',
    name: 'DropdownMenu',
    body: `renderWithProviders(<DropdownMenu><DropdownMenuTrigger>Open</DropdownMenuTrigger><DropdownMenuContent>Item</DropdownMenuContent></DropdownMenu>);\n    expect(screen.getByText('Open')).toBeInTheDocument();`,
    imports: 'DropdownMenu, DropdownMenuTrigger, DropdownMenuContent',
  },
  {
    file: 'input',
    name: 'Input',
    body: `render(<Input aria-label="Name" defaultValue="Acme" />);\n    expect(screen.getByRole('textbox', { name: 'Name' })).toHaveValue('Acme');`,
    imports: 'Input',
  },
  {
    file: 'input-group',
    name: 'InputGroup',
    body: `render(<InputGroup><InputGroupInput aria-label="Search" /></InputGroup>);\n    expect(screen.getByRole('textbox', { name: 'Search' })).toBeInTheDocument();`,
    imports: 'InputGroup, InputGroupInput',
  },
  {
    file: 'kbd',
    name: 'Kbd',
    body: `render(<Kbd>1</Kbd>);\n    expect(screen.getByText('1')).toBeInTheDocument();`,
    imports: 'Kbd',
  },
  {
    file: 'label',
    name: 'Label',
    body: `render(<Label htmlFor="x">Email</Label>);\n    expect(screen.getByText('Email')).toBeInTheDocument();`,
    imports: 'Label',
  },
  {
    file: 'pill-tabs',
    name: 'PillTabs',
    body: `render(<PillTabs tabs={[{ id: 'a', label: 'A' }]} activeTab="a" onChange={() => {}} />);\n    expect(screen.getByRole('tab', { name: 'A' })).toBeInTheDocument();`,
    imports: 'PillTabs',
  },
  {
    file: 'popover',
    name: 'Popover',
    body: `renderWithProviders(<Popover><PopoverTrigger>Toggle</PopoverTrigger><PopoverContent>Pop</PopoverContent></Popover>);\n    expect(screen.getByText('Toggle')).toBeInTheDocument();`,
    imports: 'Popover, PopoverTrigger, PopoverContent',
  },
  {
    file: 'radio-group',
    name: 'RadioGroup',
    body: `render(<RadioGroup label="Pick" value="a" onChange={() => {}} options={[{ value: 'a', label: 'A' }]} />);\n    expect(screen.getByRole('radio', { name: 'A' })).toBeChecked();`,
    imports: 'RadioGroup',
  },
  {
    file: 'scroll-area',
    name: 'ScrollArea',
    body: `render(<ScrollArea>Scroll content</ScrollArea>);\n    expect(screen.getByText('Scroll content')).toBeInTheDocument();`,
    imports: 'ScrollArea',
  },
  {
    file: 'select',
    name: 'Select',
    body: `renderWithProviders(<Select><SelectTrigger aria-label="Pick">Pick</SelectTrigger><SelectContent><SelectItem value="a">A</SelectItem></SelectContent></Select>);\n    expect(screen.getByLabelText('Pick')).toBeInTheDocument();`,
    imports: 'Select, SelectTrigger, SelectContent, SelectItem',
  },
  {
    file: 'separator',
    name: 'Separator',
    body: `render(<Separator />);\n    expect(document.querySelector('[data-slot="separator-root"]')).toBeTruthy();`,
    imports: 'Separator',
  },
  {
    file: 'skeleton',
    name: 'Skeleton',
    body: `const { container } = render(<Skeleton className="h-4 w-12" />);\n    expect(container.firstChild).toBeTruthy();`,
    imports: 'Skeleton',
  },
  {
    file: 'textarea',
    name: 'Textarea',
    body: `render(<Textarea aria-label="Note" defaultValue="Hi" />);\n    expect(screen.getByRole('textbox', { name: 'Note' })).toHaveValue('Hi');`,
    imports: 'Textarea',
  },
  {
    file: 'tooltip',
    name: 'Tooltip',
    body: `renderWithProviders(<Tooltip><TooltipTrigger asChild><button type="button">Hint</button></TooltipTrigger><TooltipContent>Tip</TooltipContent></Tooltip>);\n    expect(screen.getByRole('button', { name: 'Hint' })).toBeInTheDocument();`,
    imports: 'Tooltip, TooltipTrigger, TooltipContent',
  },
];

const primDir = path.join(root, 'src/primitives/__tests__');
mkdirSync(primDir, { recursive: true });

for (const p of primitives) {
  const usesProviders = p.body.includes('renderWithProviders');
  const usesRender = /\brender\(/.test(p.body);
  const usesScreen = p.body.includes('screen.');
  const rtlImports = [usesRender && 'render', usesScreen && 'screen'].filter(Boolean).join(', ');
  const content = `import { ${rtlImports} } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ${p.imports} } from '../${p.file}';
${p.extraImports ? `${p.extraImports}\n` : ''}${usesProviders ? "import { renderWithProviders } from '@/test-utils/render';\n" : ''}

describe('${p.name}', () => {
  it('renders', () => {
    ${p.body}
  });
});
`;
  writeFileSync(path.join(primDir, `${p.file}.test.tsx`), content);
}

const atomTokens = [
  {
    folder: 'ChatCardSurface',
    body: `render(<ChatCardSurface>Inner</ChatCardSurface>);\n    expect(screen.getByText('Inner')).toBeInTheDocument();`,
  },
  {
    folder: 'Disclosure',
    body: `render(<Disclosure summary="Summary">Details</Disclosure>);\n    expect(screen.getByText('Summary')).toBeInTheDocument();`,
  },
  {
    folder: 'ShimmerText',
    body: `render(<ShimmerText>Loading</ShimmerText>);\n    expect(screen.getByText('Loading')).toBeInTheDocument();`,
  },
];

for (const t of atomTokens) {
  const testDir = path.join(root, 'src/chat-session/atoms', t.folder, '__tests__');
  mkdirSync(testDir, { recursive: true });
  const content = `import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ${t.folder} } from '../${t.folder}';

describe('${t.folder}', () => {
  it('renders', () => {
    ${t.body}
  });
});
`;
  writeFileSync(path.join(testDir, `${t.folder}.test.tsx`), content);
}

const molDir = path.join(root, 'src/chat-session/__tests__');
mkdirSync(molDir, { recursive: true });

writeFileSync(
  path.join(molDir, 'messages.test.tsx'),
  `import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AgentAssistantText } from '../messages/AssistantText';
import { AgentUserMessage } from '../messages/UserMessage';

describe('chat-session messages', () => {
  it('renders AgentUserMessage', () => {
    render(<AgentUserMessage>Hello</AgentUserMessage>);
    expect(screen.getByText('Hello')).toBeInTheDocument();
  });

  it('renders AgentAssistantText', () => {
    render(<AgentAssistantText text="Reply" />);
    expect(screen.getByText('Reply')).toBeInTheDocument();
  });
});
`,
);

console.log('Wrote primitive, token, and molecule smoke tests');
