import { Avatar } from '@/components/messages/Avatar';
import { CHARACTERS } from '@/data/characters';

export function FatimaClosingMessage() {
  return (
    <div className="flex items-start gap-3">
      <Avatar character={CHARACTERS.fatima} size="md" />
      <div className="max-w-2xl flex-1">
        <span className="mb-1 block font-semibold text-secondary-deep">{CHARACTERS.fatima.name}</span>
        <div className="message-bubble message-bubble-received">
          <p className="leading-relaxed text-ink">Einde van de dag! Zo zijn onze boeken vandaag veranderd.</p>
        </div>
      </div>
    </div>
  );
}
