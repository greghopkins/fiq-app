import { z } from "zod";

export const threadScopeSchema = z.object({
  libId: z.string(),
  searchId: z.string().optional(),
});
export type ThreadScope = z.infer<typeof threadScopeSchema>;

export const threadRowSchema = z.object({
  id: z.string(),
  libId: z.string(),
  searchId: z.string().nullable(),
  /** null = untitled (renders italic muted). */
  name: z.string().nullable(),
  messageCount: z.number().int().nonnegative(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type ThreadRow = z.infer<typeof threadRowSchema>;

export const messageSchema = z.object({
  id: z.string(),
  role: z.enum(["user", "assistant"]),
  text: z.string(),
  /** Patent-id citation chips; resolved to row context via ResultsApi.resolve. */
  citations: z.array(z.object({ patentId: z.string() })),
  createdAt: z.string(),
});
export type Message = z.infer<typeof messageSchema>;

export const threadSchema = threadRowSchema.extend({
  messages: z.array(messageSchema),
});
export type Thread = z.infer<typeof threadSchema>;

export interface ResearchApi {
  listThreads(scope: ThreadScope): Promise<ThreadRow[]>;
  getThread(id: string): Promise<Thread>;
  createThread(scope: ThreadScope): Promise<ThreadRow>;
  /** Streams tokens via onToken; resolves with the final assistant message. */
  sendMessage(
    threadId: string,
    text: string,
    onToken: (t: string) => void
  ): Promise<Message>;
  rename(id: string, name: string): Promise<void>;
  delete(id: string): Promise<void>;
}
