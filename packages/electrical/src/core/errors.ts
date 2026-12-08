/**
 * Failures the model can repair from, and the one document every tool returns.
 *
 * @module dsh-engineering-electrical/core/errors
 */

/** One expected failure with the exact next step. */
export class EcadError extends Error {
  constructor(
    readonly code: string,
    message: string,
    readonly fix: string,
    readonly candidates: readonly string[] = [],
    readonly details?: Readonly<Record<string, unknown>>,
  ) {
    super(message)
    this.name = 'EcadError'
  }
}

/** The model-facing failure document. */
export interface FailureDocument {
  readonly ok: false
  readonly error: {
    readonly code: string
    readonly message: string
    readonly fix: string
    readonly candidates: readonly string[]
    readonly details?: Readonly<Record<string, unknown>>
  }
}

/** Convert a thrown value into the failure document; never throws. */
export function failure(error: unknown): FailureDocument {
  if (error instanceof EcadError) {
    return {
      ok: false,
      error: {
        code: error.code,
        message: error.message,
        fix: error.fix,
        candidates: [...error.candidates],
        ...(error.details === undefined ? {} : { details: error.details }),
      },
    }
  }
  if (error instanceof Error && 'code' in error && typeof (error as { code?: unknown }).code === 'string') {
    const code = (error as { code: string }).code
    const fix = 'fix' in error && typeof (error as { fix?: unknown }).fix === 'string'
      ? (error as { fix: string }).fix
      : 'Report the call shape; the failure named no repair step.'
    return { ok: false, error: { code, message: error.message, fix, candidates: [] } }
  }
  const message = error instanceof Error ? error.message : String(error)
  return {
    ok: false,
    error: {
      code: 'INTERNAL',
      message,
      fix: 'This is a bundle defect, not a drawing condition. Report the arguments and the OpenCAD Studio build, then retry once.',
      candidates: [],
    },
  }
}