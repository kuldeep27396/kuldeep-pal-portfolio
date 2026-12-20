export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

const responseError = async (response: Response, fallback: string): Promise<Error> => {
  try {
    const result = (await response.json()) as { error?: string };
    if (result.error) return new Error(result.error);
  } catch {
    // Use the fallback when the response is not JSON.
  }
  return new Error(fallback);
};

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
    throw await responseError(response, "The assistant is unavailable right now. Please try again later.");
  }

  const result = (await response.json()) as { content?: string };
  if (!result.content) throw new Error("The assistant returned an empty response.");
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
  const response = await fetch("/api/transcribe", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      audio: toBase64(await audio.arrayBuffer()),
      mimeType: audio.type || "audio/webm",
    }),
  });

  if (!response.ok) {
    throw await responseError(response, "Voice transcription is unavailable right now.");
  }

  const result = (await response.json()) as { text?: string };
  if (!result.text) throw new Error("No speech was detected.");
  return result.text;
};
