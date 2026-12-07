import type { Meta, StoryObj } from '@storybook/react-vite';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from './Card';
import { Button } from '@/chat-session/atoms/Button';

const meta = {
  title: 'Chat session/Atoms/card',
  parameters: {
    docs: {
      description: {
        component: 'Composable card slots. ',
      },
    },
  },
  tags: ['autodocs'],
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const WithChildren: Story = {
  name: 'Header, content, footer',
  render: () => (
    <Card className="max-w-md">
      <CardHeader>
        <CardTitle className="text-p-sm">Workflow dry run</CardTitle>
        <CardDescription>Q3 FY26 · Acme</CardDescription>
      </CardHeader>
      <CardContent className="text-p-sm">Children compose freely inside the card.</CardContent>
      <CardFooter className="justify-end gap-2">
        <Button variant="secondary" size="sm">
          Cancel
        </Button>
        <Button variant="primary" size="sm">
          Continue
        </Button>
      </CardFooter>
    </Card>
  ),
};
