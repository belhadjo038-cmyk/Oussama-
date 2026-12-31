import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Subtitles,
  Languages,
  SkipBack,
  SkipForward,
  Repeat1,
  Play,
  Square,
  Timer,
  Mic,
  Headphones,
  Info,
  Volume2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  PLAYBACK_SPEEDS,
  SHADOWING_STAGES,
  SHADOWING_UNITS,
  TEACHERS,
} from '../data/content';
import { speakText, stopSpeaking } from '../utils/speech';
import { SafeImage } from './Media';

const BAR_HEIGHTS = [12, 24, 16, 28, 20, 14, 26, 18, 24, 16, 22, 12];

export function ShadowingView() {
  const {
    activeUnitId,
    navigate,
    teacher,
    setTeacher,
    accent,
    toggleAccent,
    incrementShadowed,
  } = useApp();

  const unit =
    SHADOWING_UNITS.find((u) => u.id === activeUnitId) ?? SHADOWING_UNITS[1];
  const activeTeacher = TEACHERS[teacher];

  const [sentenceIdx, setSentenceIdx] = useState(0);
  const [stageNum, setStageNum] = useState(1);
  const [speed, setSpeed] = useState(1.0);
  const [showSubtitles, setShowSubtitles] = useState(true);
  const [showArabic, setShowArabic] = useState(true);
  const [loopEnabled, setLoopEnabled] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeWordIdx, setActiveWordIdx] = useState<number | null>(null);
  const [guidedPhase, setGuidedPhase] = useState<'idle' | 'listening' | 'repeat'>('idle');
  const [repeatCountdown, setRepeatCountdown] = useState(0);

  // Local Voice Recording
  const [isRecording, setIsRecording] = useState(false);
  const [recordError, setRecordError] = useState<string | null>(null);
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const loopTimerRef = useRef<number | null>(null);
  const countdownTimerRef = useRef<number | null>(null);
  const loopRef = useRef(loopEnabled);

  useEffect(() => {
    loopRef.current = loopEnabled;
  }, [loopEnabled]);

  useEffect(() => {
    setSentenceIdx(0);
    setStageNum(1);
    setActiveWordIdx(null);
    stopAll();
    return () => {
      stopAll();
      if (recordedUrl) URL.revokeObjectURL(recordedUrl);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unit.id]);

  const sentence = unit.sentences[sentenceIdx] ?? unit.sentences[0];
  const stageSpec = SHADOWING_STAGES[stageNum - 1] ?? SHADOWING_STAGES[0];
  const words = sentence.en.split(' ');

  function stopAll() {
    stopSpeaking();
    setIsPlaying(false);
    setGuidedPhase('idle');
    setRepeatCountdown(0);
    if (loopTimerRef.current) {
      window.clearTimeout(loopTimerRef.current);
      loopTimerRef.current = null;
    }
    if (countdownTimerRef.current) {
      window.clearInterval(countdownTimerRef.current);
      countdownTimerRef.current = null;
    }
  }

  function applyStage(nextStage: number) {
    const clamped = Math.max(1, Math.min(8, nextStage));
    const spec = SHADOWING_STAGES[clamped - 1];
    setStageNum(clamped);
    setShowSubtitles(spec.showSubtitles);
    setSpeed(spec.defaultSpeed);
    stopAll();
  }

  function playSentence(rate = speed, countAsShadowed = true) {
    stopAll();
    const run = () => {
      speakText(sentence.en, {
        accent,
        teacher,
        rate,
        onStart: () => setIsPlaying(true),
        onEnd: () => {
          setIsPlaying(false);
          if (countAsShadowed) {
            incrementShadowed();
          }
          if (loopRef.current) {
            loopTimerRef.current = window.setTimeout(run, 850);
          }
        },
      });
    };
    run();
  }

  function handleGuidedPause() {
    stopAll();
    setGuidedPhase('listening');
    speakText(sentence.en, {
      accent,
      teacher,
      rate: 0.75,
      onStart: () => setIsPlaying(true),
      onEnd: () => {
        setIsPlaying(false);
        setGuidedPhase('repeat');
        setRepeatCountdown(3);
        let left = 3;
        countdownTimerRef.current = window.setInterval(() => {
          left -= 1;
          if (left <= 0) {
            if (countdownTimerRef.current) {
              window.clearInterval(countdownTimerRef.current);
              countdownTimerRef.current = null;
            }
            setGuidedPhase('idle');
            setRepeatCountdown(0);
            incrementShadowed();
          } else {
            setRepeatCountdown(left);
          }
        }, 1000);
      },
    });
  }

  function handleWordClick(word: string, index: number) {
    stopAll();
    setActiveWordIdx(index);
    const cleaned = word.replace(/[.,?!]/g, '');
    speakText(cleaned, {
      accent,
      teacher,
      rate: 0.82,
      onStart: () => setIsPlaying(true),
      onEnd: () => {
        setIsPlaying(false);
        window.setTimeout(() => setActiveWordIdx(null), 450);
      },
    });
  }

  function switchVoiceCycle() {
    if (teacher === 'emma') {
      setTeacher('james');
    } else {
      setTeacher('emma');
      toggleAccent();
    }
  }

  async function toggleRecording() {
    setRecordError(null);
    if (isRecording && mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      return;
    }

    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setRecordError('Microphone recording is unavailable in this browser.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      chunksRef.current = [];
      const recorder = new MediaRecorder(stream);
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((tr) => tr.stop());
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        setRecordedUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return URL.createObjectURL(blob);
        });
      };
      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
    } catch {
      setRecordError('Microphone permission is needed to record your voice.');
    }
  }

  function handlePlayRecording() {
    if (audioElRef.current && recordedUrl) {
      stopAll();
      audioElRef.current.currentTime = 0;
      void audioElRef.current.play();
    }
  }

  function goSentence(delta: number) {
    stopAll();
    setActiveWordIdx(null);
    setSentenceIdx((prev) => (prev + delta + unit.sentences.length) % unit.sentences.length);
  }

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-8 pt-4 md:pt-8 flex flex-col gap-5">
      {/* Contextual Top Header */}
      <header className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-light-outline-variant dark:border-dark-outline-variant">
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
              Shadowing Studio
            </h1>
            <p className="text-[12px] md:text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
              {unit.level} · {unit.shortTitle}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* Quick Unit Switcher */}
          <select
            aria-label="Choose lesson unit"
            value={unit.id}
            onChange={(e) => navigate('shadowing', { unitId: e.target.value })}
            className="hidden sm:block rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-3 py-1.5 text-[12px] font-semibold text-light-on-surface dark:text-dark-on-surface"
          >
            {SHADOWING_UNITS.map((u) => (
              <option key={u.id} value={u.id}>
                {u.level} — {u.shortTitle}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={switchVoiceCycle}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-[12px] font-semibold hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors whitespace-nowrap shrink-0"
          >
            <SafeImage
              src={activeTeacher.avatar}
              alt={activeTeacher.name}
              className="w-5 h-5 rounded-full object-cover object-top"
            />
            <span>
              {activeTeacher.name} ({accent})
            </span>
          </button>
        </div>
      </header>

      {/* Main Two-Zone Educational Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Zone (7 cols): 8-Stage Stepper + Visual Sentence Stage */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          {/* 8-Stage Shadowing Stepper */}
          <section
            aria-label="8-Stage Shadowing Progress"
            className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-[18px] border border-light-outline-variant dark:border-dark-outline-variant p-4 md:p-5 flex flex-col gap-3"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[13px] font-semibold text-light-primary dark:text-dark-primary">
                Stage {stageSpec.number} of 8 — {stageSpec.title}
              </span>
              <span className="font-mono text-[12px] tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">
                Sentence {sentenceIdx + 1} / {unit.sentences.length}
              </span>
            </div>

            <div className="grid grid-cols-8 gap-1.5">
              {SHADOWING_STAGES.map((st) => {
                const active = st.number <= stageNum;
                return (
                  <button
                    key={st.number}
                    type="button"
                    onClick={() => applyStage(st.number)}
                    aria-label={`Stage ${st.number}: ${st.title}`}
                    title={`Stage ${st.number}: ${st.title}`}
                    className={`h-2.5 rounded-full transition-colors ${
                      active
                        ? 'bg-light-primary dark:bg-dark-primary'
                        : 'bg-light-surface-container-high dark:bg-dark-surface-container-high hover:bg-light-outline-variant dark:hover:bg-dark-outline-variant'
                    }`}
                  />
                );
              })}
            </div>

            <p className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {stageSpec.instruction}
            </p>
          </section>

          {/* Active Sentence & Visual Understanding Card */}
          <section className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-[20px] border border-light-outline-variant dark:border-dark-outline-variant border-b-2 p-4 md:p-5 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setShowSubtitles((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-light-surface-container dark:bg-dark-surface-container text-[12px] font-semibold text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors whitespace-nowrap"
              >
                <Subtitles className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{showSubtitles ? 'Hide Subtitles' : 'Show Subtitles'}</span>
              </button>

              <button
                type="button"
                onClick={() => setShowArabic((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-light-surface-variant dark:bg-dark-surface-variant text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant hover:opacity-90 transition-opacity whitespace-nowrap"
              >
                <Languages className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Arabic: {showArabic ? 'On' : 'Off'}</span>
              </button>
            </div>

            <SafeImage
              src={sentence.img}
              alt={sentence.fallbackLabel}
              fallbackLabel={sentence.fallbackLabel}
              className="w-full h-44 md:h-56 object-cover rounded-[14px] border border-light-outline-variant dark:border-dark-outline-variant"
            />

            {/* Word-by-word Interactive Sentence */}
            <div className="flex flex-wrap gap-2 py-1 min-h-[44px] items-center">
              {showSubtitles ? (
                words.map((word, idx) => (
                  <button
                    key={`${sentence.id}-${idx}`}
                    type="button"
                    onClick={() => handleWordClick(word, idx)}
                    className={`px-2.5 py-1.5 rounded-[10px] font-headline font-semibold text-[18px] md:text-[20px] transition-colors inline-flex items-center gap-1 ${
                      activeWordIdx === idx
                        ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                        : 'bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-variant dark:hover:bg-dark-surface-variant'
                    }`}
                  >
                    {word}
                  </button>
                ))
              ) : (
                <p className="text-[15px] italic text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Subtitles hidden — focus on listening.
                </p>
              )}
            </div>

            {showSubtitles && (
              <p className="font-mono text-[13px] md:text-[14px] text-light-primary dark:text-dark-primary">
                {sentence.ipa}
              </p>
            )}

            {showArabic && (
              <p
                dir="rtl"
                className="text-[15px] md:text-[16px] text-light-on-surface-variant dark:text-dark-on-surface-variant pt-2 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60"
              >
                {sentence.ar}
              </p>
            )}

            <div className="flex items-center justify-between pt-1 text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              <span className="inline-flex items-center gap-1.5">
                <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                Tap any word to hear isolated pronunciation
              </span>
              <span className="font-mono tabular-nums">{speed}x</span>
            </div>
          </section>
        </div>

        {/* Right Zone (5 cols): Audio Player + Voice Recording & Honest ASR */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          {/* Professional Audio Player */}
          <section
            aria-label="Audio Player"
            className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-[18px] border border-light-outline-variant dark:border-dark-outline-variant p-4 md:p-5 flex flex-col gap-4"
          >
            {/* Audio Waveform Indicator */}
            <div
              className={`flex items-center justify-center gap-1.5 h-10 ${
                isPlaying || isRecording ? 'waveform-active' : ''
              }`}
              aria-hidden="true"
            >
              {BAR_HEIGHTS.map((h, i) => (
                <span
                  key={i}
                  className={`waveform-bar w-1 rounded-full ${
                    isRecording
                      ? 'bg-light-secondary dark:bg-dark-secondary'
                      : 'bg-light-primary dark:bg-dark-primary'
                  }`}
                  style={{ height: `${h}px` }}
                />
              ))}
            </div>

            {guidedPhase !== 'idle' && (
              <div className="text-center text-[13px] font-semibold text-light-primary dark:text-dark-primary">
                {guidedPhase === 'listening'
                  ? 'Listen carefully...'
                  : `Your turn — repeat aloud (${repeatCountdown}s)`}
              </div>
            )}

            {/* Primary Transport Controls */}
            <div className="flex items-center justify-between gap-2 px-1">
              <button
                type="button"
                onClick={() => goSentence(-1)}
                aria-label="Previous sentence"
                className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors"
              >
                <SkipBack className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => setLoopEnabled((v) => !v)}
                aria-pressed={loopEnabled}
                aria-label="Repeat sentence"
                className={`inline-flex items-center justify-center w-10 h-10 rounded-full border transition-colors ${
                  loopEnabled
                    ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary border-transparent'
                    : 'bg-light-surface-container-low dark:bg-dark-surface-container-low border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container'
                }`}
              >
                <Repeat1 className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => (isPlaying ? stopAll() : playSentence(speed))}
                aria-label={isPlaying ? 'Stop playback' : 'Play sentence'}
                className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-light-primary-container dark:hover:opacity-90 transition-all shadow-sm"
              >
                {isPlaying ? (
                  <Square className="w-5 h-5 fill-current" aria-hidden="true" />
                ) : (
                  <Play className="w-6 h-6 fill-current ms-0.5" aria-hidden="true" />
                )}
              </button>

              <button
                type="button"
                onClick={handleGuidedPause}
                aria-label="Guided repetition with pause"
                title="Guided repetition with pause"
                className={`inline-flex items-center justify-center w-10 h-10 rounded-full border transition-colors ${
                  guidedPhase !== 'idle'
                    ? 'bg-accent-gold text-on-accent-gold border-transparent'
                    : 'bg-light-surface-container-low dark:bg-dark-surface-container-low border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container'
                }`}
              >
                <Timer className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => goSentence(1)}
                aria-label="Next sentence"
                className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors"
              >
                <SkipForward className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {/* 8 Speed Options (0.5x to 1.5x) */}
            <div className="flex flex-wrap items-center justify-center gap-1.5 pt-2 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60" role="group" aria-label="Playback speed">
              {PLAYBACK_SPEEDS.map((spd) => {
                const active = speed === spd;
                return (
                  <button
                    key={spd}
                    type="button"
                    onClick={() => setSpeed(spd)}
                    className={`px-2.5 py-1 rounded-full text-[12px] font-mono font-medium tabular-nums transition-colors ${
                      active
                        ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                        : 'bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                    }`}
                  >
                    {spd}x
                  </button>
                );
              })}
            </div>
          </section>

          {/* Stage 7 & 8: Voice Recording & Honest AI Pronunciation Check */}
          <section className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-[18px] border border-light-outline-variant dark:border-dark-outline-variant p-4 md:p-5 flex flex-col gap-3.5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-headline font-semibold text-[17px] text-light-on-surface dark:text-dark-on-surface">
                Voice Recording &amp; Check
              </h2>
              <span className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Stages 7–8
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={toggleRecording}
                className={`inline-flex items-center justify-center gap-2 px-4 py-3 rounded-[12px] font-semibold text-[13px] transition-colors whitespace-nowrap ${
                  isRecording
                    ? 'bg-light-error dark:bg-dark-error text-light-on-error dark:text-dark-on-error'
                    : 'bg-light-secondary dark:bg-dark-secondary text-light-on-secondary dark:text-dark-on-secondary hover:opacity-90'
                }`}
              >
                <Mic className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{isRecording ? 'Stop Recording' : 'Record Voice'}</span>
              </button>

              <button
                type="button"
                onClick={handlePlayRecording}
                disabled={!recordedUrl}
                className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-[12px] bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-semibold text-[13px] border border-light-outline-variant dark:border-dark-outline-variant disabled:opacity-45 disabled:cursor-not-allowed hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors whitespace-nowrap"
              >
                <Headphones className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>My Audio</span>
              </button>
            </div>

            {recordError && (
              <p className="text-[13px] text-light-error dark:text-dark-error font-medium">
                {recordError}
              </p>
            )}

            {recordedUrl && (
              <audio
                ref={audioElRef}
                src={recordedUrl}
                controls
                className="w-full h-10"
              />
            )}

            {/* Honest ASR Status Notice */}
            <div className="rounded-[12px] bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-3.5 flex items-start gap-2.5">
              <Info className="w-4 h-4 text-info shrink-0 mt-0.5" aria-hidden="true" />
              <div className="flex flex-col gap-1 min-w-0">
                <span className="text-[13px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                  AI Pronunciation Analysis Requires ASR Configuration
                </span>
                <p className="text-[12px] leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Connect Azure Speech or Whisper ASR in{' '}
                  <code className="font-mono text-[11px]">ASR_PROVIDER_KEY</code> to measure phoneme accuracy, stress, and fluency. Local recording &amp; playback work offline right now.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 pt-1">
              <button
                type="button"
                onClick={() => applyStage(stageNum - 1)}
                disabled={stageNum === 1}
                className="px-4 py-2 rounded-[10px] border border-light-outline-variant dark:border-dark-outline-variant text-[13px] font-semibold disabled:opacity-40 hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low transition-colors whitespace-nowrap"
              >
                Previous Stage
              </button>
              <button
                type="button"
                onClick={() => applyStage(stageNum + 1)}
                disabled={stageNum === 8}
                className="px-4 py-2 rounded-[10px] bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[13px] font-semibold disabled:opacity-40 hover:bg-light-primary-container dark:hover:opacity-90 transition-colors whitespace-nowrap"
              >
                Next Stage
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
