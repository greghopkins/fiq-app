import type { z } from "zod";
import { DataError } from "../contracts/errors";

/** Zod at the contract boundary; failures surface as typed DataError. */
export function parseOrThrow<S extends z.ZodType>(
  schema: S,
  value: unknown,
  what: string
): z.infer<S> {
  const result = schema.safeParse(value);
  if (!result.success) {
    throw new DataError(
      "validation",
      `Invalid ${what}: ${result.error.issues
        .map((i) => `${i.path.join(".") || "(root)"} ${i.message}`)
        .join("; ")}`,
      { cause: result.error }
    );
  }
  return result.data;
}
