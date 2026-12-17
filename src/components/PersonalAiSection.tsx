import { FormEvent, useEffect, useRef, useState } from "react";
import { ArrowUpLeft, RotateCcw, Send } from "lucide-react";
import { DEFAULT_SITE_CONFIG } from "../data/siteData";

interface ChatMessage {
  id: string;
  role: "user" | "model";
  text: string;
}

const DEFAULT_QUICK_PROMPTS = [
  DEFAULT_SITE_CONFIG.quickPrompt1,
  DEFAULT_SITE_CONFIG.quickPrompt2,
  DEFAULT_SITE_CONFIG.quickPrompt3,
];

interface PersonalAiSectionProps {
  ownerName?: string;
  quickPrompts?: string[];
  externalPrompt?: { id: number; text: string } | null;
}

export default function PersonalAiSection({
  ownerName = DEFAULT_SITE_CONFIG.ownerName,
  quickPrompts = DEFAULT_QUICK_PROMPTS,
  externalPrompt,
}: PersonalAiSectionProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "model",
      text: `مرحباً، أنا المساعد الشخصي لـ ${ownerName}. يمكنك سؤالي عن الخدمات البرمجية أو خطوات العمل والتواصل.`,
    },
  ]);

  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);
  const messagesContainerRef = useRef<HTMLDivElement | null>(null);
  const lastHandledPromptId = useRef<number | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const messagesRef = useRef<ChatMessage[]>(messages);
  messagesRef.current = messages;

  const welcomeText = `مرحباً، أنا المساعد الشخصي لـ ${ownerName}. يمكنك سؤالي عن الخدمات البرمجية أو خطوات العمل والتواصل.`;

  useEffect(() => {
    setMessages((prev) =>
      prev.length === 1 && prev[0].id.startsWith("welcome")
        ? [
            {
              id: prev[0].id,
              role: "model",
              text: welcomeText,
            },
          ]
        : prev
    );
  }, [welcomeText]);

  useEffect(() => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTop =
        messagesContainerRef.current.scrollHeight;
    }
  }, [messages, isStreaming]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const resetChat = () => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setIsStreaming(false);
    setErrorMsg(null);
    setLastFailedPrompt(null);
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        role: "model",
        text: welcomeText,
      },
    ]);
  };

  const sendMessage = async (promptText?: string, isRetry = false) => {
    const textToSend = (promptText ?? input).trim();
    if (!textToSend || isStreaming) return;

    setErrorMsg(null);
    setLastFailedPrompt(null);
    if (!promptText) {
      setInput("");
    }

    const assistantMsgId = `model-${Date.now() + 1}`;
    const currentMessages = messagesRef.current;

    const historySource = isRetry
      ? currentMessages.filter(
          (m, idx) =>
            !(
              idx === currentMessages.length - 1 &&
              m.role === "user" &&
              m.text === textToSend
            )
        )
      : currentMessages;

    const historyPayload = historySource
      .filter((m) => !m.id.startsWith("welcome") && m.text.trim().length > 0)
      .map((m) => ({
        role: m.role,
        text: m.text,
      }));

    if (isRetry) {
      setMessages((prev) => {
        const last = prev[prev.length - 1];
        if (last && last.role === "user" && last.text === textToSend) {
          return [...prev, { id: assistantMsgId, role: "model", text: "" }];
        }
        return [
          ...prev,
          { id: `user-${Date.now()}`, role: "user", text: textToSend },
          { id: assistantMsgId, role: "model", text: "" },
        ];
      });
    } else {
      const userMsg: ChatMessage = {
        id: `user-${Date.now()}`,
        role: "user",
        text: textToSend,
      };
      setMessages((prev) => [
        ...prev,
        userMsg,
        { id: assistantMsgId, role: "model", text: "" },
      ]);
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;
    setIsStreaming(true);

    let receivedText = false;

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: textToSend,
          history: historyPayload,
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(
          errData.error || "تعذر الاتصال بالمساعد حالياً. يرجى المحاولة لاحقاً."
        );
      }

      if (!response.body) {
        throw new Error("لم يتم استلام استجابة من الخادم.");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      const processEvents = (events: string[]) => {
        for (const eventChunk of events) {
          const line = eventChunk
            .split(/\r?\n/)
            .find((l) => l.startsWith("data: "));
          if (!line) continue;

          const jsonText = line.slice(6).trim();
          if (!jsonText) continue;

          let parsed: { text?: string; error?: string; done?: boolean };
          try {
            parsed = JSON.parse(jsonText) as {
              text?: string;
              error?: string;
              done?: boolean;
            };
          } catch {
            continue;
          }

          if (parsed.error) {
            throw new Error(parsed.error);
          }

          if (parsed.text) {
            receivedText = true;
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantMsgId
                  ? { ...m, text: m.text + parsed.text }
                  : m
              )
            );
          }
        }
      };

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split(/\r?\n\r?\n/);
        buffer = events.pop() ?? "";
        processEvents(events);
      }

      if (buffer.trim()) {
        processEvents([buffer.trim()]);
      }

      if (!receivedText) {
        throw new Error("لم يتم استلام رد من المساعد. يرجى إعادة المحاولة.");
      }
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return;
      }
      const message =
        err instanceof Error
          ? err.message
          : "حدث خطأ غير متوقع أثناء توليد الرد.";
      setErrorMsg(message);
      setLastFailedPrompt(textToSend);
      setMessages((prev) =>
        prev.filter((m) => !(m.id === assistantMsgId && !m.text))
      );
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
        setIsStreaming(false);
      }
    }
  };

  const sendMessageRef = useRef(sendMessage);
  sendMessageRef.current = sendMessage;

  useEffect(() => {
    if (
      externalPrompt &&
      externalPrompt.id !== lastHandledPromptId.current &&
      !isStreaming
    ) {
      lastHandledPromptId.current = externalPrompt.id;
      void sendMessageRef.current(externalPrompt.text);
    }
  }, [externalPrompt, isStreaming]);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    void sendMessage();
  };

  return (
    <section
      id="assistant"
      className="overflow-hidden border-t border-[#DCE5F2] bg-[#EEF4FC] py-14 scroll-mt-20 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Editorial Intro & Prompt Links */}
          <div className="flex flex-col justify-between lg:col-span-4">
            <div>
              <p className="text-xs font-semibold tracking-wide text-[#1D56FF]">
                مساعد {ownerName}
              </p>
              <h2 className="mt-2 font-display text-balance text-2xl font-bold text-[#06122B] sm:text-[1.75rem]">
                استفسار سريع قبل التواصل
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#3D5275]">
                اكتب سؤالك هنا للحصول على إجابة فورية حول تفاصيل الخدمات أو
                طريقة البدء في مشروعك.
              </p>

              <div className="mt-6 border-t border-[#CEDBF0] pt-4">
                <div className="text-xs font-semibold text-[#3D5275]">
                  أسئلة شائعة
                </div>
                <div className="mt-2.5 flex flex-col items-start gap-2">
                  {quickPrompts.filter((p) => p.trim()).map((prompt, idx) => (
                    <button
                      key={`${idx}-${prompt}`}
                      type="button"
                      disabled={isStreaming}
                      onClick={() => void sendMessage(prompt)}
                      className="inline-flex min-h-[40px] items-center gap-1.5 text-right text-sm font-medium text-[#06122B] transition-colors hover:text-[#1D56FF] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D56FF] rounded"
                    >
                      <span>{prompt}</span>
                      <ArrowUpLeft
                        className="h-3.5 w-3.5 shrink-0 text-[#1D56FF]"
                        aria-hidden="true"
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-6 lg:mt-0">
              <button
                type="button"
                onClick={resetChat}
                className="inline-flex min-h-[42px] items-center gap-2 text-xs font-semibold text-[#233454] transition-colors hover:text-[#1D56FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D56FF] rounded"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>بدء محادثة جديدة</span>
              </button>
            </div>
          </div>

          {/* Crisp Elevated Chat Sheet */}
          <div className="flex h-[390px] flex-col overflow-hidden rounded-xl border border-[#CEDBF0] bg-white shadow-[0_16px_40px_-18px_rgba(6,18,43,0.14)] lg:col-span-8">
            <div className="flex items-center justify-between border-b border-[#EAF0FA] bg-[#FAFBFD] px-5 py-3">
              <span className="font-display text-xs font-bold text-[#06122B]">
                المساعد الشخصي · {ownerName}
              </span>
              <span className="text-xs font-medium text-[#3D5275]">
                خدمة الرد الفوري
              </span>
            </div>

            <div
              ref={messagesContainerRef}
              className="flex-1 space-y-4 overflow-y-auto p-5"
              aria-live="polite"
            >
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.role === "user" ? "items-start" : "items-end"
                  }`}
                >
                  <span className="mb-1 text-xs font-medium text-[#3D5275]">
                    {msg.role === "user" ? "أنت" : ownerName}
                  </span>
                  <div
                    className={`max-w-[88%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                      msg.role === "user"
                        ? "rounded-tr-sm bg-[#1D56FF] text-white"
                        : "rounded-tl-sm border border-[#DCE5F2] bg-[#F5F8FE] text-[#06122B]"
                    }`}
                  >
                    {msg.text.replaceAll("**","") || (isStreaming ? "يكتب الآن..." : "")}
                  </div>
                </div>
              ))}

              {errorMsg && (
                <div
                  role="alert"
                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-800"
                >
                  <span>{errorMsg}</span>
                  {lastFailedPrompt && (
                    <button
                      type="button"
                      disabled={isStreaming}
                      onClick={() => void sendMessage(lastFailedPrompt, true)}
                      className="rounded-md border border-red-300 bg-white px-3 py-1.5 text-xs font-semibold text-red-800 transition-colors hover:bg-red-100"
                    >
                      إعادة المحاولة
                    </button>
                  )}
                </div>
              )}
            </div>

            <form
              onSubmit={handleSubmit}
              className="border-t border-[#E4ECF7] bg-[#FAFBFD] p-3"
            >
              <div className="flex items-center gap-2.5">
                <label htmlFor="assistant-chat-input" className="sr-only">
                  اكتب سؤالك للمساعد الشخصي
                </label>
                <input
                  id="assistant-chat-input"
                  type="text"
                  maxLength={2000}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  disabled={isStreaming}
                  placeholder={`اكتب سؤالك لـ ${ownerName}...`}
                  className="min-h-[44px] flex-1 rounded-lg border border-[#CEDBF0] bg-white px-3.5 py-2 text-sm text-[#06122B] placeholder-[#526587] focus:border-[#1D56FF] focus:outline-none disabled:opacity-60"
                />
                <button
                  type="submit"
                  disabled={isStreaming || !input.trim()}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#06122B] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1D56FF] disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D56FF]"
                >
                  <span>{isStreaming ? "يرد..." : "إرسال"}</span>
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#3D5275]">
                ملاحظة: الردود هنا استرشادية أولية وقد تحتمل الخطأ؛{" "}
                <a
                  href="#contact"
                  className="font-semibold text-[#1D56FF] underline underline-offset-2 hover:text-[#06122B]"
                >
                  التواصل المباشر
                </a>{" "}
                أفضل للاتفاق النهائي.
              </p>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
