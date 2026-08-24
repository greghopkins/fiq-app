export type DataErrorKind = "network" | "forbidden" | "notFound" | "validation";

const DEFAULT_RETRYABLE: Record<DataErrorKind, boolean> = {
  network: true,
  forbidden: false,
  notFound: false,
  validation: false,
};

/**
 * The one error type that crosses the DAL boundary. Implementations translate
 * transport/validation failures into DataError; UI decides retry affordances
 * from `retryable`.
 */
export class DataError extends Error {
  readonly kind: DataErrorKind;
  readonly retryable: boolean;

  constructor(
    kind: DataErrorKind,
    message: string,
    opts?: { retryable?: boolean; cause?: unknown }
  ) {
    super(message, opts?.cause !== undefined ? { cause: opts.cause } : undefined);
    this.name = "DataError";
    this.kind = kind;
    this.retryable = opts?.retryable ?? DEFAULT_RETRYABLE[kind];
  }
}

export function isDataError(e: unknown): e is DataError {
  return e instanceof DataError;
}
