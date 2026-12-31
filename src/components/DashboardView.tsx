import { useState } from 'react';
import {
  Flame,
  Zap,
  Award,
  Globe,
  Volume2,
  PlayCircle,
  CheckCircle2,
  Play,
  Lock,
  Mic,
  Image as ImageIcon,
  BookOpen,
  MessageSquare,
  ArrowRight,
  Check,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  CEFR_ORDER,
  CEFR_STAGES,
  DAILY_MISSIONS,
  I18N,
  SHADOWING_UNITS,
  TEACHERS,
  VOCAB_ITEMS,
  type CefrLevel,
} from '../data/content';
import { speakText } from '../utils/speech';
import { SafeImage } from './Media';

type DashTab = 'modules' | 'lessons' | 'missions';

export function DashboardView() {
  const {
    lang,
    teacher,
    setTeacher,
    accent,
    toggleAccent,
    xp,
    streakDays,
    cefrLevel,
    dailyMinutes,
    shadowedCount,
    srsReviewedCount,
    claimedMissions,
    claimMission,
    navigate,
  } = useApp();

  const t = I18N[lang];
  const activeTeacher = TEACHERS[teacher];
  const [selectedStage, setSelectedStage] = useState<CefrLevel>(cefrLevel);
  const [activeTab, setActiveTab] = useState<DashTab>('modules');
  const [speakingGreeting, setSpeakingGreeting] = useState(false);

  const currentStageIndex = CEFR_ORDER.indexOf(cefrLevel);
  const goalPct = Math.min(100, Math.round((dailyMinutes / 15) * 100));
  const vocabOfDay = VOCAB_ITEMS[0]; // Apple

  const selectedStageInfo =
    CEFR_STAGES.find((s) => s.level === selectedStage) ?? CEFR_STAGES[1];

  const handleListenGreeting = () => {
    speakText(activeTeacher.greeting, {
      accent,
      teacher,
      rate: 0.95,
      onStart: () => setSpeakingGreeting(true),
      onEnd: () => setSpeakingGreeting(false),
    });
  };

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-8 pt-4 md:pt-8 flex flex-col gap-5 md:gap-6">
      {/* Page Intro Row (Desktop) */}
      <div className="hidden md:flex items-baseline justify-between gap-4">
        <div>
          <h1 className="font-headline font-bold text-[28px] tracking-tight text-light-on-surface dark:text-dark-on-surface">
            {t.nav_home_full}
          </h1>
          <p className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
            {t.tagline}
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('admin', { adminTab: 'placement' })}
          className="text-[13px] font-semibold text-light-primary dark:text-dark-primary hover:underline whitespace-nowrap shrink-0"
        >
          {t.placement_test}
        </button>
      </div>

      {/* Top 3 Progress Stats Bar */}
      <section aria-label="Daily progress stats" className="grid grid-cols-3 gap-2.5 md:gap-4">
        <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-[16px] border border-light-outline-variant dark:border-dark-outline-variant p-3 md:p-4 flex items-center gap-2.5 md:gap-3.5">
          <div className="w-9 h-9 md:w-10 md:h-10 rounded-[12px] bg-light-secondary/10 dark:bg-dark-secondary/15 flex items-center justify-center shrink-0">
            <Flame className="w-5 h-5 text-light-secondary dark:text-dark-secondary fill-current" aria-hidden="true" />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-headline font-bold text-[18px] md:text-[22px] leading-tight tabular-nums text-light-on-surface dark:text-dark-on-surface">
              {streakDays}d
            </span>
            <span className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
              {t.streak}
            </span>
          </div>
        </div>

        <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-[16px] border border-light-outline-variant dark:border-dark-outline-variant p-3 md:p-4 flex items-center gap-2.5 md:gap-3.5">
          <div className="w-9 h-9 md:w-10 md:h-10 rounded-[12px] bg-accent-gold/15 flex items-center justify-center shrink-0">
            <Zap className="w-5 h-5 text-accent-gold fill-current" aria-hidden="true" />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-headline font-bold text-[18px] md:text-[22px] leading-tight tabular-nums text-light-on-surface dark:text-dark-on-surface">
              {xp}
            </span>
            <span className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              XP
            </span>
          </div>
        </div>

        <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-[16px] border border-light-outline-variant dark:border-dark-outline-variant p-3 md:p-4 flex items-center gap-2.5 md:gap-3.5">
          <div className="w-9 h-9 md:w-10 md:h-10 rounded-[12px] bg-light-primary/10 dark:bg-dark-primary/15 flex items-center justify-center shrink-0">
            <Award className="w-5 h-5 text-light-primary dark:text-dark-primary" aria-hidden="true" />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-headline font-bold text-[18px] md:text-[22px] leading-tight tabular-nums text-light-on-surface dark:text-dark-on-surface">
              {cefrLevel}
            </span>
            <span className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
              {t.level}
            </span>
          </div>
        </div>
      </section>

      {/* Hero Split on Desktop: Teacher Card + CEFR Path & Vocab of the Day */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Personalized Welcome & Teacher Selector */}
        <section className="lg:col-span-7 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-[20px] border border-light-outline-variant dark:border-dark-outline-variant border-b-2 p-4 md:p-6 flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3.5 md:gap-4">
              <SafeImage
                src={activeTeacher.avatar}
                alt={`Teacher ${activeTeacher.name} portrait`}
                fallbackLabel={activeTeacher.name}
                className="w-14 h-14 md:w-16 md:h-16 rounded-full object-cover object-top border-2 border-light-primary dark:border-dark-primary shrink-0"
              />
              <div className="flex flex-col min-w-0">
                <span className="text-[12px] font-semibold text-light-primary dark:text-dark-primary">
                  {t.active_teacher}
                </span>
                <h2 className="font-headline font-bold text-[20px] md:text-[22px] leading-snug text-light-on-surface dark:text-dark-on-surface">
                  {t.welcome_with} {activeTeacher.name}
                </h2>
                <p className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {activeTeacher.subtitle}
                </p>
              </div>
            </div>

            {/* Switch Teacher & Accent Controls */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-light-outline-variant/70 dark:border-dark-outline-variant/70">
              <div className="flex items-center gap-1.5" role="group" aria-label="Select teacher">
                {(['emma', 'james'] as const).map((tid) => {
                  const active = teacher === tid;
                  return (
                    <button
                      key={tid}
                      type="button"
                      onClick={() => setTeacher(tid)}
                      className={`px-3.5 py-1.5 rounded-full text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                          : 'bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                      }`}
                    >
                      {TEACHERS[tid].name}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={toggleAccent}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-semibold bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors whitespace-nowrap shrink-0"
                >
                  <Globe className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{accent === 'US' ? t.us_english : t.uk_english}</span>
                </button>
                <button
                  type="button"
                  onClick={handleListenGreeting}
                  aria-label="Listen to teacher greeting"
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    speakingGreeting
                      ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                      : 'bg-light-surface-variant dark:bg-dark-surface-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:opacity-90'
                  }`}
                >
                  <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.listen}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Daily Goal Progress & Primary CTA */}
          <div className="flex flex-col gap-3 pt-1">
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-[13px]">
                <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {t.daily_goal}: <strong className="font-semibold text-light-on-surface dark:text-dark-on-surface tabular-nums">{dailyMinutes} / 15</strong> {t.min}
                </span>
                <span className="font-mono font-medium text-[13px] tabular-nums text-light-primary dark:text-dark-primary">
                  {goalPct}%
                </span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-light-surface-container dark:bg-dark-surface-container overflow-hidden">
                <div
                  className="h-full rounded-full bg-light-primary dark:bg-dark-primary transition-transform duration-300 origin-left"
                  style={{ width: `${goalPct}%` }}
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate('shadowing', { unitId: 'a1-1' })}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-[14px] bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-semibold text-[15px] hover:bg-light-primary-container dark:hover:opacity-90 transition-colors whitespace-nowrap"
            >
              <PlayCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span className="truncate">{t.continue_learning}</span>
            </button>
          </div>
        </section>

        {/* Right Side on Desktop: Vocabulary of the Day */}
        <article className="lg:col-span-5 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-[20px] border border-light-outline-variant dark:border-dark-outline-variant p-4 md:p-5 flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[12px] font-semibold text-light-primary dark:text-dark-primary">
                {t.vocab_of_day}
              </span>
              <span className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {vocabOfDay.cefr} · {vocabOfDay.partOfSpeech}
              </span>
            </div>

            <div className="flex items-center gap-3.5">
              <SafeImage
                src={vocabOfDay.img}
                alt="Fresh red apple"
                fallbackLabel={vocabOfDay.word}
                className="w-20 h-20 md:w-24 md:h-24 rounded-[14px] object-cover border border-light-outline-variant dark:border-dark-outline-variant shrink-0"
              />
              <div className="flex-1 min-w-0">
                <h3 className="font-headline font-bold text-[22px] text-light-on-surface dark:text-dark-on-surface leading-tight">
                  {vocabOfDay.word}
                </h3>
                <p className="font-mono text-[13px] text-light-primary dark:text-dark-primary mt-0.5">
                  {vocabOfDay.ipa}
                </p>
                <p className="text-[14px] font-semibold text-light-on-surface dark:text-dark-on-surface mt-1" dir="rtl">
                  {vocabOfDay.ar}
                </p>
              </div>
            </div>

            <div className="pt-2 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60">
              <p className="text-[14px] text-light-on-surface dark:text-dark-on-surface">
                {vocabOfDay.sent}
              </p>
              <p className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5" dir="rtl">
                {vocabOfDay.sentAr}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => speakText(vocabOfDay.sent, { accent, teacher, rate: 0.9 })}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-[12px] bg-light-primary/10 dark:bg-dark-primary/15 text-light-primary dark:text-dark-primary font-semibold text-[13px] hover:bg-light-primary/15 transition-colors whitespace-nowrap"
            >
              <Volume2 className="w-4 h-4" aria-hidden="true" />
              <span>{t.listen}</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('vocabulary')}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-[12px] bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-semibold text-[13px] hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors whitespace-nowrap"
            >
              <span>{t.nav_vocab}</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </article>
      </div>

      {/* CEFR Progression Strip (A0 to C2) */}
      <section aria-label="CEFR Stages" className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-[18px] border border-light-outline-variant dark:border-dark-outline-variant p-4 md:p-5">
        <div className="flex items-center justify-between gap-3 mb-3">
          <h2 className="font-headline font-semibold text-[17px] md:text-[18px] text-light-on-surface dark:text-dark-on-surface">
            {t.cefr_path}
          </h2>
          <button
            type="button"
            onClick={() => navigate('admin', { adminTab: 'placement' })}
            className="text-[13px] font-semibold text-light-primary dark:text-dark-primary hover:underline whitespace-nowrap shrink-0"
          >
            {t.placement_test}
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1.5 md:gap-2.5">
          {CEFR_ORDER.map((lvl, idx) => {
            const isCompleted = idx < currentStageIndex;
            const isCurrent = idx === currentStageIndex;
            const isSelected = selectedStage === lvl;

            let toneClasses =
              'bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant';
            if (isCompleted) {
              toneClasses =
                'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary';
            } else if (isCurrent) {
              toneClasses =
                'bg-light-primary-container text-light-on-primary-container border-2 border-light-primary dark:border-dark-primary';
            }

            return (
              <button
                key={lvl}
                type="button"
                onClick={() => setSelectedStage(lvl)}
                aria-pressed={isSelected}
                className={`py-2 md:py-2.5 rounded-[12px] text-[12px] md:text-[13px] font-semibold flex flex-col items-center justify-center gap-1 transition-transform duration-150 hover:scale-[1.02] ${toneClasses} ${
                  isSelected && !isCurrent ? 'ring-2 ring-light-primary/40 dark:ring-dark-primary/40' : ''
                }`}
              >
                <span className="tabular-nums">{lvl}</span>
                {isCompleted ? (
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                ) : isCurrent ? (
                  <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                ) : (
                  <Lock className="w-3 h-3 opacity-75" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>

        <p className="mt-3 text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {selectedStageInfo.description}
        </p>
      </section>

      {/* Tabbed Module Switcher (Explore / A0–A1 Units / Missions) */}
      <section className="flex flex-col gap-3.5">
        <div
          role="tablist"
          aria-label="Dashboard sections"
          className="grid grid-cols-3 p-1 rounded-[14px] bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant gap-1 max-w-lg"
        >
          {(
            [
              { id: 'modules', label: t.tab_modules },
              { id: 'lessons', label: t.tab_lessons },
              { id: 'missions', label: t.tab_missions },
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

        {/* Panel 1: Explore Modules */}
        {activeTab === 'modules' && (
          <div role="tabpanel" className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
            <button
              type="button"
              onClick={() => navigate('shadowing', { unitId: 'a1-1' })}
              className="text-start bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-[18px] border border-light-outline-variant dark:border-dark-outline-variant border-b-2 p-4 flex flex-col gap-2.5 hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low transition-colors"
            >
              <Mic className="w-6 h-6 text-light-primary dark:text-dark-primary" aria-hidden="true" />
              <div>
                <h3 className="font-headline font-semibold text-[15px] text-light-on-surface dark:text-dark-on-surface">
                  {t.mod_shadowing}
                </h3>
                <p className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                  {t.mod_shadowing_desc}
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => navigate('vocabulary')}
              className="text-start bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-[18px] border border-light-outline-variant dark:border-dark-outline-variant border-b-2 p-4 flex flex-col gap-2.5 hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low transition-colors"
            >
              <ImageIcon className="w-6 h-6 text-accent-gold" aria-hidden="true" />
              <div>
                <h3 className="font-headline font-semibold text-[15px] text-light-on-surface dark:text-dark-on-surface">
                  {t.mod_vocab}
                </h3>
                <p className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                  {t.mod_vocab_desc}
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => navigate('stories', { storiesTab: 'stories' })}
              className="text-start bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-[18px] border border-light-outline-variant dark:border-dark-outline-variant border-b-2 p-4 flex flex-col gap-2.5 hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low transition-colors"
            >
              <BookOpen className="w-6 h-6 text-light-tertiary dark:text-dark-tertiary" aria-hidden="true" />
              <div>
                <h3 className="font-headline font-semibold text-[15px] text-light-on-surface dark:text-dark-on-surface">
                  {t.mod_stories}
                </h3>
                <p className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                  {t.mod_stories_desc}
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => navigate('stories', { storiesTab: 'chat' })}
              className="text-start bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-[18px] border border-light-outline-variant dark:border-dark-outline-variant border-b-2 p-4 flex flex-col gap-2.5 hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low transition-colors"
            >
              <MessageSquare className="w-6 h-6 text-light-secondary dark:text-dark-secondary" aria-hidden="true" />
              <div>
                <h3 className="font-headline font-semibold text-[15px] text-light-on-surface dark:text-dark-on-surface">
                  {t.mod_ai}
                </h3>
                <p className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                  {t.mod_ai_desc}
                </p>
              </div>
            </button>
          </div>
        )}

        {/* Panel 2: A0-A1 Units */}
        {activeTab === 'lessons' && (
          <div role="tabpanel" className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {SHADOWING_UNITS.map((unit) => (
              <button
                key={unit.id}
                type="button"
                onClick={() => navigate('shadowing', { unitId: unit.id })}
                className="text-start bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-[16px] border border-light-outline-variant dark:border-dark-outline-variant p-4 flex items-center justify-between gap-3 hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low transition-colors"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant mb-1">
                    <span className="font-semibold text-light-primary dark:text-dark-primary">
                      {unit.level}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{unit.status}</span>
                  </div>
                  <h4 className="font-headline font-semibold text-[15px] text-light-on-surface dark:text-dark-on-surface leading-snug">
                    {unit.title}
                  </h4>
                  <p className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                    {unit.summary}
                  </p>
                </div>
                {unit.status === 'Completed' ? (
                  <CheckCircle2 className="w-5 h-5 text-success shrink-0" aria-hidden="true" />
                ) : unit.status === 'In progress' ? (
                  <PlayCircle className="w-5 h-5 text-light-primary dark:text-dark-primary shrink-0" aria-hidden="true" />
                ) : (
                  <ArrowRight className="w-5 h-5 text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0" aria-hidden="true" />
                )}
              </button>
            ))}
          </div>
        )}

        {/* Panel 3: Daily Missions */}
        {activeTab === 'missions' && (
          <div role="tabpanel" className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {DAILY_MISSIONS.map((m) => {
              const progress = m.id === 'shadow_5' ? shadowedCount : srsReviewedCount;
              const done = progress >= m.target;
              const claimed = claimedMissions.includes(m.id);

              return (
                <div
                  key={m.id}
                  className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-[16px] border border-light-outline-variant dark:border-dark-outline-variant p-4 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <h4 className="font-headline font-semibold text-[15px] text-light-on-surface dark:text-dark-on-surface">
                      {m.title}
                    </h4>
                    <p className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums mt-0.5">
                      {Math.min(progress, m.target)} / {m.target} · {m.description}
                    </p>
                  </div>

                  {claimed ? (
                    <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-success shrink-0 whitespace-nowrap">
                      <Check className="w-4 h-4" aria-hidden="true" />
                      Claimed
                    </span>
                  ) : done ? (
                    <button
                      type="button"
                      onClick={() => claimMission(m.id, m.xp)}
                      className="px-3.5 py-1.5 rounded-full bg-accent-gold text-on-accent-gold text-[12px] font-semibold tabular-nums hover:opacity-90 transition-opacity shrink-0 whitespace-nowrap"
                    >
                      Claim +{m.xp} XP
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        navigate(m.id === 'shadow_5' ? 'shadowing' : 'vocabulary')
                      }
                      className="px-3 py-1.5 rounded-full bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface text-[12px] font-semibold tabular-nums shrink-0 whitespace-nowrap"
                    >
                      +{m.xp} XP
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
