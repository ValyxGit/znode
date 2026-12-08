import { QuestionFrame as QuestionFrameMolecule } from '@/chat-session/molecules/QuestionFrame';
import { validateChatProps } from '@/chat-session/protocol/validateChatProps';
import { QuestionFramePropsSchema, type QuestionFrameProps } from './QuestionFrame.schema';

export function QuestionFrame(props: QuestionFrameProps) {
  validateChatProps(QuestionFramePropsSchema, props, 'QuestionFrame');
  return <QuestionFrameMolecule {...props} />;
}