function clean(value, max) { return String(value ?? "").trim().slice(0, max); }

export async function authenticatedUser(req, auth) {
  const authorization = String(req.headers.authorization || "");
  if (!/^Bearer\s+\S+$/i.test(authorization)) throw new Error("Sign in required");
  const decoded = await auth.verifyIdToken(authorization.replace(/^Bearer\s+/i, ""), true);
  const user = await auth.getUser(decoded.uid);
  if (!user.email || user.disabled || user.uid !== decoded.uid) throw new Error("Access denied");
  return { decoded, user };
}

// Explicit editor allowlist or administrator claim only; passwords are not roles.
export function isAdminIdentity({ decoded, user }, env = process.env) {
  const allowEmails = clean(env.LSHQ_ADMIN_EMAILS || "", 5000)
    .split(",").map(value => value.trim().toLowerCase()).filter(Boolean);
  const allowUids = clean(env.LSHQ_ADMIN_UIDS || "", 5000)
    .split(",").map(value => value.trim()).filter(Boolean);
  return Boolean(!user.disabled && user.email && (
    allowUids.includes(user.uid) ||
    (user.emailVerified && allowEmails.includes(String(user.email).toLowerCase())) ||
    (decoded.admin === true && user.customClaims?.admin === true)
  ));
}
export async function requireAdmin(req, auth) {
  const identity = await authenticatedUser(req, auth);
  if (!isAdminIdentity(identity)) throw new Error("Access denied");
  return identity.user;
}
