import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { config } from './config.js';
import { ensureUser } from './users.js';

passport.serializeUser((user, done) => done(null, user.email));
passport.deserializeUser((email, done) => {
  // users stored in req.session.passport.user -> we rehydrate from session
  // a minimal approach: stash the full user object in session to keep code simple
  done(null, (email && { email }) || null);
});

// Store full profile in session for dev simplicity
export function bindSessionUser(req, _res, next) {
  if (req.session?.fullUser) req.user = req.session.fullUser;
  next();
}

passport.use(new GoogleStrategy({
  clientID: config.googleClientId,
  clientSecret: config.googleClientSecret,
  callbackURL: `${config.baseUrl}/auth/google/callback`
}, (accessToken, refreshToken, profile, done) => {
  try {
    const email = profile.emails?.[0]?.value;
    const name = profile.displayName || email;
    if (!email) return done(null, false);
    const user = ensureUser({ email, name });
    return done(null, user);
  } catch (e) { return done(e); }
}));

export { passport };