import { toNextJsHandler } from "better-auth/next-js";

import { auth } from "../../../../lib/auth";

// Semua endpoint auth Better Auth tinggal di bawah /api/auth/*,
// termasuk callback GitHub OAuth di /api/auth/callback/github.
export const { GET, POST } = toNextJsHandler(auth);
