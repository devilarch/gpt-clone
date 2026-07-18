import { auth } from "@clerk/nextjs/server";
import { getPrisma } from "@/lib/db";
import { getDeepSeekStream } from "@/lib/deepseek";

export async function POST(req) {
  try {
    const prisma = getPrisma();
    const { userId } = await auth();
    if (!userId) {
      return new Response("Unauthorized", { status: 401 });
    }

    const { conversationId } = await req.json();
    if (!conversationId) {
      return new Response("Missing conversationId", { status: 400 });
    }

    // Retrieve conversation and verify ownership
    const conversation = await prisma.conversation.findFirst({
      where: { id: conversationId, userId },
      include: {
        messages: {
          orderBy: { createdAt: "asc" },
        },
      },
    });

    if (!conversation) {
      return new Response("Conversation not found", { status: 404 });
    }

    // Format messages for DeepSeek API
    const formattedMessages = conversation.messages.map((m) => ({
      role: m.role,
      content: m.content,
    }));

    // Start DeepSeek stream
    console.log('[chat] Starting DeepSeek stream, model:', conversation.model, 'msgs:', formattedMessages.length);
    const deepSeekStream = await getDeepSeekStream({
      messages: formattedMessages,
      model: conversation.model,
    });

    const encoder = new TextEncoder();
    const decoder = new TextDecoder();
    let assistantReply = "";

    // Use a TransformStream to process SSE → plain text in real-time
    const transformStream = new TransformStream({
      async transform(chunk, controller) {
        const chunkText = decoder.decode(chunk, { stream: true });
        const lines = chunkText.split("\n");

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const dataStr = line.slice(6).trim();
            if (!dataStr || dataStr === "[DONE]") continue;

            try {
              const dataJson = JSON.parse(dataStr);
              // DeepSeek v4 with thinking enabled may return reasoning_content AND/OR content
              const content = dataJson.choices?.[0]?.delta?.content || "";
              if (content) {
                assistantReply += content;
                controller.enqueue(encoder.encode(content));
              }
            } catch (err) {
              // Skip non-JSON lines (partial buffers, etc.)
            }
          }
        }
      },
      async flush(controller) {
        console.log('[chat] Stream finished, total reply length:', assistantReply.length);
        // Save the complete assistant reply to database
        if (assistantReply.trim()) {
          try {
            await prisma.message.create({
              data: {
                conversationId,
                role: "assistant",
                content: assistantReply,
              },
            });
            await prisma.conversation.update({
              where: { id: conversationId },
              data: { updatedAt: new Date() },
            });
            console.log('[chat] Saved assistant reply to DB');
          } catch (dbErr) {
            console.error("Failed to save reply to database:", dbErr);
          }
        }
      },
    });

    // Pipe DeepSeek stream through the transform
    deepSeekStream.pipeTo(transformStream.writable).catch((err) => {
      console.error('[chat] Pipe error:', err);
      // Try to save partial reply even on error
      if (assistantReply.trim()) {
        prisma.message.create({
          data: { conversationId, role: "assistant", content: assistantReply },
        }).catch(() => {});
      }
    });

    return new Response(transformStream.readable, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        "X-Accel-Buffering": "no",
      },
    });

  } catch (error) {
    console.error("Error in /api/chat:", error);
    return new Response(error.message || "Internal Server Error", { status: 500 });
  }
}
