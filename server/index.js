import express from 'express';
import session from 'express-session';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import bodyParser from 'body-parser';
import path from 'path';
import fs from 'fs';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { fileURLToPath } from 'url';
import { config } from './config.js';
import { passport, bindSessionUser } from './auth.js';
import { requireAuth, requireModule } from './rbac.js';
import { listUsers, listModules, updateAcl, users } from './users.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.set('trust proxy', 1); // secure cookies behind proxies

const CLIENT_ORIGIN = process.env.CLIENT_URL || 'http://localhost:5173';

// Security headers; disable CSP in dev to avoid Vite issues
app.use(helmet({
  contentSecurityPolicy: process.env.NODE_ENV === 'production' ? undefined : false
}));

// Strict CORS to the client origin only
app.use(cors({ origin: CLIENT_ORIGIN, credentials: true }));

app.use(cookieParser());
app.use(bodyParser.json());

// Throttle auth endpoints to reduce abuse
const authLimiter = rateLimit({ windowMs: 60_000, max: 10 });
app.use(['/auth/google', '/auth/google/callback'], authLimiter);

// Harden session settings
app.use(session({
  name: 'sid',
  secret: config.sessionSecret,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production', // set true when behind HTTPS
    maxAge: 1000 * 60 * 60 * 24 // 1 day
  }
}));

app.use(passport.initialize());
app.use(passport.session());
app.use(bindSessionUser);

// Auth routes
app.get('/auth/google',
  passport.authenticate('google', { scope: ['openid','email','profile'] })
);
app.get('/auth/google/callback',
  passport.authenticate('google', { failureRedirect: '/login-failed' }),
  (req, res, next) => {
    const user = req.user;
    // rotate session id on login
    req.session.regenerate(err => {
      if (err) return next(err);
      req.session.fullUser = user;
      const clientUrl = process.env.CLIENT_URL || '/';
      res.redirect(clientUrl);
    });
  }
);
app.post('/auth/logout', (req, res) => {
  req.session.destroy(() => {
    res.clearCookie('sid');
    res.json({ ok: true });
  });
});

// API
app.get('/api/me', requireAuth, (req, res) => {
  res.json(req.user);
});
app.get('/api/modules', requireAuth, (_req, res) => {
  res.json(listModules());
});
app.get('/api/users', requireModule('read','admin'), (_req, res) => {
  res.json(listUsers());
});
app.post('/api/users/:email/acl', requireModule('write','admin'), (req, res) => {
  const { email } = req.params;
  const { moduleId, read, write } = req.body || {};
  const updated = updateAcl(email, moduleId, { read, write });
  if (!updated) return res.status(404).json({ error: 'user not found' });
  // If the updated user is currently in session, refresh their ACL for future requests
  for (const [sid, sess] of Object.entries(req.sessionStore.sessions || {})) {
    try {
      const s = JSON.parse(sess);
      if (s.fullUser?.email === email) {
        s.fullUser.acl = users.get(email).acl;
        req.sessionStore.sessions[sid] = JSON.stringify(s);
      }
    } catch {}
  }
  res.json(updated);
});

// NOTE: In production, serve over HTTPS and run with NODE_ENV=production so cookies are 'secure'.
// Serve built SPA only when available. During dev use Vite on :5173.
const clientDir = path.join(__dirname, '../client/dist');
if (process.env.SERVE_CLIENT === 'true' && fs.existsSync(clientDir)) {
  app.use(express.static(clientDir));
  app.get(/^\/(?!api\/).*/, (_req, res) => {
    res.sendFile(path.join(clientDir, 'index.html'));
  });
}

const port = 3000;
app.listen(port, () => console.log(`Server on http://localhost:${port}`));