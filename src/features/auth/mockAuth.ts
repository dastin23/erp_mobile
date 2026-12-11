/**
 * Mock authentication.
 *
 * Replace this module with the real API client when the backend is ready. The
 * screen only depends on this function signature, so the UI stays unchanged.
 */

export type Session = {
  email: string
  signedInAt: string
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const MIN_PASSWORD_LENGTH = 8
const REQUEST_DELAY_MS = 900

function delay(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds))
}

export class AuthError extends Error {
  constructor(public readonly code: 'invalid-email' | 'invalid-password') {
    super(code)
    this.name = 'AuthError'
  }
}

export async function signIn(email: string, password: string): Promise<Session> {
  await delay(REQUEST_DELAY_MS)

  if (!EMAIL_PATTERN.test(email)) throw new AuthError('invalid-email')
  if (password.length < MIN_PASSWORD_LENGTH) throw new AuthError('invalid-password')

  return { email, signedInAt: new Date().toISOString() }
}
