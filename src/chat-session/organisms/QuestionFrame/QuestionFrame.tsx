import { QuestionFrame as QuestionFrameMolecule } from '@/chat-session/molecules/QuestionFrame';
import { useChatBlockDiagnostics } from '@/chat-session/protocol/ChatBlockDiagnosticsContext';
import { validateChatProps } from '@/chat-session/protocol/validateChatProps';
import { QuestionFrameLlmPropsSchema, type QuestionFrameProps } from './QuestionFrame.schema';

export function QuestionFrame(props: QuestionFrameProps) {
  const diagnostics = useChatBlockDiagnostics();
  validateChatProps(QuestionFrameLlmPropsSchema, props, 'QuestionFrame', QuestionFrameLlmPropsSchema, diagnostics);
  return <QuestionFrameMolecule {...props} />;
}
