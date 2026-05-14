import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import type { HttpBindings } from "@hono/node-server";
import { fetchRequestHandler } from "@trpc/server/adapters/fetch";
import { appRouter } from "./router";
import { createContext } from "./context";
import { env } from "./lib/env";
import { generateRuleBasedResponse } from "./routers/chat";

const app = new Hono<{ Bindings: HttpBindings }>();

app.use(bodyLimit({ maxSize: 50 * 1024 * 1024 }));

// Chat endpoint - direct Hono route
app.post("/api/chat", async (c) => {
  try {
    const { message, history } = await c.req.json();

    if (!message || message.trim().length === 0) {
      return c.json({ error: "Message is required" }, 400);
    }

    // Rule-based response
    const response = generateRuleBasedResponse(message);
    return c.json({ success: true, response });
  } catch (error) {
    console.error("Chat API Error:", error);
    return c.json(
      {
        error: error instanceof Error ? error.message : "Chat failed",
      },
      500
    );
  }
});

// TTS endpoint - direct Hono route (returns binary audio)
app.post("/api/tts", async (c) => {
  try {
    const { text } = await c.req.json();

    if (!text || text.trim().length === 0) {
      return c.json({ error: "Text is required" }, 400);
    }

    const trimmedText = text.trim();
    const chunks = splitTextIntoChunks(trimmedText, 180);

    if (chunks.length === 1) {
      const audioBuffer = await fetchGoogleTTS(chunks[0]);
      return new Response(audioBuffer, {
        status: 200,
        headers: {
          "Content-Type": "audio/mpeg",
          "Content-Length": audioBuffer.length.toString(),
          "Cache-Control": "public, max-age=86400",
        },
      });
    }

    // Multiple chunks - concatenate
    const audioBuffers: Buffer[] = [];
    for (const chunk of chunks) {
      const buffer = await fetchGoogleTTS(chunk);
      audioBuffers.push(buffer);
    }

    const combinedBuffer = Buffer.concat(audioBuffers);

    return new Response(combinedBuffer, {
      status: 200,
      headers: {
        "Content-Type": "audio/mpeg",
        "Content-Length": combinedBuffer.length.toString(),
        "Cache-Control": "public, max-age=86400",
      },
    });
  } catch (error) {
    console.error("TTS API Error:", error);
    return c.json(
      {
        error: error instanceof Error ? error.message : "TTS generation failed",
      },
      500
    );
  }
});

async function fetchGoogleTTS(text: string): Promise<Buffer> {
  const encodedText = encodeURIComponent(text);
  const url = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodedText}&tl=ar&client=tw-ob&ttsspeed=0.8`;

  const response = await fetch(url, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      Accept: "audio/mpeg, audio/*",
      "Accept-Language": "ar-EG,ar;q=0.9,en;q=0.8",
      Referer: "https://translate.google.com/",
    },
  });

  if (!response.ok) {
    throw new Error(`Google TTS failed: ${response.status} ${response.statusText}`);
  }

  const arrayBuffer = await response.arrayBuffer();
  return Buffer.from(new Uint8Array(arrayBuffer));
}

function splitTextIntoChunks(text: string, maxLength: number): string[] {
  const chunks: string[] = [];
  const sentences = text.split(/(?<=[.!؟،\n])\s*/g);
  let currentChunk = "";

  for (const sentence of sentences) {
    if ((currentChunk + " " + sentence).trim().length <= maxLength) {
      currentChunk = currentChunk
        ? (currentChunk + " " + sentence).trim()
        : sentence.trim();
    } else {
      if (currentChunk) chunks.push(currentChunk.trim());
      if (sentence.length > maxLength) {
        const parts = sentence.split(/(?<=،)\s*/g);
        let subChunk = "";
        for (const part of parts) {
          if ((subChunk + " " + part).trim().length <= maxLength) {
            subChunk = subChunk ? (subChunk + " " + part).trim() : part.trim();
          } else {
            if (subChunk) chunks.push(subChunk.trim());
            subChunk = part.trim();
          }
        }
        currentChunk = subChunk;
      } else {
        currentChunk = sentence.trim();
      }
    }
  }
  if (currentChunk) chunks.push(currentChunk.trim());

  return chunks.length > 0 ? chunks : [text.substring(0, maxLength)];
}

// tRPC routes
app.use("/api/trpc/*", async (c) => {
  return fetchRequestHandler({
    endpoint: "/api/trpc",
    req: c.req.raw,
    router: appRouter,
    createContext,
  });
});

app.all("/api/*", (c) => c.json({ error: "Not Found" }, 404));

export default app;

if (env.isProduction) {
  const { serve } = await import("@hono/node-server");
  const { serveStaticFiles } = await import("./lib/vite");
  serveStaticFiles(app);

  const port = parseInt(process.env.PORT || "3000");
  serve({ fetch: app.fetch, port }, () => {
    console.log(`Server running on http://localhost:${port}/`);
  });
}
