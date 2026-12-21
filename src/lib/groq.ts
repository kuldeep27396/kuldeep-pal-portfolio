export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

/** Error with a message that is safe to show directly to a visitor. */
export class UserFacingError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "UserFacingError";
  }
}

const CHAT_UNAVAILABLE = "The assistant is unavailable right now. Please try again in a moment.";
const CHAT_RATE_LIMITED = "The assistant is temporarily rate-limited. Please try again later.";
const TRANSCRIBE_UNAVAILABLE = "Voice transcription is unavailable right now.";
const TRANSCRIBE_RATE_LIMITED = "Voice transcription is temporarily rate-limited. Please try again.";
const MAX_AUDIO_BYTES = 3 * 1024 * 1024;

const responseError = (response: Response, fallback: string, rateLimited: string): UserFacingError =>
  new UserFacingError(response.status === 429 ? rateLimited : fallback);

/**
 * Calls the server-side Groq chat proxy. The Groq key never reaches the browser.
 */
export const getChatResponse = async (messages: ChatMessage[]): Promise<string> => {
  const response = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages: messages.slice(-20) }),
  });

  if (!response.ok) {
    throw responseError(response, CHAT_UNAVAILABLE, CHAT_RATE_LIMITED);
  }

  const result = (await response.json()) as { content?: string };
  if (!result.content) throw new UserFacingError("The assistant returned an empty response.");
  return result.content;
};

const toBase64 = (buffer: ArrayBuffer): string => {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (let offset = 0; offset < bytes.length; offset += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + 0x8000));
  }
  return btoa(binary);
};

/**
 * Sends a browser recording to the server-side Groq Whisper proxy.
 */
export const transcribeAudio = async (audio: Blob): Promise<string> => {
  if (audio.size > MAX_AUDIO_BYTES) {
    throw new UserFacingError("That recording is too large. Please record a shorter message and try again.");
  }

  const response = await fetch("/api/transcribe", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      audio: toBase64(await audio.arrayBuffer()),
      mimeType: audio.type || "audio/webm",
    }),
  });

  if (!response.ok) {
    throw responseError(response, TRANSCRIBE_UNAVAILABLE, TRANSCRIBE_RATE_LIMITED);
  }

  const result = (await response.json()) as { text?: string };
  if (!result.text) throw new UserFacingError("No speech was detected. Please try again.");
  return result.text;
};
