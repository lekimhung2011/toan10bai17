import React, { useState, useEffect, useRef } from 'react';
import {
  Send,
  Plus,
  Trash2,
  Download,
  Copy,
  Check,
  Edit3,
  MessageSquare,
  Menu,
  X,
  RefreshCw,
  BookOpen,
} from 'lucide-react';
import { SGK_ITEMS, SgkItem } from '../data/lessonData';
import { RichText } from './RichText';

interface TutorTabProps {
  lang: 'vi' | 'en';
  pendingProblem: SgkItem | null;
  onClearPendingProblem: () => void;
}

interface ChatMsg {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: number;
}

interface Conversation {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  messages: ChatMsg[];
}

const STORAGE_KEY = 'toan10_bai17_tutor_conversations_v1';

const SYMBOL_BUTTONS = [
  { label: 'a/b', insert: '\\dfrac{}{}' },
  { label: '√', insert: '\\sqrt{}' },
  { label: 'xⁿ', insert: '^{}' },
  { label: 'xₙ', insert: '_{}' },
  { label: 'x²', insert: 'x^2' },
  { label: 'x₁', insert: 'x_1' },
  { label: '≥', insert: '\\ge ' },
  { label: '≤', insert: '\\le ' },
  { label: '≠', insert: '\\ne ' },
  { label: '∈', insert: '\\in ' },
  { label: '∉', insert: '\\notin ' },
  { label: 'ℝ', insert: '\\mathbb{R}' },
  { label: '\\', insert: '\\setminus ' },
  { label: '∞', insert: '\\infty' },
  { label: '[a; b]', insert: '[a; b]' },
  { label: '(a; b)', insert: '(a; b)' },
  { label: '∀', insert: '\\forall ' },
  { label: '⇒', insert: '\\Rightarrow ' },
  { label: '⇔', insert: '\\iff ' },
  { label: '∪', insert: '\\cup ' },
  { label: '∩', insert: '\\cap ' },
  { label: 'f(x)', insert: 'f(x)' },
  { label: '( )', insert: '()' },
  { label: '{ }', insert: '\\{\\}' },
];

const QUICK_CHIPS = {
  vi: [
    'Giải thích định lí "Trong trái, ngoài cùng"',
    'Cách xét dấu tam thức khi Δ = 0',
    'Cách viết tập nghiệm bất phương trình bậc hai',
    'Giúp mình làm Bài 6.17 (tham số m)',
  ],
  en: [
    'Explain "Inside opposite, outside same"',
    'How to check the sign when Δ = 0',
    'How to write solution sets as intervals',
    'Help me with Exercise 6.17 (parameter m)',
  ],
};

function autoConvertPlainMath(text: string): string {
  // If user didn't wrap in $...$, wrap simple math expressions like x^2, sqrt(x), >=, <=
  if (text.includes('$')) return text;
  let out = text;
  out = out.replace(/sqrt\(([^)]+)\)/gi, '$\\sqrt{$1}$');
  out = out.replace(/>=/g, '\\ge ').replace(/<=/g, '\\le ');
  // Wrap standalone tokens containing ^2, _1, \ge, \le if not already in $
  if (/[a-zA-Z0-9]\^[0-9a-zA-Z]+/.test(out) || /\\ge|\\le/.test(out)) {
    // Only wrap inline math-like sequences without breaking Vietnamese/English prose
    out = out.replace(
      /(^|\s)([-+]?\d*[a-zA-Z]\^\{?[0-9a-zA-Z]+\}?(?:\s*[+\-*/=<>]\s*|\s*\\ge\s*|\s*\\le\s*|[-+]?\d*[a-zA-Z0-9])+)/g,
      (m, sp: string, expr: string) => `${sp}$${expr.trim()}$`
    );
  }
  return out;
}

function createEmptyConv(lang: 'vi' | 'en'): Conversation {
  const now = Date.now();
  return {
    id: `conv-${now}-${Math.random().toString(36).slice(2, 7)}`,
    title: lang === 'vi' ? 'Cuộc trò chuyện mới' : 'New conversation',
    createdAt: now,
    updatedAt: now,
    messages: [],
  };
}

