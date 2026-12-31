import { useState } from 'react';
import {
  ArrowLeft,
  Volume2,
  PlayCircle,
  CheckCircle2,
  XCircle,
  RotateCcw,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { VOCAB_ITEMS, VOCAB_QUIZ_QUESTIONS } from '../data/content';
import { speakText } from '../utils/speech';
import { SafeImage } from './Media';

type VocabTab = 'library' | 'srs' | 'quiz';

const SRS_BUTTONS: {
  rating: 'Again' | 'Hard' | 'Good' | 'Easy';
  interval: string;
  classes: string;
}[] = [
  {
    rating: 'Again',
    interval: '10m',
    classes:
      'bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container',
  },
  {
    rating: 'Hard',
    interval: '1d',
    classes:
      'bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface',
  },
  {
    rating: 'Good',
    interval: '4d',
    classes:
      'bg-light-surface-variant dark:bg-dark-surface-variant text-light-on-surface-variant dark:text-dark-on-surface-variant',
  },
  {
    rating: 'Easy',
    interval: '7d',
    classes:
      'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary',
  },
];

export function VocabularyView() {
  const { navigate, accent, teacher, srsMap, recordSrsReview, addXp } = useApp();

  const [activeTab, setActiveTab] = useState<VocabTab>('library');
  const [vIdx, setVIdx] = useState(0);

  // SRS starts on Coffee (index 1) matching Stitch design
  const [srsIdx, setSrsIdx] = useState(1);
  const [srsRevealed, setSrsRevealed] = useState(false);
  const [srsFeedback, setSrsFeedback] = useState('');

  // Quiz state
  const [quizIdx, setQuizIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [answeredCorrectly, setAnsweredCorrectly] = useState<string[]>([]);

  const item = VOCAB_ITEMS[vIdx] ?? VOCAB_ITEMS[0];
  const srsItem = VOCAB_ITEMS[srsIdx] ?? VOCAB_ITEMS[0];
  const quiz = VOCAB_QUIZ_QUESTIONS[quizIdx] ?? VOCAB_QUIZ_QUESTIONS[0];

  const dueCount = Math.max(
    0,
    VOCAB_ITEMS.filter((w) => !srsMap[w.id] || srsMap[w.id].lastRating === 'Again').length
  );

  function handleRateSrs(rating: 'Again' | 'Hard' | 'Good' | 'Easy', interval: string) {
    recordSrsReview(srsItem.id, rating, interval);
    setSrsFeedback(`Scheduled "${srsItem.word}" for review in ${interval}.`);
    setSrsRevealed(false);
    setSrsIdx((prev) => (prev + 1) % VOCAB_ITEMS.length);
  }

  function handleQuizAnswer(optIdx: number, isCorrect: boolean) {
    setSelectedOpt(optIdx);
    if (isCorrect && !answeredCorrectly.includes(quiz.id)) {
      setAnsweredCorrectly((prev) => [...prev, quiz.id]);
      addXp(15, 1);
    }
  }

  function handleNextQuiz() {
    setSelectedOpt(null);
    setQuizIdx((prev) => (prev + 1) % VOCAB_QUIZ_QUESTIONS.length);
  }

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-8 pt-4 md:pt-8 flex flex-col gap-5">
      {/* Contextual Top Header */}
      <header className="flex items-center justify-between gap-3 pb-3 border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => navigate('dashboard')}
            aria-label="Back to dashboard"
            className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors shrink-0"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          </button>
          <div className="min-w-0">
            <h1 className="font-headline font-bold text-[18px] md:text-[24px] leading-tight text-light-on-surface dark:text-dark-on-surface truncate">
              Visual Vocabulary
            </h1>
            <p className="text-[12px] md:text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
              A0–A1 Library &amp; Smart SRS
            </p>
          </div>
        </div>

        <span className="text-[12px] font-semibold tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap shrink-0">
          {dueCount} due today
        </span>
      </header>

      {/* Mode Tabs */}
      <div
        role="tablist"
        aria-label="Vocabulary modes"
        className="grid grid-cols-3 p-1 rounded-[14px] bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant gap-1 max-w-md"
      >
        {(
          [
            { id: 'library', label: 'Library' },
            { id: 'srs', label: 'Smart SRS' },
            { id: 'quiz', label: 'Quiz' },
          ] as const
        ).map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              role="tab"
              type="button"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`py-2 px-3 rounded-[10px] text-[13px] font-semibold transition-colors whitespace-nowrap ${
                active
                  ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-primary dark:text-dark-primary shadow-sm'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Panel 1: Library */}
      {activeTab === 'library' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-8 flex flex-col gap-4">
            <article className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-[20px] border border-light-outline-variant dark:border-dark-outline-variant border-b-2 overflow-hidden flex flex-col">
              <SafeImage
                src={item.img}
                alt={item.word}
                fallbackLabel={item.word}
                className="w-full h-52 md:h-64 object-cover"
              />
              <div className="p-4 md:p-6 flex flex-col gap-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-baseline gap-2.5">
                      <h2 className="font-headline font-bold text-[26px] md:text-[30px] leading-tight text-light-on-surface dark:text-dark-on-surface">
                        {item.word}
                      </h2>
                      <span className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {item.cefr} · {item.partOfSpeech}
                      </span>
                    </div>
                    <p className="font-mono text-[15px] text-light-primary dark:text-dark-primary mt-0.5">
                      {item.ipa}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => speakText(item.word, { accent, teacher, rate: 0.9 })}
                    aria-label={`Pronounce ${item.word}`}
                    className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-light-primary-container dark:hover:opacity-90 transition-colors shrink-0"
                  >
                    <Volume2 className="w-5 h-5" aria-hidden="true" />
                  </button>
                </div>

                <div className="flex items-center justify-between py-3 border-y border-light-outline-variant/70 dark:border-dark-outline-variant/70">
                  <span className="text-[13px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Arabic Meaning
                  </span>
                  <span
                    dir="rtl"
                    className="font-headline font-semibold text-[20px] text-light-on-surface dark:text-dark-on-surface"
                  >
                    {item.ar}
                  </span>
                </div>

                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Context Sentence
                    </span>
                    <button
                      type="button"
                      onClick={() => speakText(item.sent, { accent, teacher, rate: 0.9 })}
                      className="inline-flex items-center gap-1 text-[12px] font-semibold text-light-primary dark:text-dark-primary hover:underline"
                    >
                      <PlayCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Listen</span>
                    </button>
                  </div>
                  <p className="font-headline font-medium text-[17px] text-light-on-surface dark:text-dark-on-surface">
                    {item.sent}
                  </p>
                  <p
                    dir="rtl"
                    className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant"
                  >
                    {item.sentAr}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant pt-1">
                  <span className="font-medium text-light-on-surface dark:text-dark-on-surface">Related:</span>
                  {item.related.map((r, i) => (
                    <span key={r} className="inline-flex items-center gap-2">
                      <span>{r}</span>
                      {i < item.related.length - 1 && <span aria-hidden="true">·</span>}
                    </span>
                  ))}
                </div>
              </div>
            </article>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setVIdx((prev) => (prev - 1 + VOCAB_ITEMS.length) % VOCAB_ITEMS.length)}
                className="py-3 px-4 rounded-[12px] bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant text-[14px] font-semibold hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low transition-colors"
              >
                Previous Word
              </button>
              <button
                type="button"
                onClick={() => setVIdx((prev) => (prev + 1) % VOCAB_ITEMS.length)}
                className="py-3 px-4 rounded-[12px] bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[14px] font-semibold hover:bg-light-primary-container dark:hover:opacity-90 transition-colors"
              >
                Next Word
              </button>
            </div>
          </div>

          {/* Desktop Quick Word Index */}
          <aside className="hidden lg:flex lg:col-span-4 flex-col gap-2 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-[18px] border border-light-outline-variant dark:border-dark-outline-variant p-4">
            <h3 className="font-headline font-semibold text-[15px] text-light-on-surface dark:text-dark-on-surface px-1 pb-2 border-b border-light-outline-variant/60 dark:border-dark-outline-variant/60">
              Deck Words ({VOCAB_ITEMS.length})
            </h3>
            {VOCAB_ITEMS.map((w, idx) => {
              const active = idx === vIdx;
              const rec = srsMap[w.id];
              return (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => setVIdx(idx)}
                  className={`flex items-center justify-between gap-3 p-2.5 rounded-[12px] text-start transition-colors ${
                    active
                      ? 'bg-light-primary/10 dark:bg-dark-primary/15 text-light-primary dark:text-dark-primary'
                      : 'hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-[14px] truncate">{w.word}</div>
                    <div className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {w.ipa} · {w.cefr}
                    </div>
                  </div>
                  <span className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0">
                    {rec ? rec.intervalLabel : 'Due'}
                  </span>
                </button>
              );
            })}
          </aside>
        </section>
      )}

      {/* Panel 2: Smart SRS */}
      {activeTab === 'srs' && (
        <section className="max-w-xl w-full mx-auto">
          <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-[20px] border border-light-outline-variant dark:border-dark-outline-variant p-6 md:p-8 flex flex-col items-center gap-4 text-center">
            <div className="text-[12px] font-semibold text-light-primary dark:text-dark-primary">
              Spaced Repetition Queue · Card {srsIdx + 1} of {VOCAB_ITEMS.length}
            </div>

            <h2 className="font-headline font-bold text-[32px] md:text-[38px] leading-tight text-light-on-surface dark:text-dark-on-surface">
              {srsItem.word}
            </h2>
            <p className="font-mono text-[16px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {srsItem.ipa}
            </p>

            <button
              type="button"
              onClick={() => speakText(srsItem.word, { accent, teacher, rate: 0.9 })}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-light-surface-container dark:bg-dark-surface-container text-[12px] font-semibold hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors"
            >
              <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Pronounce</span>
            </button>

            <button
              type="button"
              onClick={() => setSrsRevealed((v) => !v)}
              className="px-5 py-2.5 rounded-[12px] bg-light-surface-container dark:bg-dark-surface-container text-[13px] font-semibold hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors"
            >
              {srsRevealed ? 'Hide Meaning & Example' : 'Show Meaning & Example'}
            </button>

            {srsRevealed && (
              <div className="w-full flex flex-col gap-2 pt-4 border-t border-light-outline-variant/70 dark:border-dark-outline-variant/70">
                <p
                  dir="rtl"
                  className="font-headline font-semibold text-[22px] text-light-primary dark:text-dark-primary"
                >
                  {srsItem.ar}
                </p>
                <p className="text-[15px] text-light-on-surface dark:text-dark-on-surface">
                  {srsItem.sent}
                </p>
                <p
                  dir="rtl"
                  className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant"
                >
                  {srsItem.sentAr}
                </p>
              </div>
            )}

            <div className="w-full grid grid-cols-4 gap-2 pt-2">
              {SRS_BUTTONS.map((btn) => (
                <button
                  key={btn.rating}
                  type="button"
                  onClick={() => handleRateSrs(btn.rating, btn.interval)}
                  className={`py-2.5 px-2 rounded-[10px] text-[12px] font-semibold flex flex-col items-center gap-0.5 hover:opacity-90 transition-opacity ${btn.classes}`}
                >
                  <span>{btn.rating}</span>
                  <span className="text-[11px] opacity-80 font-mono">{btn.interval}</span>
                </button>
              ))}
            </div>

            {srsFeedback && (
              <p className="text-[13px] font-semibold text-light-primary dark:text-dark-primary">
                {srsFeedback}
              </p>
            )}
          </div>
        </section>
      )}

      {/* Panel 3: Interactive Quiz */}
      {activeTab === 'quiz' && (
        <section className="max-w-xl w-full mx-auto">
          <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-[20px] border border-light-outline-variant dark:border-dark-outline-variant p-5 md:p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[13px] font-semibold text-light-primary dark:text-dark-primary">
                Listen &amp; Identify · Question {quizIdx + 1} of {VOCAB_QUIZ_QUESTIONS.length}
              </span>
              <button
                type="button"
                onClick={() => speakText(quiz.promptWord, { accent, teacher, rate: 0.85 })}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[12px] font-semibold hover:bg-light-primary-container dark:hover:opacity-90 transition-colors whitespace-nowrap"
              >
                <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Play Audio</span>
              </button>
            </div>

            <p className="font-headline font-semibold text-[18px] text-light-on-surface dark:text-dark-on-surface">
              {quiz.question}
            </p>

            <div className="flex flex-col gap-2.5">
              {quiz.options.map((opt, idx) => {
                const picked = selectedOpt === idx;
                const stateClass = picked
                  ? opt.isCorrect
                    ? 'border-success bg-success/10 text-success'
                    : 'border-light-error bg-light-error-container/50 dark:bg-dark-error-container/40 text-light-error dark:text-dark-error'
                  : 'border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface';

                return (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => handleQuizAnswer(idx, opt.isCorrect)}
                    className={`p-3.5 rounded-[12px] border text-start font-semibold text-[15px] flex items-center justify-between gap-2 transition-colors ${stateClass}`}
                  >
                    <span>
                      {opt.label}{' '}
                      <span className="font-mono text-[13px] font-normal opacity-80">
                        ({opt.ipa})
                      </span>
                    </span>
                    {picked &&
                      (opt.isCorrect ? (
                        <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
                      ) : (
                        <XCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
                      ))}
                  </button>
                );
              })}
            </div>

            {selectedOpt !== null && (
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60">
                <p
                  className={`text-[13px] font-semibold ${
                    quiz.options[selectedOpt]?.isCorrect
                      ? 'text-success'
                      : 'text-light-error dark:text-dark-error'
                  }`}
                >
                  {quiz.options[selectedOpt]?.isCorrect
                    ? 'Correct! +15 XP earned.'
                    : 'Not quite — listen again and try once more.'}
                </p>
                <button
                  type="button"
                  onClick={handleNextQuiz}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[10px] bg-light-surface-container dark:bg-dark-surface-container text-[13px] font-semibold hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Next Question</span>
                </button>
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
