import { QuestionFrame as QuestionFrameMolecule } from '@/chat-session/molecules/QuestionFrame';
import { validateChatProps } from '@/chat-session/protocol/validateChatProps';
import { QuestionFrameLlmPropsSchema, type QuestionFrameProps } from './QuestionFrame.schema';

export function QuestionFrame(props: QuestionFrameProps) {
  validateChatProps(QuestionFrameLlmPropsSchema, props, 'QuestionFrame', QuestionFrameLlmPropsSchema);
  return <QuestionFrameMolecule {...props} />;
}
