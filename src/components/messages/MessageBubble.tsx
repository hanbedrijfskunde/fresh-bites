import React from 'react';
import { Avatar } from './Avatar';
import type { Character } from '@/types';

interface MessageBubbleProps {
  sender: Character;
  text: string;
  time?: string;
  /** Shows the "✓ Geboekt" badge. */
  done?: boolean;
  /** Dims a message that is no longer the active one. */
  muted?: boolean;
  /** Small line above the attachment button. */
  attachmentNote?: string;
  /** Text of the attachment button; no button without it. */
  attachmentLabel?: string;
  onOpenAttachment?: () => void;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({
  sender,
  text,
  time,
  done = false,
  muted = false,
  attachmentNote,
  attachmentLabel,
  onOpenAttachment,
}) => (
  <div className={`flex gap-3 items-start animate-slide-in ${muted ? 'opacity-75' : 'opacity-100'}`}>
    <Avatar character={sender} size="md" />

    <div className="flex-1 max-w-2xl">
      <div className="flex items-center gap-2 mb-1">
        <span className="font-semibold text-secondary-deep">{sender.name}</span>
        {time && <span className="text-sm tabular-nums text-gray-600">{time}</span>}
        {done && (
          <span className="rounded-full bg-success/10 px-2 py-0.5 text-xs font-semibold text-success">✓ Geboekt</span>
        )}
      </div>

      <div className={`message-bubble ${sender.id === 'system' ? 'message-bubble-system' : 'message-bubble-received'}`}>
        <p className="text-ink leading-relaxed whitespace-pre-wrap">{text}</p>

        {attachmentLabel && (
          <div className="mt-3 border-t border-dashed border-gray-300 pt-3">
            {attachmentNote && <div className="text-xs text-gray-600 mb-1.5 italic">{attachmentNote}</div>}
            <button
              onClick={onOpenAttachment}
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-bulb/60 px-3 py-1.5 text-sm font-semibold text-primary hover:bg-bulb hover:text-primary-dark transition-colors"
            >
              <span aria-hidden="true">📄</span>
              <span>{attachmentLabel}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  </div>
);
