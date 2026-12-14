import { useEffect, useRef, useState } from 'react';
import { useSimulationStore } from '@/store/useSimulationStore';
import { usePracticeBalance } from '@/store/hooks';
import { getPracticeItems } from '@/store/practiceItems';
import { PRACTICE_ITEMS } from '@/data/practice-set';
import { BalanceBoard } from '@/components/balance/BalanceBoard';
import { RulesCard } from '@/components/balance/RulesCard';
import { MessageBubble } from '@/components/messages/MessageBubble';
import { PracticeActionBar } from '@/components/practice/PracticeActionBar';
import { PracticeFeedback } from '@/components/practice/PracticeFeedback';
import { AttachmentModal } from '@/components/modals/AttachmentModal';
import { Modal } from '@/components/common/Modal';

const ITEM_COUNT = PRACTICE_ITEMS.length;

export function PracticeScreen() {
  const progress = useSimulationStore((s) => s.practiceProgress);
  const marks = useSimulationStore((s) => s.practiceMarks);
  const feedback = useSimulationStore((s) => s.practiceFeedback);
  const activeModal = useSimulationStore((s) => s.activeModal);
  const goToScreen = useSimulationStore((s) => s.goToScreen);
  const togglePracticeMark = useSimulationStore((s) => s.togglePracticeMark);
  const checkPracticeItem = useSimulationStore((s) => s.checkPracticeItem);
  const showPracticeHint = useSimulationStore((s) => s.showPracticeHint);
  const nextPracticeItem = useSimulationStore((s) => s.nextPracticeItem);
  const showModal = useSimulationStore((s) => s.showModal);
  const { saldi, previous } = usePracticeBalance();
  const [rulesOpen, setRulesOpen] = useState(false);

  const headingRef = useRef<HTMLHeadingElement>(null);
  const currentIndex = progress?.currentIndex;
  const lastIndex = useRef(currentIndex);
  useEffect(() => {
    if (lastIndex.current === currentIndex) return;
    lastIndex.current = currentIndex;
    window.scrollTo(0, 0);
    headingRef.current?.focus({ preventScroll: true });
  }, [currentIndex]);

  const item = progress ? getPracticeItems()[progress.currentIndex] : undefined;
  const redirect = !progress ? 'welcome' : !item ? 'practice_done' : null;
  useEffect(() => {
    if (redirect) goToScreen(redirect);
  }, [redirect, goToScreen]);
  if (!progress || !item) return null;

  const hintsShown = progress.items[item.id]?.hintsShown ?? 0;
  const final = feedback?.stage === 'correct' || feedback?.stage === 'solution';
  const attachment = item.attachment;

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-4 px-3 py-6 sm:px-6">
      <div className="flex items-center justify-between gap-3">
        <h1
          ref={headingRef}
          tabIndex={-1}
          className="text-xl font-bold text-secondary-deep focus:outline-none sm:text-2xl"
        >
          {`Oefenen · opgave ${progress.currentIndex + 1} van ${ITEM_COUNT}`}
        </h1>
        <button type="button" onClick={() => setRulesOpen(true)} className="btn btn-secondary min-h-11 px-5">
          Regels
        </button>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <div className="sm:w-2/5 sm:shrink-0">
          <MessageBubble
            sender={item.sender}
            text={item.message}
            attachmentLabel={
              attachment ? (attachment.document === 'cashSaleReceipt' ? 'Bekijk kassabon' : 'Bekijk factuur') : undefined
            }
            onOpenAttachment={
              attachment
                ? () =>
                    showModal({
                      type: 'attachment',
                      content: { filename: attachment.filename, type: 'html', htmlContent: item.attachmentHtml },
                    })
                : undefined
            }
          />
        </div>

        <div className="min-w-0 flex-1 space-y-4">
          <BalanceBoard
            key={item.id}
            title="Balans FreshBites"
            saldi={saldi}
            previous={previous}
            marks={marks}
            onToggle={final ? undefined : togglePracticeMark}
            wrong={feedback?.stage === 'per_post' ? feedback.check.wrong : undefined}
          />

          <PracticeActionBar
            marks={marks}
            final={final}
            hintsLeft={hintsShown < 2}
            onHint={showPracticeHint}
            onCheck={checkPracticeItem}
          />

          {feedback && !final && (
            <PracticeFeedback item={item} stage={feedback.stage} check={feedback.check} onNext={nextPracticeItem} />
          )}

          <div aria-live="polite" className="space-y-4">
            {item.hints.slice(0, hintsShown).map((hint, i) => (
              <p key={i} className="text-hint">
                <span className="font-semibold">{`Hint ${i + 1}: `}</span>
                {hint}
              </p>
            ))}
          </div>

          {feedback && final && (
            <PracticeFeedback item={item} stage={feedback.stage} check={feedback.check} onNext={nextPracticeItem} />
          )}
        </div>
      </div>

      <Modal isOpen={rulesOpen} onClose={() => setRulesOpen(false)} size="md">
        <div className="space-y-4 p-4 sm:p-6">
          <h2 className="text-xl font-semibold text-secondary-deep">Debet en credit.</h2>
          <RulesCard />
          <button type="button" onClick={() => setRulesOpen(false)} className="btn btn-primary min-h-11 px-6">
            Sluiten
          </button>
        </div>
      </Modal>

      {activeModal.type === 'attachment' && <AttachmentModal isOpen={true} data={activeModal.content} />}
    </main>
  );
}
