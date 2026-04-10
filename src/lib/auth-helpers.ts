import type { User } from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";

export type AuthRole = "candidate" | "employee";

export async function ensureUserProfile(
  user: User,
  fallbackRole: AuthRole,
  extra?: Record<string, unknown>
) {
  const docRef = doc(db, "users", user.uid);
  const snapshot = await getDoc(docRef);
  const existing = snapshot.exists() ? (snapshot.data() as { role?: AuthRole }) : null;
  const resolvedRole = existing?.role ?? fallbackRole;

  const payload: Record<string, unknown> = {
    lastLoginAt: serverTimestamp(),
    role: resolvedRole,
  };

  if (!existing) {
    payload.createdAt = serverTimestamp();
  }

  if (user.displayName) {
    payload.fullName = user.displayName;
  }

  if (user.email) {
    payload.email = user.email;
  }

  if (extra) {
    Object.assign(payload, extra);
  }

  try {
    await setDoc(docRef, payload, { merge: true });
  } catch (err) {
    // Allow auth to proceed even if profile write is blocked by rules.
  }

  return resolvedRole;
}

export function routeForRole(role: AuthRole) {
  return "/dashboard";
}
