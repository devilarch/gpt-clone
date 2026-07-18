"use server"

import { auth } from "@clerk/nextjs/server";
import { getPrisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

// Helper to assert authentication and return userId
async function getUserId() {
  const { userId } = await auth();
  if (!userId) {
    throw new Error("Unauthorized");
  }
  return userId;
}

export async function getConversations() {
  try {
    const prisma = getPrisma();
    const userId = await getUserId();
    return await prisma.conversation.findMany({
      where: { userId },
      orderBy: { updatedAt: "desc" },
    });
  } catch (error) {
    console.error("Failed to get conversations:", error);
    return [];
  }
}

export async function getConversationWithMessages(conversationId) {
  try {
    const prisma = getPrisma();
    const userId = await getUserId();
    const conversation = await prisma.conversation.findUnique({
      where: { id: conversationId, userId },
      include: {
        messages: {
          orderBy: { createdAt: "asc" },
        },
      },
    });
    return conversation;
  } catch (error) {
    console.error("Failed to get conversation with messages:", error);
    return null;
  }
}

export async function createConversation(firstMessageContent, model = "deepseek-v4-flash") {
  try {
    const prisma = getPrisma();
    console.log("createConversation ENV CHECK:", {
      dbUrl: process.env['DATABASE_URL'] ? "SET (length: " + process.env['DATABASE_URL'].length + ")" : "UNSET",
      NODE_ENV: process.env['NODE_ENV']
    });
    
    const userId = await getUserId();
    
    // Generate clean title from prompt (up to 40 characters)
    let title = firstMessageContent.trim();
    if (title.length > 40) {
      title = title.substring(0, 40) + "...";
    }
    if (!title) {
      title = "New Chat";
    }

    const conversation = await prisma.conversation.create({
      data: {
        title,
        userId,
        model,
        messages: {
          create: {
            role: "user",
            content: firstMessageContent,
          },
        },
      },
    });

    revalidatePath("/");
    return { conversationId: conversation.id };
  } catch (error) {
    console.error("Failed to create conversation:", error);
    throw new Error("Failed to create conversation: " + error.message);
  }
}

export async function addMessage(conversationId, content, role) {
  try {
    const prisma = getPrisma();
    const userId = await getUserId();
    
    // Verify conversation ownership
    const conversation = await prisma.conversation.findFirst({
      where: { id: conversationId, userId },
    });

    if (!conversation) {
      throw new Error("Conversation not found");
    }

    const message = await prisma.message.create({
      data: {
        conversationId,
        content,
        role,
      },
    });

    // Touch conversation to update updatedAt
    await prisma.conversation.update({
      where: { id: conversationId },
      data: { updatedAt: new Date() },
    });

    revalidatePath("/");
    return message;
  } catch (error) {
    console.error("Failed to add message:", error);
    throw new Error("Failed to add message: " + error.message);
  }
}

export async function renameConversation(conversationId, title) {
  try {
    const prisma = getPrisma();
    const userId = await getUserId();
    
    await prisma.conversation.updateMany({
      where: { id: conversationId, userId },
      data: { title },
    });

    revalidatePath("/");
    return { success: true };
  } catch (error) {
    console.error("Failed to rename conversation:", error);
    throw new Error("Failed to rename conversation: " + error.message);
  }
}

export async function deleteConversation(conversationId) {
  try {
    const prisma = getPrisma();
    const userId = await getUserId();
    
    // Delete conversation (messages are cascadingly deleted)
    await prisma.conversation.deleteMany({
      where: { id: conversationId, userId },
    });

    revalidatePath("/");
    return { success: true };
  } catch (error) {
    console.error("Failed to delete conversation:", error);
    throw new Error("Failed to delete conversation: " + error.message);
  }
}

export async function clearAllConversations() {
  try {
    const prisma = getPrisma();
    const userId = await getUserId();
    
    await prisma.conversation.deleteMany({
      where: { userId },
    });

    revalidatePath("/");
    return { success: true };
  } catch (error) {
    console.error("Failed to clear conversations:", error);
    throw new Error("Failed to clear conversations: " + error.message);
  }
}
