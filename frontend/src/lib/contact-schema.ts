import { z } from "zod";

/** Validation rules from docs/API.md (POST /contact). Messages are error codes translated by the UI. */
export const contactSchema = z.object({
  name: z.string().trim().min(2, "name").max(100, "name"),
  email: z.string().trim().max(254, "email").pipe(z.email("email")),
  message: z.string().trim().min(10, "message").max(3000, "message"),
  website: z.string().max(200).optional().default(""),
});

export type ContactInput = z.infer<typeof contactSchema>;
export type ContactField = "name" | "email" | "message";

export function fieldErrors(input: unknown): Partial<Record<ContactField, string>> {
  const result = contactSchema.safeParse(input);
  if (result.success) return {};
  const errors: Partial<Record<ContactField, string>> = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] as ContactField | undefined;
    if (field && field !== ("website" as string) && !errors[field]) errors[field] = issue.message;
  }
  return errors;
}
