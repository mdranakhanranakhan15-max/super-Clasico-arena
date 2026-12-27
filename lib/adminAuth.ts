import crypto from 'crypto';
import { cookies } from 'next/headers';
import { NextRequest } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import AdminUser, { IAdminUserDocument } from '@/models/AdminUser';
import { AdminPermissions, AdminUserProfile } from '@/lib/types';

export const ADMIN_SESSION_COOKIE = 'sca_admin_session';
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

function getSessionSecret(): string {
  return (
    process.env.ADMIN_SESSION_SECRET ||
    process.env.MONGODB_URI ||
    'super-clasico-arena-admin-session-secret'
  );
}

/**
 * Securely hash a plain-text password using Node's crypto.scryptSync with random 16-byte salt.
 */
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derivedKey = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derivedKey}`;
}

/**
 * Timing-safe verification of a plain-text password against a stored `salt:hash` string.
 */
export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;

  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(expectedHex, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

interface SessionPayload {
  userId: string;
  username: string;
  role: 'main_admin' | 'staff';
  exp: number;
}

export function createSessionToken(user: AdminUserProfile): string {
  const payload: SessionPayload = {
    userId: user.id,
    username: user.username,
    role: user.role,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), 'utf-8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(payloadB64)
    .digest('base64url');
  return `${payloadB64}.${sig}`;
}

export function verifySessionToken(token: string | undefined): SessionPayload | null {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payloadB64, sig] = parts;
  if (!payloadB64 || !sig) return null;

  try {
    const expectedSig = crypto
      .createHmac('sha256', getSessionSecret())
      .update(payloadB64)
      .digest('base64url');

    const sigBuf = Buffer.from(sig);
    const expectedBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
      return null;
    }

    const decoded = JSON.parse(
      Buffer.from(payloadB64, 'base64url').toString('utf-8')
    ) as SessionPayload;

    if (!decoded.userId || !decoded.exp || decoded.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

export function serializeAdminUser(doc: IAdminUserDocument | Record<string, any>): AdminUserProfile {
  const role = doc.role === 'main_admin' ? 'main_admin' : 'staff';
  const permissions: AdminPermissions =
    role === 'main_admin'
      ? { canEdit: true, canDelete: true, canManualBook: true }
      : {
          canEdit: Boolean(doc.permissions?.canEdit ?? true),
          canDelete: Boolean(doc.permissions?.canDelete ?? false),
          canManualBook: Boolean(doc.permissions?.canManualBook ?? true),
        };

  const raw = doc as Record<string, any>;
  return {
    id: raw._id ? String(raw._id) : String(raw.id || ''),
    username: String(raw.username || ''),
    role,
    permissions,
    createdAt: raw.createdAt ? new Date(raw.createdAt).toISOString() : new Date().toISOString(),
  };
}

/**
 * Ensures at least one `main_admin` account exists in MongoDB.
 * Uses ADMIN_USERNAME / ADMIN_PASSWORD env variables, falling back to `admin` / `admin123`.
 */
export async function ensureDefaultMainAdmin(): Promise<void> {
  await connectDB();
  const existingMainAdmin = await AdminUser.findOne({ role: 'main_admin' }).lean();
  if (existingMainAdmin) return;

  const defaultUsername = (process.env.ADMIN_USERNAME || 'admin').trim().toLowerCase();
  const defaultPassword = process.env.ADMIN_PASSWORD || 'admin123';

  try {
    const existingByName = await AdminUser.findOne({ username: defaultUsername });
    if (existingByName) {
      existingByName.role = 'main_admin';
      existingByName.permissions = { canEdit: true, canDelete: true, canManualBook: true };
      await existingByName.save();
      return;
    }

    await AdminUser.create({
      username: defaultUsername,
      passwordHash: hashPassword(defaultPassword),
      role: 'main_admin',
      permissions: {
        canEdit: true,
        canDelete: true,
        canManualBook: true,
      },
    });
  } catch (err: any) {
    // Ignore duplicate race condition if two requests seed simultaneously
    if (err?.code !== 11000) {
      throw err;
    }
  }
}

/**
 * Resolves the currently authenticated AdminUser from the signed HttpOnly cookie
 * and re-reads fresh role & permissions directly from MongoDB.
 */
export async function getAuthenticatedAdmin(req?: NextRequest): Promise<AdminUserProfile | null> {
  try {
    let token: string | undefined;
    if (req) {
      token = req.cookies.get(ADMIN_SESSION_COOKIE)?.value;
    } else {
      const cookieStore = await cookies();
      token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
    }

    const session = verifySessionToken(token);
    if (!session) return null;

    await connectDB();
    const userDoc = await AdminUser.findById(session.userId).lean();
    if (!userDoc) return null;

    return serializeAdminUser(userDoc as Record<string, any>);
  } catch {
    return null;
  }
}

export function getSessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_TTL_SECONDS,
  };
}
