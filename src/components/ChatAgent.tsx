import { useState, useRef, useEffect } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { motion, AnimatePresence } from "framer-motion";
import { Bot, X, Send, User, Sparkles, MessageCircleQuestion, Mic, Square, Loader2 } from "lucide-react";
import { getChatResponse, transcribeAudio, UserFacingError } from "@/lib/groq";
import { Button } from "@/components/ui/button";
import { EASE_OUT } from "@/lib/motion";

interface Message {
  role: "user" | "assistant";
  content: string;
}

// Escape HTML special characters to prevent XSS from untrusted model output
const escapeHtml = (str: string): string =>
  str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

// Simple markdown-to-html helper for better formatting (HTML-escapes input first)
const formatMessage = (text: string) => {
  const escaped = escapeHtml(text);
  let formatted = escaped.replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold text-foreground">$1</strong>');
  formatted = formatted.replace(/^\s*[-*]\s*(.*)/gm, '<li class="ml-4 list-disc my-1">$1</li>');
  formatted = formatted.replace(/^### (.*)/gm, '<h3 class="text-sm font-semibold mt-3 mb-1 text-primary">$1</h3>');
  formatted = formatted.replace(/\n/g, "<br />");
  return formatted;
};

export const ChatAgent = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "**Hi — I’m Kuldeep’s AI assistant.**\n\nAsk me about his experience, projects, or the stack he works with.",
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isRequestingMic, setIsRequestingMic] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [voiceError, setVoiceError] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const captureSessionRef = useRef(0);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSend = async () => {
    if (!input.trim() || isLoading || isRecording || isTranscribing || isRequestingMic) return;

    const userMessage: Message = { role: "user", content: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const response = await getChatResponse([...messages, userMessage]);
      setMessages((prev) => [...prev, { role: "assistant", content: response }]);
    } catch (error) {
      const message =
        error instanceof UserFacingError
          ? error.message
          : "The assistant is unavailable right now — please try again in a moment.";
      if (!(error instanceof UserFacingError)) console.error("[chat] request failed", error);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: message,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const transcribeRecording = async (audio: Blob) => {
    setIsTranscribing(true);
    try {
      const text = await transcribeAudio(audio);
      setInput((current) => (current.trim() ? `${current.trim()} ${text}` : text));
    } catch (error) {
      const message =
        error instanceof UserFacingError
          ? error.message
          : "Voice transcription is unavailable right now.";
      if (!(error instanceof UserFacingError)) console.error("[voice] transcription failed", error);
      setVoiceError(message);
    } finally {
      setIsTranscribing(false);
    }
  };

  const stopRecording = () => {
    if (recorderRef.current?.state === "recording") {
      recorderRef.current.stop();
    }
  };

  const startRecording = async () => {
    setVoiceError("");
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setVoiceError("Voice input is not supported in this browser.");
      return;
    }
    if (isRequestingMic || recorderRef.current) return;

    const session = ++captureSessionRef.current;
    setIsRequestingMic(true);

    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      if (session === captureSessionRef.current) {
        setIsRequestingMic(false);
        setVoiceError("Microphone access was denied or unavailable.");
      }
      return;
    }

    // The chat may have closed while the permission prompt was pending.
    if (session !== captureSessionRef.current) {
      stream.getTracks().forEach((track) => track.stop());
      return;
    }

    try {
      streamRef.current = stream;
      const supportedType = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"].find((type) =>
        MediaRecorder.isTypeSupported(type),
      );
      const recorder = supportedType ? new MediaRecorder(stream, { mimeType: supportedType }) : new MediaRecorder(stream);
      const chunks: BlobPart[] = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunks.push(event.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((track) => track.stop());
        recorderRef.current = null;
        streamRef.current = null;
        setIsRecording(false);
        setIsRequestingMic(false);
        if (session !== captureSessionRef.current) return;
        const audio = new Blob(chunks, { type: recorder.mimeType || supportedType || "audio/webm" });
        if (audio.size > 0) void transcribeRecording(audio);
        else setVoiceError("No audio was recorded.");
      };

      recorderRef.current = recorder;
      recorder.start();
      setIsRequestingMic(false);
      setIsRecording(true);
    } catch {
      stream.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      recorderRef.current = null;
      if (session === captureSessionRef.current) {
        setIsRequestingMic(false);
        setVoiceError("Microphone access was denied or unavailable.");
      }
    }
  };

  useEffect(() => {
    return () => {
      captureSessionRef.current += 1;
      const recorder = recorderRef.current;
      if (recorder) {
        recorder.ondataavailable = null;
        recorder.onstop = null;
        if (recorder.state !== "inactive") recorder.stop();
        recorder.stream.getTracks().forEach((track) => track.stop());
      }
      streamRef.current?.getTracks().forEach((track) => track.stop());
      recorderRef.current = null;
      streamRef.current = null;
    };
  }, []);

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <DialogPrimitive.Root
        open={isOpen}
        onOpenChange={(open) => {
          if (!open) {
            captureSessionRef.current += 1;
            setIsRequestingMic(false);
            stopRecording();
          }
          setIsOpen(open);
        }}
      >
        <AnimatePresence>
          {!isOpen && (
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ duration: 0.2, ease: EASE_OUT }}
              className="group"
            >
              {/* The trigger wraps a plain button: a Radix slot and framer-motion never share an element */}
              <DialogPrimitive.Trigger asChild>
                <button
                  type="button"
                  aria-label="Open the AI assistant chat"
                  className="flex h-14 w-14 items-center justify-center rounded-2xl border border-primary/15 bg-gradient-to-br from-card via-card to-accent/50 shadow-lift transition-transform hover:scale-[1.03]"
                >
                  <Bot className="h-7 w-7 text-primary" aria-hidden="true" />
                  {/* No status dot: nothing on the page can know whether the assistant is
                      reachable, and a green dot would claim it anyway (see the label note below) */}
                </button>
              </DialogPrimitive.Trigger>

              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-11 right-0 whitespace-nowrap rounded-lg border border-border/70 bg-card px-3 py-1.5 text-xs font-medium opacity-0 shadow-soft transition-opacity group-hover:opacity-100"
              >
                Ask Kuldeep&rsquo;s AI assistant
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Open/close motion runs in CSS on Radix's data-state, so the exit plays before unmount */}
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-foreground/20 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:fade-in-0 data-[state=closed]:fade-out-0 data-[state=open]:duration-150 data-[state=closed]:duration-150" />

          <DialogPrimitive.Content className="fixed inset-x-0 bottom-0 z-50 flex h-[92dvh] flex-col overflow-hidden rounded-t-2xl border border-border/70 bg-card shadow-lift data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:fade-in-0 data-[state=closed]:fade-out-0 data-[state=open]:slide-in-from-bottom-6 data-[state=closed]:slide-out-to-bottom-6 data-[state=open]:duration-200 data-[state=closed]:duration-200 sm:inset-x-auto sm:right-6 sm:bottom-6 sm:h-[600px] sm:max-h-[calc(100vh-7.5rem)] sm:w-[420px] sm:rounded-2xl">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-border/50 px-5 py-4">
              <div className="flex items-center gap-3.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-tone-ai-bg text-tone-ai-fg">
                  <Bot className="h-5 w-5" aria-hidden="true" />
                </div>
                {/* No "Online" label: nothing on the page can know whether the assistant is reachable */}
                <DialogPrimitive.Title className="text-base font-semibold">
                  Kuldeep&rsquo;s AI Assistant
                </DialogPrimitive.Title>
              </div>
              <DialogPrimitive.Close asChild>
                <Button variant="ghost" size="icon" aria-label="Close chat">
                  <X className="h-5 w-5" aria-hidden="true" />
                </Button>
              </DialogPrimitive.Close>
            </div>

            {/* Messages */}
            <DialogPrimitive.Description className="sr-only">
              Ask questions about Kuldeep Pal’s experience, projects, and skills.
            </DialogPrimitive.Description>
            <div ref={scrollRef} className="flex-1 space-y-5 overflow-y-auto p-5">
              {messages.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div className={`flex max-w-[85%] gap-2.5 ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}>
                    <div
                      className={`mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                        msg.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"
                      }`}
                      aria-hidden="true"
                    >
                      {msg.role === "user" ? <User className="h-3.5 w-3.5" /> : <Sparkles className="h-3.5 w-3.5 text-primary" />}
                    </div>
                    <div
                      className={`rounded-2xl p-3.5 text-sm leading-relaxed ${
                        msg.role === "user"
                          ? "rounded-tr-sm bg-primary text-primary-foreground"
                          : "rounded-tl-sm bg-muted/60 text-foreground"
                      }`}
                      dangerouslySetInnerHTML={{ __html: formatMessage(msg.content) }}
                    />
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="flex gap-2.5">
                    <div className="mt-1 flex h-7 w-7 items-center justify-center rounded-lg bg-muted" aria-hidden="true">
                      <Sparkles className="h-3.5 w-3.5 text-primary" />
                    </div>
                    <div className="flex items-center gap-1.5 rounded-2xl rounded-tl-sm bg-muted/60 p-3.5" aria-label="Assistant is typing">
                      <div className="h-1.5 w-1.5 animate-typing-dot rounded-full bg-primary [animation-delay:-0.3s]" />
                      <div className="h-1.5 w-1.5 animate-typing-dot rounded-full bg-primary [animation-delay:-0.15s]" />
                      <div className="h-1.5 w-1.5 animate-typing-dot rounded-full bg-primary" />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Input */}
            <div className="border-t border-border/50 p-4">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSend();
                }}
                className="relative"
              >
                <label htmlFor="chat-input" className="sr-only">
                  Ask the AI assistant a question
                </label>
                <input
                  id="chat-input"
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask about Kuldeep’s work, skills, or projects…"
                  enterKeyHint="send"
                  autoComplete="off"
                  // 16px on phones (iOS zooms the page under a smaller focused field);
                  // the outline is the field's only edge, so it needs 3:1 like the form's
                  className="h-[52px] w-full rounded-xl border border-input bg-background pl-4 pr-24 text-base transition-colors placeholder:text-muted-foreground focus:border-primary focus:outline-none sm:text-sm"
                />
                <button
                  type="button"
                  disabled={isLoading || isTranscribing || isRequestingMic}
                  aria-label={isRecording ? "Stop recording" : "Start voice input"}
                  aria-pressed={isRecording}
                  title={isRecording ? "Stop recording" : "Speak your question"}
                  onClick={isRecording ? stopRecording : startRecording}
                  className={`absolute right-12 top-1 flex h-11 w-11 items-center justify-center rounded-lg transition-colors disabled:opacity-40 ${
                    isRecording ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  {isTranscribing || isRequestingMic ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : isRecording ? (
                    <Square className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Mic className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
                {/* 44×44, whatever the input's height */}
                <button
                  type="submit"
                  disabled={!input.trim() || isLoading || isRecording || isTranscribing || isRequestingMic}
                  aria-label="Send message"
                  className="absolute right-1 top-1 flex h-11 w-11 items-center justify-center rounded-lg bg-primary text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-40"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                </button>
              </form>
              {voiceError && (
                <p className="mt-2 text-xs text-destructive" role="alert">
                  {voiceError}
                </p>
              )}
              <div className="mt-3 flex items-center gap-1.5">
                <MessageCircleQuestion className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
                <span className="text-xs text-muted-foreground">
                  Answers are AI-generated from Kuldeep’s public profile.
                </span>
              </div>
            </div>
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    </div>
  );
};
