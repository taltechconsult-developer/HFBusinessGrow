import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';

type ProtectedRole = 'admin' | 'vendor';

interface StoredCredential {
  email: string;
  passwordHash: string; // format: scrypt$<saltHex>$<hashHex>
  displayName: string;
  vendorId?: string;
  createdAt: string;
}

interface AuthStore {
  admin: StoredCredential | null;
  vendor: StoredCredential | null;
  vendors: StoredCredential[];
}

interface SessionPayload {
  sub: string;
  role: ProtectedRole;
  displayName: string;
  vendorId?: string;
  exp: number;
}

const PORT = 3000;
const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours
const SESSION_SECRET =
  process.env.AUTH_SESSION_SECRET || crypto.randomBytes(32).toString('hex');

const DATA_DIR = path.resolve(process.cwd(), '.data');
const AUTH_STORE_FILE = path.resolve(DATA_DIR, 'auth-store.json');

// Sliding-window brute-force guard per IP
const attemptBuckets = new Map<string, number[]>();
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX_ATTEMPTS = 15;

function checkRateLimit(req: Request, res: Response, next: NextFunction): void {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const existing = (attemptBuckets.get(ip) || []).filter(
    (ts) => now - ts < RATE_LIMIT_WINDOW_MS
  );
  if (existing.length >= RATE_LIMIT_MAX_ATTEMPTS) {
    res.status(429).json({
      error: 'Too many authentication attempts. Please wait a few minutes and try again.',
    });
    return;
  }
  existing.push(now);
  attemptBuckets.set(ip, existing);
  next();
}

