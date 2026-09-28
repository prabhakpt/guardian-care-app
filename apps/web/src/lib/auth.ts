// Validate JWT_SECRET is set at module load time
if (!process.env.JWT_SECRET) {
  throw new Error(
    'CRITICAL SECURITY ERROR: JWT_SECRET environment variable is not set. ' +
    'Please set JWT_SECRET in your .env file before starting the application.'
  );
}

const JWT_SECRET = process.env.JWT_SECRET;
const TOKEN_EXPIRY = process.env.JWT_EXPIRES_IN || '1h';

async function getJwtModule() {
  const mod = await import('jsonwebtoken')
  // Support both ESM default and CommonJS shape
  return (mod as any).default ? (mod as any).default : mod
}

export async function signToken(payload: Record<string, any>) {
  const jwt = await getJwtModule()
  return jwt.sign(payload, JWT_SECRET, { expiresIn: TOKEN_EXPIRY })
}

export async function verifyToken(token: string) {
  const jwt = await getJwtModule()
  try {
    return jwt.verify(token, JWT_SECRET) as Record<string, any>
  } catch (err) {
    throw err
  }
}

export function getTokenFromHeader(authHeader?: string | null) {
  if (!authHeader) return null
  const parts = authHeader.split(' ')
  if (parts.length !== 2) return null
  const [scheme, token] = parts
  if (!/^Bearer$/i.test(scheme)) return null
  return token
}
