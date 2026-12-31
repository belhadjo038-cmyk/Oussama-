import { useEffect, useState } from 'react';
import {
  HelpCircle,
  ShieldCheck,
  Award,
  Volume2,
  Plus,
  Check,
  RotateCcw,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  PLACEMENT_QUESTIONS,
  SUBSCRIPTION_PLANS,
  TEACHERS,
  type AdminTabId,
  type CefrLevel,
} from '../data/content';
import { speakText } from '../utils/speech';
import { SafeImage } from './Media';

export function AdminConsoleView() {
  const {
    adminInitialTab,
    accent,
    teacher,
    cefrLevel,
    setCefrLevel,
    adminUnits,
    toggleAdminUnitPublished,
    addAdminUnit,
    currentPlan,
    selectPlan,
    navigate,
  } = useApp();

  const [activeTab, setActiveTab] = useState<AdminTabId>(adminInitialTab);

  // Placement diagnostic state
  const [qIdx, setQIdx] = useState(0);
  const [answers, setAnswers] = useState<{ qId: string; isCorrect: boolean; target: CefrLevel }[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Admin add unit form
  const [showAddForm, setShowAddForm] = useState(false);
  const [newUnitTitle, setNewUnitTitle] = useState('');
  const [newUnitLevel, setNewUnitLevel] = useState<CefrLevel>('A1');
  const [newUnitMeta, setNewUnitMeta] = useState('');

  useEffect(() => {
    setActiveTab(adminInitialTab);
  }, [adminInitialTab]);

  const currentQ = PLACEMENT_QUESTIONS[qIdx] ?? PLACEMENT_QUESTIONS[0];
  const isComplete = answers.length === PLACEMENT_QUESTIONS.length;
  const correctCount = answers.filter((a) => a.isCorrect).length;
  const recommendedLevel: CefrLevel =
    correctCount === 3 ? 'A2' : correctCount >= 1 ? 'A1' : 'A0';

  function handleAnswerPlacement(opt: { text: string; isCorrect: boolean; targetLevel: CefrLevel }) {
    setFeedback(
      opt.isCorrect
        ? `Correct ("${opt.text}"). Estimated placement step: ${opt.targetLevel} (Internal Diagnostic).`
        : `Recorded ("${opt.text}"). Estimated placement step: ${opt.targetLevel} (Internal Diagnostic).`
    );
    setAnswers((prev) => {
      const filtered = prev.filter((a) => a.qId !== currentQ.id);
      return [...filtered, { qId: currentQ.id, isCorrect: opt.isCorrect, target: opt.targetLevel }];
    });
  }

  function handleNextQuestion() {
    setFeedback(null);
    if (qIdx < PLACEMENT_QUESTIONS.length - 1) {
      setQIdx((prev) => prev + 1);
    }
  }

  function handleResetPlacement() {
    setQIdx(0);
    setAnswers([]);
    setFeedback(null);
  }

  function handleCreateUnit(e: React.FormEvent) {
    e.preventDefault();
    if (!newUnitTitle.trim()) return;
    addAdminUnit(newUnitTitle, newUnitLevel, newUnitMeta);
    setNewUnitTitle('');
    setNewUnitMeta('');
    setShowAddForm(false);
  }

  const publishedCount = 98 + adminUnits.filter((u) => u.published).length;

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-8 pt-4 md:pt-8 flex flex-col gap-6">
      {/* Sub-Navigation Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div
          role="tablist"
          aria-label="Console sections"
          className="flex flex-wrap items-center gap-1.5"
        >
          {(
            [
              { id: 'placement', label: 'Placement Assessment', icon: HelpCircle },
              { id: 'admin', label: 'Content & Teachers', icon: ShieldCheck },
              { id: 'plans', label: 'Subscriptions', icon: Award },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-[12px] text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low hover:text-light-on-surface dark:hover:text-dark-on-surface'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => navigate('dashboard')}
          className="hidden sm:inline-flex items-center text-[13px] font-semibold text-light-primary dark:text-dark-primary hover:underline whitespace-nowrap shrink-0"
        >
          Learner Dashboard
        </button>
      </div>

      {/* Section 1: Placement Assessment */}
      {activeTab === 'placement' && (
        <section className="flex flex-col gap-5">
          <header className="flex flex-wrap items-baseline justify-between gap-3">
            <div>
              <h1 className="font-headline font-bold text-[26px] md:text-[32px] leading-tight text-light-on-surface dark:text-dark-on-surface">
                CEFR Placement Assessment
              </h1>
              <p className="text-[14px] md:text-[15px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                Adaptive diagnostic for A0–C2 placement. Internal assessment only — not an official CEFR certificate.
              </p>
            </div>
            <span className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">
              Internal Diagnostic · Current: {cefrLevel}
            </span>
          </header>

          <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-[20px] border border-light-outline-variant dark:border-dark-outline-variant p-5 md:p-6 flex flex-col gap-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-[13px] font-semibold text-light-primary dark:text-dark-primary">
                Question {qIdx + 1} of {PLACEMENT_QUESTIONS.length} · {currentQ.label}
              </span>

              <button
                type="button"
                onClick={() =>
                  speakText(currentQ.audioPrompt, { accent, teacher, rate: 0.9 })
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[12px] font-semibold hover:bg-light-primary-container dark:hover:opacity-90 transition-colors whitespace-nowrap"
              >
                <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Listen to Prompt</span>
              </button>
            </div>

            <p className="font-headline font-semibold text-[18px] md:text-[21px] text-light-on-surface dark:text-dark-on-surface">
              {currentQ.prompt}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {currentQ.options.map((opt) => (
                <button
                  key={opt.text}
                  type="button"
                  onClick={() => handleAnswerPlacement(opt)}
                  className="p-3.5 rounded-[12px] border border-light-outline-variant dark:border-dark-outline-variant text-[15px] font-semibold text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low transition-colors"
                >
                  {opt.text}
                </button>
              ))}
            </div>

            {feedback && (
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60">
                <p className="text-[14px] font-semibold text-light-primary dark:text-dark-primary">
                  {feedback}
                </p>
                {qIdx < PLACEMENT_QUESTIONS.length - 1 && (
                  <button
                    type="button"
                    onClick={handleNextQuestion}
                    className="px-4 py-2 rounded-[10px] bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[13px] font-semibold whitespace-nowrap"
                  >
                    Next Question
                  </button>
                )}
              </div>
            )}

            {isComplete && (
              <div className="rounded-[14px] bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-4 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="font-headline font-semibold text-[16px] text-light-on-surface dark:text-dark-on-surface">
                    Diagnostic Complete — Recommended Level: {recommendedLevel}
                  </h3>
                  <p className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums mt-0.5">
                    Score: {correctCount} / {PLACEMENT_QUESTIONS.length} correct · Internal estimate only
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleResetPlacement}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[10px] border border-light-outline-variant dark:border-dark-outline-variant text-[13px] font-semibold hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors whitespace-nowrap"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Retake</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCefrLevel(recommendedLevel);
                      navigate('dashboard');
                    }}
                    className="px-4 py-2 rounded-[10px] bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[13px] font-semibold hover:bg-light-primary-container dark:hover:opacity-90 transition-colors whitespace-nowrap"
                  >
                    Apply {recommendedLevel} to Profile
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Section 2: Admin Content & Teachers */}
      {activeTab === 'admin' && (
        <section className="flex flex-col gap-5">
          <header className="flex flex-wrap items-baseline justify-between gap-3">
            <div>
              <h1 className="font-headline font-bold text-[26px] md:text-[32px] leading-tight text-light-on-surface dark:text-dark-on-surface">
                Content &amp; Teacher Management
              </h1>
              <p className="text-[14px] md:text-[15px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                Role-based curriculum editor for CEFR levels, lessons, and neural TTS voices.
              </p>
            </div>
            <span className="text-[12px] font-semibold text-light-primary dark:text-dark-primary whitespace-nowrap">
              Role: Super Admin
            </span>
          </header>

          {/* KPI Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-[18px] border border-light-outline-variant dark:border-dark-outline-variant p-5">
              <span className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Published Lessons
              </span>
              <p className="font-headline font-bold text-[32px] tabular-nums text-light-on-surface dark:text-dark-on-surface mt-1 leading-none">
                {publishedCount}
              </p>
              <span className="text-[13px] text-light-primary dark:text-dark-primary mt-1.5 block">
                A0 &amp; A1 MVP Target
              </span>
            </div>

            <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-[18px] border border-light-outline-variant dark:border-dark-outline-variant p-5">
              <span className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Vocabulary Entries
              </span>
              <p className="font-headline font-bold text-[32px] tabular-nums text-light-on-surface dark:text-dark-on-surface mt-1 leading-none">
                2,000
              </p>
              <span className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1.5 block">
                With IPA &amp; Arabic
              </span>
            </div>

            <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-[18px] border border-light-outline-variant dark:border-dark-outline-variant p-5">
              <span className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Active AI Teachers
              </span>
              <p className="font-headline font-bold text-[32px] tabular-nums text-light-on-surface dark:text-dark-on-surface mt-1 leading-none">
                2
              </p>
              <span className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1.5 block">
                Emma (US/UK) &amp; James (UK/US)
              </span>
            </div>
          </div>

          {/* Curriculum Units Editor */}
          <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-[18px] border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-headline font-semibold text-[18px] text-light-on-surface dark:text-dark-on-surface">
                Curriculum Units
              </h2>
              <button
                type="button"
                onClick={() => setShowAddForm((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-light-surface-container dark:bg-dark-surface-container text-[12px] font-semibold text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add Unit</span>
              </button>
            </div>

            {showAddForm && (
              <form
                onSubmit={handleCreateUnit}
                className="rounded-[12px] bg-light-surface-container-low dark:bg-dark-surface-container-low p-3.5 grid grid-cols-1 md:grid-cols-12 gap-2.5"
              >
                <input
                  type="text"
                  value={newUnitTitle}
                  onChange={(e) => setNewUnitTitle(e.target.value)}
                  placeholder="Unit title (e.g. A2 Unit 1 — Airport Check-In)"
                  required
                  className="md:col-span-5 rounded-[10px] border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest px-3 py-2 text-[13px]"
                />
                <select
                  value={newUnitLevel}
                  onChange={(e) => setNewUnitLevel(e.target.value as CefrLevel)}
                  aria-label="Unit CEFR level"
                  className="md:col-span-2 rounded-[10px] border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest px-3 py-2 text-[13px]"
                >
                  {(['A0', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as CefrLevel[]).map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={newUnitMeta}
                  onChange={(e) => setNewUnitMeta(e.target.value)}
                  placeholder="Details (e.g. 10 sentences · Audio pending)"
                  className="md:col-span-3 rounded-[10px] border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest px-3 py-2 text-[13px]"
                />
                <button
                  type="submit"
                  className="md:col-span-2 rounded-[10px] bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[13px] font-semibold px-3 py-2 whitespace-nowrap"
                >
                  Save Draft
                </button>
              </form>
            )}

            <div className="divide-y divide-light-outline-variant/70 dark:divide-dark-outline-variant/70">
              {adminUnits.map((unit) => (
                <div
                  key={unit.id}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-[15px] text-light-on-surface dark:text-dark-on-surface truncate">
                      {unit.title}
                    </div>
                    <p className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                      {unit.level} · {unit.meta}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleAdminUnitPublished(unit.id)}
                    className={`px-3.5 py-1.5 rounded-full text-[12px] font-semibold transition-colors shrink-0 whitespace-nowrap ${
                      unit.published
                        ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                        : 'bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant border border-light-outline-variant dark:border-dark-outline-variant'
                    }`}
                  >
                    {unit.published ? 'Published' : 'Draft'}
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* AI Teachers Preview */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(['emma', 'james'] as const).map((tid) => {
              const tp = TEACHERS[tid];
              return (
                <div
                  key={tid}
                  className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-[18px] border border-light-outline-variant dark:border-dark-outline-variant p-4 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <SafeImage
                      src={tp.avatar}
                      alt={tp.name}
                      className="w-12 h-12 rounded-full object-cover object-top shrink-0"
                    />
                    <div className="min-w-0">
                      <h3 className="font-headline font-semibold text-[16px] text-light-on-surface dark:text-dark-on-surface">
                        {tp.accentNote}
                      </h3>
                      <p className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                        {tp.subtitle}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      speakText(tp.greeting, {
                        accent: tp.defaultAccent,
                        teacher: tid,
                        rate: 0.95,
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-light-surface-container dark:bg-dark-surface-container text-[12px] font-semibold hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors shrink-0 whitespace-nowrap"
                  >
                    <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Preview</span>
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Section 3: Subscription Plans */}
      {activeTab === 'plans' && (
        <section className="flex flex-col gap-5">
          <header>
            <h1 className="font-headline font-bold text-[26px] md:text-[32px] leading-tight text-light-on-surface dark:text-dark-on-surface">
              Subscription Plans
            </h1>
            <p className="text-[14px] md:text-[15px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
              Ad-free educational access across Free, Premium, and Family tiers.
            </p>
          </header>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
            {SUBSCRIPTION_PLANS.map((plan) => {
              const isCurrent = currentPlan === plan.id;
              const isPrimary = plan.accent === 'primary';
              const isSecondary = plan.accent === 'secondary';

              return (
                <article
                  key={plan.id}
                  className={`bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-[20px] p-5 md:p-6 flex flex-col justify-between gap-6 ${
                    isPrimary
                      ? 'border-2 border-light-primary dark:border-dark-primary'
                      : 'border border-light-outline-variant dark:border-dark-outline-variant'
                  }`}
                >
                  <div className="flex flex-col gap-2">
                    <span
                      className={`text-[12px] font-semibold ${
                        isPrimary
                          ? 'text-light-primary dark:text-dark-primary'
                          : isSecondary
                          ? 'text-light-secondary dark:text-dark-secondary'
                          : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                      }`}
                    >
                      {plan.name}
                    </span>

                    <div className="flex items-baseline gap-1">
                      <h2 className="font-headline font-bold text-[28px] tabular-nums text-light-on-surface dark:text-dark-on-surface">
                        {plan.price}
                      </h2>
                      <span className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {plan.period}
                      </span>
                    </div>

                    <ul className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant flex flex-col gap-2 mt-3">
                      {plan.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2">
                          <Check className="w-4 h-4 text-light-primary dark:text-dark-primary shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => selectPlan(plan.id)}
                    className={`w-full py-2.5 px-4 rounded-[12px] text-[14px] font-semibold transition-colors whitespace-nowrap ${
                      isCurrent
                        ? 'border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface'
                        : isPrimary
                        ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-light-primary-container dark:hover:opacity-90'
                        : 'border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low'
                    }`}
                  >
                    {isCurrent ? 'Current Plan' : plan.cta}
                  </button>
                </article>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