function loadAuthStore(): AuthStore {
  try {
    if (!fs.existsSync(AUTH_STORE_FILE)) {
      return { admin: null, vendor: null, vendors: [] };
    }
    const raw = fs.readFileSync(AUTH_STORE_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<AuthStore>;
    return {
      admin: parsed.admin || null,
      vendor: parsed.vendor || null,
      vendors: Array.isArray(parsed.vendors) ? parsed.vendors : [],
    };
  } catch {
    return { admin: null, vendor: null, vendors: [] };
  }
}

function saveAuthStore(store: AuthStore): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
  }
  const tmpFile = `${AUTH_STORE_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(store, null, 2), {
    encoding: 'utf8',
    mode: 0o600,
  });
  fs.renameSync(tmpFile, AUTH_STORE_FILE);
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

function verifyPasswordHash(password: string, storedHash: string): boolean {
  const parts = storedHash.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, expectedHex] = parts;
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  const expectedBuf = Buffer.from(expectedHex, 'hex');
  if (derivedBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(derivedBuf, expectedBuf);
}

function constantTimeEquals(a: string, b: string): boolean {
  const digestA = crypto.createHash('sha256').update(a).digest();
  const digestB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(digestA, digestB);
}

function signSessionToken(payload: SessionPayload): string {
  const body = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(body)
    .digest('base64url');
  return `${body}.${sig}`;
}

function verifySessionToken(token: string): SessionPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(body)
    .digest('base64url');
  const sigBuf = Buffer.from(sig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(body, 'base64url').toString('utf8')
    ) as SessionPayload;
    if (!parsed || typeof parsed.exp !== 'number' || Date.now() > parsed.exp) {
      return null;
    }
    if (parsed.role !== 'admin' && parsed.role !== 'vendor') return null;
    return parsed;
  } catch {
    return null;
  }
}

function cleanEnvValue(raw?: string): string {
  const trimmed = (raw || '').trim();
  if (
    trimmed.length >= 2 &&
    ((trimmed.startsWith('"') && trimmed.endsWith('"')) ||
      (trimmed.startsWith("'") && trimmed.endsWith("'")))
  ) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

function getEnvCredentials(role: ProtectedRole): {
  email: string;
  passcode: string;
  rawTrimmedPasscode: string;
  hasCustomEmail: boolean;
} | null {
  const rawPasscode =
    role === 'admin' ? process.env.ADMIN_PASSCODE : process.env.VENDOR_PASSCODE;
  const passcode = cleanEnvValue(rawPasscode);
  if (!passcode) return null;

  const rawEmail =
    role === 'admin'
      ? process.env.ADMIN_LOGIN_EMAIL
      : process.env.VENDOR_LOGIN_EMAIL;
  const customEmail = cleanEnvValue(rawEmail).toLowerCase();
  const hasCustomEmail = Boolean(customEmail);
  const email = hasCustomEmail
    ? customEmail
    : role === 'admin'
    ? 'admin@hfbg.ng'
    : 'vendor@hfbg.ng';

  return {
    email,
    passcode,
    rawTrimmedPasscode: (rawPasscode || '').trim(),
    hasCustomEmail,
  };
}

function isRoleConfigured(role: ProtectedRole, store: AuthStore): boolean {
  if (getEnvCredentials(role) !== null) return true;
  if (role === 'admin') return Boolean(store.admin);
  return Boolean(store.vendor) || store.vendors.length > 0;
}

function normalizeEmail(input: unknown): string {
  return typeof input === 'string' ? input.trim().toLowerCase() : '';
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 160;
}

async function startServer(): Promise<void> {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));

  // Auth Status: tells client whether Admin / Vendor HQ first-run setup is still available
  app.get('/api/auth/status', (_req: Request, res: Response) => {
    const store = loadAuthStore();
    const adminEnv = getEnvCredentials('admin');
    const vendorEnv = getEnvCredentials('vendor');
    res.json({
      adminConfigured: isRoleConfigured('admin', store),
      vendorConfigured: isRoleConfigured('vendor', store),
      adminViaEnv: adminEnv !== null,
      vendorViaEnv: vendorEnv !== null,
      adminCustomEmail: Boolean(adminEnv?.hasCustomEmail),
      vendorCustomEmail: Boolean(vendorEnv?.hasCustomEmail),
    });
  });

  // One-Time First-Run Setup for Admin or Vendor HQ (locked once claimed or configured via env)
  app.post('/api/auth/setup', checkRateLimit, (req: Request, res: Response) => {
    const role = req.body?.role;
    const email = normalizeEmail(req.body?.email);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const displayName =
      typeof req.body?.displayName === 'string' && req.body.displayName.trim()
        ? req.body.displayName.trim().slice(0, 80)
        : role === 'admin'
        ? 'HFBG HQ Admin'
        : 'Lagos Luxury Woodworks';

    if (role !== 'admin' && role !== 'vendor') {
      res.status(400).json({ error: 'Invalid portal role specified.' });
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Please enter a valid business email address.' });
      return;
    }
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({
        error: 'Password must be between 8 and 128 characters long.',
      });
      return;
    }

    const store = loadAuthStore();
    if (getEnvCredentials(role) !== null) {
      res.status(409).json({
        error: 'Credentials for this portal are already configured via environment secrets.',
      });
      return;
    }
    if ((role === 'admin' && store.admin) || (role === 'vendor' && store.vendor)) {
      res.status(409).json({
        error: 'This portal has already been claimed. Please sign in with your credentials.',
      });
      return;
    }

    const credential: StoredCredential = {
      email,
      passwordHash: hashPassword(password),
      displayName,
      vendorId: role === 'vendor' ? 'v1' : undefined,
      createdAt: new Date().toISOString(),
    };

    if (role === 'admin') {
      store.admin = credential;
    } else {
      store.vendor = credential;
    }
    saveAuthStore(store);

    const token = signSessionToken({
      sub: email,
      role,
      displayName: credential.displayName,
      vendorId: credential.vendorId,
      exp: Date.now() + SESSION_TTL_MS,
    });

    res.status(201).json({
      token,
      user: {
        email,
        role,
        displayName: credential.displayName,
        vendorId: credential.vendorId,
      },
    });
  });

  // Register a new Vendor HQ workshop account with scrypt password hashing
  app.post('/api/auth/register-vendor', checkRateLimit, (req: Request, res: Response) => {
    const email = normalizeEmail(req.body?.email);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const displayName =
      typeof req.body?.businessName === 'string' && req.body.businessName.trim()
        ? req.body.businessName.trim().slice(0, 100)
        : '';
    const vendorId =
      typeof req.body?.vendorId === 'string' && req.body.vendorId.trim()
        ? req.body.vendorId.trim().slice(0, 64)
        : `v-${Date.now()}`;

    if (!displayName) {
      res.status(400).json({ error: 'Business name is required.' });
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Please provide a valid business email address.' });
      return;
    }
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({
        error: 'Vendor password must be between 8 and 128 characters long.',
      });
      return;
    }

    const store = loadAuthStore();
    const emailTaken =
      store.vendor?.email === email ||
      store.vendors.some((v) => v.email === email) ||
      store.admin?.email === email;

    if (emailTaken) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const newVendorCred: StoredCredential = {
      email,
      passwordHash: hashPassword(password),
      displayName,
      vendorId,
      createdAt: new Date().toISOString(),
    };
    store.vendors.push(newVendorCred);
    saveAuthStore(store);

    const token = signSessionToken({
      sub: email,
      role: 'vendor',
      displayName,
      vendorId,
      exp: Date.now() + SESSION_TTL_MS,
    });

    res.status(201).json({
      token,
      user: {
        email,
        role: 'vendor' as const,
        displayName,
        vendorId,
      },
    });
  });

  // Portal Login Route (Admin or Vendor HQ)
  app.post('/api/auth/login', checkRateLimit, (req: Request, res: Response) => {
    const role = req.body?.role;
    const email = normalizeEmail(req.body?.email);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (role !== 'admin' && role !== 'vendor') {
      res.status(400).json({ error: 'Invalid portal role.' });
      return;
    }
    if (!isValidEmail(email) || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }

    const store = loadAuthStore();
    const envCreds = getEnvCredentials(role);

    // 1. Environment-configured credentials take precedence if set
    if (envCreds) {
      const emailOk = constantTimeEquals(email, envCreds.email);
      const cleanedInputPass = cleanEnvValue(password);
      const passOk =
        constantTimeEquals(password, envCreds.passcode) ||
        constantTimeEquals(password.trim(), envCreds.passcode) ||
        constantTimeEquals(cleanedInputPass, envCreds.passcode) ||
        constantTimeEquals(password, envCreds.rawTrimmedPasscode);
      if (emailOk && passOk) {
        const displayName =
          role === 'admin' ? 'HFBG HQ Admin' : 'Lagos Luxury Woodworks';
        const vendorId = role === 'vendor' ? 'v1' : undefined;
        const token = signSessionToken({
          sub: email,
          role,
          displayName,
          vendorId,
          exp: Date.now() + SESSION_TTL_MS,
        });
        res.json({
          token,
          user: { email, role, displayName, vendorId },
        });
        return;
      }
      // If env is configured for admin, reject immediately; for vendor, also allow registered vendors below
      if (role === 'admin') {
        const errorMsg = envCreds.hasCustomEmail
          ? 'Invalid Admin email or password. Make sure both your ADMIN_LOGIN_EMAIL and ADMIN_PASSCODE environment secrets match.'
          : 'Invalid Admin email or password. No custom ADMIN_LOGIN_EMAIL secret is set — sign in with admin@hfbg.ng and your ADMIN_PASSCODE.';
        res.status(401).json({ error: errorMsg });
        return;
      }
    }

    // 2. Check server-stored scrypt credentials
    if (role === 'admin') {
      if (!store.admin) {
        res.status(403).json({
          error: 'Admin account has not been set up yet. Complete first-run setup.',
        });
        return;
      }
      const emailMatches = constantTimeEquals(email, store.admin.email);
      const passMatches = verifyPasswordHash(password, store.admin.passwordHash);
      if (!emailMatches || !passMatches) {
        res.status(401).json({ error: 'Invalid Admin email or password.' });
        return;
      }
      const token = signSessionToken({
        sub: store.admin.email,
        role: 'admin',
        displayName: store.admin.displayName,
        exp: Date.now() + SESSION_TTL_MS,
      });
      res.json({
        token,
        user: {
          email: store.admin.email,
          role: 'admin' as const,
          displayName: store.admin.displayName,
        },
      });
      return;
    }

    // Vendor HQ lookup (primary vendor or newly onboarded workshop)
    const candidates: StoredCredential[] = [
      ...(store.vendor ? [store.vendor] : []),
      ...store.vendors,
    ];
    if (candidates.length === 0 && !envCreds) {
      res.status(403).json({
        error: 'Vendor HQ login has not been set up yet. Complete first-run setup.',
      });
      return;
    }

    const matched = candidates.find(
      (c) =>
        constantTimeEquals(email, c.email) &&
        verifyPasswordHash(password, c.passwordHash)
    );

    if (!matched) {
      if (envCreds) {
        const errorMsg = envCreds.hasCustomEmail
          ? 'Invalid Vendor HQ email or password. Make sure both your VENDOR_LOGIN_EMAIL and VENDOR_PASSCODE environment secrets (or registered workshop email) match.'
          : 'Invalid Vendor HQ email or password. No custom VENDOR_LOGIN_EMAIL secret is set — sign in with vendor@hfbg.ng and your VENDOR_PASSCODE.';
        res.status(401).json({ error: errorMsg });
        return;
      }
      res.status(401).json({ error: 'Invalid Vendor HQ email or password.' });
      return;
    }

    const token = signSessionToken({
      sub: matched.email,
      role: 'vendor',
      displayName: matched.displayName,
      vendorId: matched.vendorId || 'v1',
      exp: Date.now() + SESSION_TTL_MS,
    });

    res.json({
      token,
      user: {
        email: matched.email,
        role: 'vendor' as const,
        displayName: matched.displayName,
        vendorId: matched.vendorId || 'v1',
      },
    });
  });

  // Verify Bearer token session
  app.get('/api/auth/session', (req: Request, res: Response) => {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    if (!token) {
      res.status(401).json({ authenticated: false });
      return;
    }
    const payload = verifySessionToken(token);
    if (!payload) {
      res.status(401).json({ authenticated: false });
      return;
    }
    res.json({
      authenticated: true,
      user: {
        email: payload.sub,
        role: payload.role,
        displayName: payload.displayName,
        vendorId: payload.vendorId,
      },
    });
  });

  // Vite middleware in development, static files in production
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`HFBG Marketplace server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
