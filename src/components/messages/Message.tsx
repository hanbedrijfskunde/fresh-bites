import React from 'react';
import { MessageBubble } from './MessageBubble';
import type { GeneratedTransaction, TransactionProgress } from '@/types';
import { useSimulationStore } from '@/store/useSimulationStore';

interface MessageProps {
  transaction: GeneratedTransaction;
  progress: TransactionProgress;
}

export const Message: React.FC<MessageProps> = ({ transaction, progress }) => {
  const { showModal } = useSimulationStore();

  const handleAttachmentClick = () => {
    if (transaction.attachment) {
      showModal({
        type: 'attachment',
        content: {
          filename: transaction.attachment.filename,
          url: transaction.attachment.url,
          type: transaction.attachment.type,
          htmlContent: transaction.attachment.htmlContent,
        },
      });
    }
  };

  return (
    <MessageBubble
      sender={transaction.sender}
      text={transaction.message}
      time={transaction.timeSlot}
      done={progress.status === 'completed'}
      muted={progress.status !== 'active'}
      attachmentNote="📎 Document bijgevoegd - controleer zorgvuldig!"
      attachmentLabel={transaction.attachment?.filename}
      onOpenAttachment={handleAttachmentClick}
    />
  );
};
