import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  MessageSquare,
  Volume2,
  Send,
  Info,
  CheckCircle2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  ROLEPLAY_SCENARIOS,
  STORIES,
  TEACHERS,
} from '../data/content';
import { speakText } from '../utils/speech';
import { LondonIllustration, SafeImage } from './Media';

interface ChatMessage {
  id: string;
  sender: 'teacher' | 'user';
  author: string;
  text: string;
}

export function StoriesView() {
  const {
    navigate,
    storiesInitialTab,
    accent,
    storyRepliesClaimed,
    markStoryReplyClaimed,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'stories' | 'chat'>(storiesInitialTab);
  const [storyIdx, setStoryIdx] = useState(0);
  const [chosenReplyId, setChosenReplyId] = useState<string | null>(null);

  // AI Conversation state
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const scenario = ROLEPLAY_SCENARIOS[scenarioIdx] ?? ROLEPLAY_SCENARIOS[0];
  const scenarioTeacher = TEACHERS[scenario.teacher];

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'init-0',
      sender: 'teacher',
      author: scenarioTeacher.name,
      text: scenario.opening,
    },
  ]);
  const [draft, setDraft] = useState('');
  const chatScrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setActiveTab(storiesInitialTab);
  }, [storiesInitialTab]);

  useEffect(() => {
    const sc = ROLEPLAY_SCENARIOS[scenarioIdx];
    const tName = TEACHERS[sc.teacher].name;
    setMessages([
      {
        id: `init-${sc.id}`,
        sender: 'teacher',
        author: tName,
        text: sc.opening,
      },
    ]);
  }, [scenarioIdx]);

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [messages]);

  const story = STORIES[storyIdx] ?? STORIES[0];
  const chosenReply = story.replies.find((r) => r.id === chosenReplyId) ?? null;

  function handleSelectStory(idx: number) {
    setStoryIdx(idx);
    setChosenReplyId(null);
  }

  function handleChooseReply(replyId: string, xp: number) {
    setChosenReplyId(replyId);
    markStoryReplyClaimed(replyId, xp);
  }

  function handleSendMessage(rawText?: string) {
    const text = (rawText ?? draft).trim();
    if (!text) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      author: 'You',
      text,
    };

    const lower = text.toLowerCase();
    const matched = scenario.responses.find((r) =>
      r.match.some((kw) => lower.includes(kw))
    );
    const replyText = matched ? matched.reply : scenario.fallbackReply;

    const teacherMsg: ChatMessage = {
      id: `t-${Date.now() + 1}`,
      sender: 'teacher',
      author: scenarioTeacher.name,
      text: replyText,
    };

    setMessages((prev) => [...prev, userMsg, teacherMsg]);
    setDraft('');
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
              Stories &amp; AI Partner
            </h1>
            <p className="text-[12px] md:text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
              Immersive Dialogue Practice
            </p>
          </div>
        </div>
      </header>

      {/* Mode Switcher */}
      <div
        role="tablist"
        aria-label="Stories and AI Conversation"
        className="grid grid-cols-2 p-1 rounded-[14px] bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant gap-1 max-w-md"
      >
        <button
          role="tab"
          type="button"
          aria-selected={activeTab === 'stories'}
          onClick={() => setActiveTab('stories')}
          className={`inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-[10px] text-[13px] font-semibold transition-colors whitespace-nowrap ${
            activeTab === 'stories'
              ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-primary dark:text-dark-primary shadow-sm'
              : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
          }`}
        >
          <BookOpen className="w-4 h-4" aria-hidden="true" />
          <span>Stories</span>
        </button>

        <button
          role="tab"
          type="button"
          aria-selected={activeTab === 'chat'}
          onClick={() => setActiveTab('chat')}
          className={`inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-[10px] text-[13px] font-semibold transition-colors whitespace-nowrap ${
            activeTab === 'chat'
              ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-primary dark:text-dark-primary shadow-sm'
              : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
          }`}
        >
          <MessageSquare className="w-4 h-4" aria-hidden="true" />
          <span>AI Conversation</span>
        </button>
      </div>

      {/* Panel 1: Interactive Stories */}
      {activeTab === 'stories' && (
        <section className="flex flex-col gap-4">
          <div className="flex flex-wrap gap-2">
            {STORIES.map((st, idx) => (
              <button
                key={st.id}
                type="button"
                onClick={() => handleSelectStory(idx)}
                className={`py-2 px-4 rounded-full text-[13px] font-semibold transition-colors whitespace-nowrap ${
                  idx === storyIdx
                    ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                    : 'bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                }`}
              >
                {st.title}
              </button>
            ))}
          </div>

          <article className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-[20px] border border-light-outline-variant dark:border-dark-outline-variant border-b-2 overflow-hidden flex flex-col">
            {story.illustrationType === 'london' ? (
              <LondonIllustration className="w-full h-52 md:h-64" />
            ) : (
              <SafeImage
                src={story.img}
                alt={story.title}
                fallbackLabel={story.title}
                className="w-full h-52 md:h-64 object-cover object-center"
              />
            )}

            <div className="p-4 md:p-6 flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {story.level} · {story.scene}
                </span>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      speakText(story.text, {
                        accent,
                        teacher: story.speaker,
                        rate: 0.75,
                      })
                    }
                    className="px-3 py-1 rounded-full bg-light-surface-container dark:bg-dark-surface-container text-[12px] font-mono font-medium hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors"
                  >
                    0.75x
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      speakText(story.text, {
                        accent,
                        teacher: story.speaker,
                        rate: 1.0,
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[12px] font-semibold hover:bg-light-primary-container dark:hover:opacity-90 transition-colors"
                  >
                    <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Play</span>
                  </button>
                </div>
              </div>

              <div>
                <h2 className="font-headline font-bold text-[22px] md:text-[26px] text-light-on-surface dark:text-dark-on-surface">
                  {story.title}
                </h2>
                <p className="text-[16px] md:text-[17px] leading-relaxed text-light-on-surface dark:text-dark-on-surface mt-2">
                  {story.text}
                </p>
                <p
                  dir="rtl"
                  className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-2"
                >
                  {story.ar}
                </p>
              </div>

              {/* Interactive Story Decision */}
              <div className="pt-4 border-t border-light-outline-variant/70 dark:border-dark-outline-variant/70 flex flex-col gap-2.5">
                <span className="text-[12px] font-semibold text-light-primary dark:text-dark-primary">
                  Choose Your Reply
                </span>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {story.replies.map((reply) => {
                    const selected = chosenReplyId === reply.id;
                    const claimed = storyRepliesClaimed.includes(reply.id);
                    return (
                      <button
                        key={reply.id}
                        type="button"
                        onClick={() => handleChooseReply(reply.id, reply.xp)}
                        className={`p-3.5 rounded-[12px] border text-start text-[14px] font-medium transition-colors flex flex-col gap-1 ${
                          selected
                            ? 'border-light-primary dark:border-dark-primary bg-light-primary/8 dark:bg-dark-primary/12 text-light-on-surface dark:text-dark-on-surface'
                            : 'border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface'
                        }`}
                      >
                        <span>{reply.text}</span>
                        {claimed && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-success">
                            <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                            Completed
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {chosenReply && (
                  <div className="rounded-[12px] bg-light-surface-container-low dark:bg-dark-surface-container-low p-3.5 flex flex-col gap-1">
                    <p className="text-[13px] font-semibold text-success">
                      {chosenReply.feedback}
                    </p>
                    <p className="text-[14px] text-light-on-surface dark:text-dark-on-surface">
                      {chosenReply.followUp}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </article>
        </section>
      )}

      {/* Panel 2: AI Conversation Partner */}
      {activeTab === 'chat' && (
        <section className="flex flex-col gap-4">
          <div className="flex flex-wrap gap-2">
            {ROLEPLAY_SCENARIOS.map((sc, idx) => (
              <button
                key={sc.id}
                type="button"
                onClick={() => setScenarioIdx(idx)}
                className={`py-2 px-4 rounded-full text-[13px] font-semibold transition-colors whitespace-nowrap ${
                  idx === scenarioIdx
                    ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                    : 'bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                }`}
              >
                {sc.title}
              </button>
            ))}
          </div>

          <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-[20px] border border-light-outline-variant dark:border-dark-outline-variant p-4 md:p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-light-outline-variant/60 dark:border-dark-outline-variant/60">
              <div className="flex items-center gap-3 min-w-0">
                <SafeImage
                  src={scenarioTeacher.avatar}
                  alt={`Teacher ${scenarioTeacher.name}`}
                  className="w-11 h-11 rounded-full object-cover object-top border border-light-primary dark:border-dark-primary shrink-0"
                />
                <div className="min-w-0">
                  <h2 className="font-headline font-semibold text-[16px] text-light-on-surface dark:text-dark-on-surface truncate">
                    {scenario.title}
                  </h2>
                  <p className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Adapted to CEFR {scenario.level}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  const lastTeacher = [...messages].reverse().find((m) => m.sender === 'teacher');
                  if (lastTeacher) {
                    speakText(lastTeacher.text, {
                      accent: scenario.teacher === 'james' ? 'UK' : 'US',
                      teacher: scenario.teacher,
                      rate: 0.92,
                    });
                  }
                }}
                aria-label={`Play ${scenarioTeacher.name}'s latest message`}
                className="w-9 h-9 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center shrink-0 hover:opacity-90 transition-opacity"
              >
                <Volume2 className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {/* Dialogue Log */}
            <div
              ref={chatScrollRef}
              className="eu-scroll flex flex-col gap-3 py-1 max-h-80 overflow-y-auto"
            >
              {messages.map((m) => {
                const isUser = m.sender === 'user';
                return (
                  <div
                    key={m.id}
                    className={`p-3.5 rounded-[14px] text-[14px] md:text-[15px] max-w-[85%] ${
                      isUser
                        ? 'self-end bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                        : 'self-start bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3 mb-1">
                      <span
                        className={`text-[11px] font-semibold ${
                          isUser
                            ? 'text-light-on-primary/80 dark:text-dark-on-primary/80'
                            : 'text-light-primary dark:text-dark-primary'
                        }`}
                      >
                        {m.author}
                      </span>
                      {!isUser && (
                        <button
                          type="button"
                          onClick={() =>
                            speakText(m.text, {
                              accent: scenario.teacher === 'james' ? 'UK' : 'US',
                              teacher: scenario.teacher,
                              rate: 0.92,
                            })
                          }
                          aria-label="Listen to message"
                          className="opacity-70 hover:opacity-100"
                        >
                          <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                    <p>{m.text}</p>
                  </div>
                );
              })}
            </div>

            {/* Suggested A1 Replies */}
            <div className="flex flex-wrap gap-1.5">
              {scenario.suggestions.map((sug) => (
                <button
                  key={sug}
                  type="button"
                  onClick={() => handleSendMessage(sug)}
                  className="px-3 py-1.5 rounded-full bg-light-surface-container dark:bg-dark-surface-container text-[12px] font-medium text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors"
                >
                  {sug}
                </button>
              ))}
            </div>

            {/* Honest LLM Configuration Notice */}
            <div className="rounded-[12px] bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-3 flex items-start gap-2.5">
              <Info className="w-4 h-4 text-info shrink-0 mt-0.5" aria-hidden="true" />
              <p className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Live generative replies require{' '}
                <code className="font-mono text-[11px]">LLM_PROVIDER_KEY</code>. Structured A1 roleplay prompts are active above.
              </p>
            </div>

            {/* Input Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Type your reply in English..."
                aria-label="Type your reply in English"
                className="flex-1 min-w-0 rounded-[12px] border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-3.5 py-2.5 text-[14px] text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant/70"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-[12px] bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-semibold text-[13px] hover:bg-light-primary-container dark:hover:opacity-90 transition-colors shrink-0 whitespace-nowrap"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
                <span>Send</span>
              </button>
            </form>
          </div>
        </section>
      )}
    </div>
  );
}