export const TutorTab: React.FC<TutorTabProps> = ({
  lang,
  pendingProblem,
  onClearPendingProblem,
}) => {
  const [conversations, setConversations] = useState<Conversation[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Conversation[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return [createEmptyConv(lang)];
  });

  const [activeId, setActiveId] = useState<string>(() => conversations[0]?.id || '');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastPayload, setLastPayload] = useState<{ text: string; fullSol: boolean } | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [editingTitleId, setEditingTitleId] = useState<string | null>(null);
  const [titleDraft, setTitleDraft] = useState('');
  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const [selectedSgkId, setSelectedSgkId] = useState('');

  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations));
    } catch {
      // ignore
    }
  }, [conversations]);

  const activeConv = conversations.find((c) => c.id === activeId) || conversations[0];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeConv?.messages.length, loading]);

  const sendMessage = async (rawText: string, requestFullSolution = false) => {
    const trimmed = rawText.trim();
    if (!trimmed || loading || !activeConv) return;

    const converted = autoConvertPlainMath(trimmed);
    const userMsg: ChatMsg = {
      id: `m-${Date.now()}-u`,
      role: 'user',
      content: converted,
      createdAt: Date.now(),
    };

    const nextMessages = [...activeConv.messages, userMsg];
    const autoTitle =
      activeConv.messages.length === 0
        ? trimmed.replace(/\$+/g, '').slice(0, 42) + (trimmed.length > 42 ? '…' : '')
        : activeConv.title;

    setConversations((prev) =>
      prev.map((c) =>
        c.id === activeConv.id
          ? { ...c, title: autoTitle, updatedAt: Date.now(), messages: nextMessages }
          : c
      )
    );
    setInput('');
    setErrorMsg(null);
    setLastPayload({ text: trimmed, fullSol: requestFullSolution });
    setLoading(true);

    try {
      const resp = await fetch('/api/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextMessages.map((m) => ({ role: m.role, content: m.content })),
          lang,
          requestFullSolution,
        }),
      });
      const data = (await resp.json()) as { reply?: string; error?: string; message?: string };
      if (!resp.ok || !data.reply) {
        const msg =
          data.error === 'QUOTA_EXCEEDED'
            ? lang === 'vi'
              ? 'Đã vượt giới hạn lượt hỏi tạm thời. Bạn thử lại sau vài giây hoặc tiếp tục dùng các tab học tập khác nhé!'
              : 'Temporary rate limit reached. Please try again in a few seconds, or use the other study tabs!'
            : lang === 'vi'
            ? 'Không thể kết nối Gia sư AI lúc này. Kiểm tra mạng hoặc thử lại nhé.'
            : 'Could not reach AI Tutor right now. Please check your connection and try again.';
        setErrorMsg(msg);
        setLoading(false);
        return;
      }

      const botMsg: ChatMsg = {
        id: `m-${Date.now()}-a`,
        role: 'assistant',
        content: data.reply,
        createdAt: Date.now(),
      };

      setConversations((prev) =>
        prev.map((c) =>
          c.id === activeConv.id
            ? { ...c, updatedAt: Date.now(), messages: [...nextMessages, botMsg] }
            : c
        )
      );
      setLastPayload(null);
    } catch {
      setErrorMsg(
        lang === 'vi'
          ? 'Mất kết nối mạng. Các tab Lý thuyết, SGK và Luyện tập vẫn hoạt động bình thường!'
          : 'Network error. Theory, Textbook, and Practice tabs still work offline!'
      );
    } finally {
      setLoading(false);
    }
  };

  // Handle incoming SGK problem from Tab 3
  useEffect(() => {
    if (pendingProblem) {
      const prompt =
        lang === 'vi'
          ? `Giúp mình làm ${pendingProblem.name.vi}:\n${pendingProblem.problem.vi}`
          : `Help me solve ${pendingProblem.name.en}:\n${pendingProblem.problem.en}`;
      onClearPendingProblem();
      void sendMessage(prompt);
    }
  }, [pendingProblem]);

  const insertSymbol = (snippet: string) => {
    const el = inputRef.current;
    if (!el) {
      setInput((prev) => prev + snippet);
      return;
    }
    const start = el.selectionStart ?? input.length;
    const end = el.selectionEnd ?? input.length;
    // Wrap in $...$ if cursor is not already inside $...$
    const before = input.slice(0, start);
    const dollarCount = (before.match(/(?<!\\)\$/g) || []).length;
    const wrapped = dollarCount % 2 === 1 ? snippet : `$${snippet}$`;
    const nextVal = input.slice(0, start) + wrapped + input.slice(end);
    setInput(nextVal);
    requestAnimationFrame(() => {
      el.focus();
      const pos = start + wrapped.length;
      el.setSelectionRange(pos, pos);
    });
  };

  const exportTxt = () => {
    if (!activeConv) return;
    const lines = [
      `=== ${activeConv.title} ===`,
      ...activeConv.messages.map(
        (m) => `[${m.role === 'user' ? (lang === 'vi' ? 'Học sinh' : 'Student') : 'AI Tutor'}]\n${m.content}\n`
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeConv.title.replace(/[^a-zA-Z0-9\u00C0-\u1EF9]+/g, '_')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleNewChat = () => {
    const fresh = createEmptyConv(lang);
    setConversations((prev) => [fresh, ...prev]);
    setActiveId(fresh.id);
    setSidebarOpen(false);
  };

  const deleteConv = (id: string) => {
    setConversations((prev) => {
      const rest = prev.filter((c) => c.id !== id);
      if (rest.length === 0) {
        const fresh = createEmptyConv(lang);
        setActiveId(fresh.id);
        return [fresh];
      }
      if (activeId === id) setActiveId(rest[0].id);
      return rest;
    });
  };

  const clearAllConvs = () => {
    const fresh = createEmptyConv(lang);
    setConversations([fresh]);
    setActiveId(fresh.id);
    setConfirmClearAll(false);
  };

  const hasPreviewMath = /\$([^$\n]+?)\$/.test(input);

  const formatDate = (ts: number) =>
    new Date(ts).toLocaleDateString(lang === 'vi' ? 'vi-VN' : 'en-US', {
      day: '2-digit',
      month: '2-digit',
    });

  const sidebarContent = (
    <div className="flex flex-col h-full">
      <div className="p-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={handleNewChat}
          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold min-h-[38px]"
        >
          <Plus className="w-4 h-4" />
          <span>{lang === 'vi' ? 'Cuộc trò chuyện mới' : 'New chat'}</span>
        </button>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          aria-label="Close history"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {conversations.map((conv) => {
          const isActive = conv.id === activeConv?.id;
          return (
            <div
              key={conv.id}
              className={`group rounded-lg p-2 text-xs transition-colors ${
                isActive
                  ? 'bg-sky-50 dark:bg-sky-950/50 border border-sky-200 dark:border-sky-800'
                  : 'hover:bg-slate-100 dark:hover:bg-slate-800/60 border border-transparent'
              }`}
            >
              {editingTitleId === conv.id ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (titleDraft.trim()) {
                      setConversations((prev) =>
                        prev.map((c) => (c.id === conv.id ? { ...c, title: titleDraft.trim() } : c))
                      );
                    }
                    setEditingTitleId(null);
                  }}
                >
                  <input
                    autoFocus
                    value={titleDraft}
                    onChange={(e) => setTitleDraft(e.target.value)}
                    onBlur={() => setEditingTitleId(null)}
                    className="w-full rounded border border-sky-400 bg-white dark:bg-slate-900 px-2 py-1 text-xs"
                  />
                </form>
              ) : (
                <div className="flex items-center justify-between gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveId(conv.id);
                      setSidebarOpen(false);
                    }}
                    className="flex-1 text-left min-w-0"
                  >
                    <div className="font-medium text-slate-800 dark:text-slate-100 truncate">
                      {conv.title}
                    </div>
                    <div className="text-[11px] text-slate-400 tabular-nums">
                      {formatDate(conv.updatedAt)} · {conv.messages.length} {lang === 'vi' ? 'tin' : 'msgs'}
                    </div>
                  </button>
                  <div className="flex items-center gap-0.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingTitleId(conv.id);
                        setTitleDraft(conv.title);
                      }}
                      className="p-1.5 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                      aria-label="Rename conversation"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteConv(conv.id)}
                      className="p-1.5 rounded text-slate-400 hover:text-red-600"
                      aria-label="Delete conversation"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="p-2.5 border-t border-slate-200 dark:border-slate-800 space-y-2">
        {!confirmClearAll ? (
          <button
            type="button"
            onClick={() => setConfirmClearAll(true)}
            className="w-full py-1.5 text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg"
          >
            {lang === 'vi' ? 'Xoá tất cả lịch sử' : 'Clear all history'}
          </button>
        ) : (
          <div className="flex items-center gap-1.5 text-xs">
            <button
              type="button"
              onClick={clearAllConvs}
              className="flex-1 py-1.5 rounded bg-red-600 text-white font-semibold"
            >
              {lang === 'vi' ? 'Xác nhận xoá' : 'Confirm'}
            </button>
            <button
              type="button"
              onClick={() => setConfirmClearAll(false)}
              className="flex-1 py-1.5 rounded bg-slate-200 dark:bg-slate-700"
            >
              {lang === 'vi' ? 'Huỷ' : 'Cancel'}
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden flex h-[740px] max-h-[82vh] relative">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 border-r border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 shrink-0">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-72 max-w-[85vw] bg-white dark:bg-slate-900 h-full shadow-xl border-r border-slate-200 dark:border-slate-800">
            {sidebarContent}
          </div>
          <div className="flex-1 bg-black/40" onClick={() => setSidebarOpen(false)} />
        </div>
      )}

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Chat Top Bar */}
        <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 bg-slate-50/50 dark:bg-slate-900">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
              aria-label="Open chat history"
            >
              <Menu className="w-4 h-4" />
            </button>
            <MessageSquare className="w-4 h-4 text-sky-600 shrink-0" />
            <span className="text-sm font-bold text-slate-900 dark:text-white truncate">
              {activeConv?.title}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* SGK Picker */}
            <div className="flex items-center gap-1">
              <select
                value={selectedSgkId}
                onChange={(e) => {
                  const id = e.target.value;
                  setSelectedSgkId('');
                  const item = SGK_ITEMS.find((x) => x.id === id);
                  if (item) {
                    const prompt =
                      lang === 'vi'
                        ? `Giúp mình làm ${item.name.vi}:\n${item.problem.vi}`
                        : `Help me solve ${item.name.en}:\n${item.problem.en}`;
                    void sendMessage(prompt);
                  }
                }}
                aria-label={lang === 'vi' ? 'Chọn bài SGK để hỏi' : 'Select textbook exercise'}
                className="max-w-[165px] rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2 py-1.5 text-xs text-slate-700 dark:text-slate-200"
              >
                <option value="">{lang === 'vi' ? 'Hỏi bài SGK...' : 'Ask textbook item...'}</option>
                {SGK_ITEMS.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name[lang]}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={exportTxt}
              disabled={!activeConv || activeConv.messages.length === 0}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{lang === 'vi' ? 'Xuất .txt' : 'Export .txt'}</span>
            </button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {activeConv && activeConv.messages.length === 0 && (
            <div className="max-w-xl mx-auto py-8 text-center space-y-4">
              <div className="inline-flex p-3 rounded-xl bg-sky-50 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400">
                <BookOpen className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {lang === 'vi' ? 'Gia sư AI Toán 10 – Bài 17' : 'Grade 10 Math AI Tutor – Lesson 17'}
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-[1.6]">
                {lang === 'vi'
                  ? 'Mình sẽ gợi ý từng bước để bạn tự tìm ra cách giải, hoặc bạn có thể bấm “Cho mình xem lời giải” bất kỳ lúc nào.'
                  : 'I will guide you step by step with hints, or you can click “Show full solution” whenever you want.'}
              </p>
              <div className="flex flex-wrap justify-center gap-2 pt-2">
                {QUICK_CHIPS[lang].map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => void sendMessage(chip)}
                    className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-sky-50 dark:hover:bg-sky-950/40 text-xs font-medium text-slate-700 dark:text-slate-200 text-left"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>
          )}

          {activeConv?.messages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <div key={msg.id} className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[88%] sm:max-w-[78%] rounded-xl px-4 py-3 text-sm space-y-2 ${
                    isUser
                      ? 'bg-sky-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <RichText text={msg.content} />
                  {!isUser && (
                    <div className="flex items-center justify-end pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(msg.content);
                          setCopiedId(msg.id);
                          setTimeout(() => setCopiedId(null), 1500);
                        }}
                        className="inline-flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
                      >
                        {copiedId === msg.id ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                        <span>{copiedId === msg.id ? (lang === 'vi' ? 'Đã chép' : 'Copied') : (lang === 'vi' ? 'Sao chép' : 'Copy')}</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {loading && (
            <div className="flex justify-start">
              <div className="rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-4 py-3 text-xs text-slate-500 dark:text-slate-400">
                {lang === 'vi' ? 'Gia sư đang soạn gợi ý...' : 'Tutor is typing...'}
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="rounded-lg border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/30 p-3 text-xs text-red-700 dark:text-red-300 flex items-center justify-between gap-2">
              <span>{errorMsg}</span>
              {lastPayload && (
                <button
                  type="button"
                  onClick={() => void sendMessage(lastPayload.text, lastPayload.fullSol)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-red-600 text-white font-semibold shrink-0"
                >
                  <RefreshCw className="w-3 h-3" />
                  {lang === 'vi' ? 'Thử lại' : 'Retry'}
                </button>
              )}
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input Area with LaTeX Toolbar + Live Preview */}
        <div className="border-t border-slate-200 dark:border-slate-800 p-3 space-y-2 bg-slate-50/70 dark:bg-slate-900/90">
          {/* Request full solution button when chat has started */}
          {activeConv && activeConv.messages.length > 0 && !loading && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() =>
                  void sendMessage(
                    lang === 'vi' ? 'Cho mình xem lời giải đầy đủ bài này nhé.' : 'Please show me the full solution.',
                    true
                  )
                }
                className="px-3 py-1 rounded-lg border border-sky-300 dark:border-sky-700 bg-sky-50 dark:bg-sky-950/40 text-xs font-semibold text-sky-700 dark:text-sky-300 hover:bg-sky-100 dark:hover:bg-sky-900/40"
              >
                {lang === 'vi' ? 'Cho mình xem lời giải' : 'Show full solution'}
              </button>
            </div>
          )}

          {/* Symbol Bar */}
          <div className="flex items-center gap-1 overflow-x-auto pb-1">
            {SYMBOL_BUTTONS.map((sym) => (
              <button
                key={sym.label}
                type="button"
                onClick={() => insertSymbol(sym.insert)}
                className="px-2 py-1 text-xs font-mono rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-sky-50 dark:hover:bg-sky-950/50 text-slate-700 dark:text-slate-200 shrink-0 min-h-[30px]"
              >
                {sym.label}
              </button>
            ))}
          </div>

          {/* Live KaTeX preview */}
          {hasPreviewMath && (
            <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs">
              <div className="text-[11px] text-slate-400 mb-0.5">
                {lang === 'vi' ? 'Xem trước công thức:' : 'Formula preview:'}
              </div>
              <RichText text={input} />
            </div>
          )}

          <div className="flex items-end gap-2">
            <textarea
              ref={inputRef}
              rows={2}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  void sendMessage(input);
                }
              }}
              placeholder={
                lang === 'vi'
                  ? 'Nhập câu hỏi hoặc công thức (vd: x^2 - 4x + 3 > 0)...'
                  : 'Ask a question or type math (e.g., x^2 - 4x + 3 > 0)...'
              }
              className="flex-1 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
            <button
              type="button"
              disabled={loading || !input.trim()}
              onClick={() => void sendMessage(input)}
              aria-label={lang === 'vi' ? 'Gửi tin nhắn' : 'Send message'}
              className="inline-flex items-center justify-center p-3 rounded-lg bg-sky-600 hover:bg-sky-700 disabled:opacity-40 text-white min-h-[44px] min-w-[44px]"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
