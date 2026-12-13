import { NextResponse, type NextRequest } from "next/server";

import { env } from "../../../../lib/env";
import { getGithubInstallUrl } from "../../../../lib/github/client";
import {
  createGithubState,
  GITHUB_STATE_COOKIE,
} from "../../../../lib/github/state";
import { getCurrentUser } from "../../../../lib/session";
import { getStorageStatus } from "../../../../lib/services/github-connection";


/**
 * Mulai flow connect GitHub storage:
 * buat state anti-CSRF, simpan di cookie HttpOnly,
 * lalu alihkan user ke halaman instalasi GitHub App.
 */
export async function GET(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  const status = await getStorageStatus(user.id);
  if (status.connected && status.repository) {
    return NextResponse.redirect(
      new URL("/connect-github?status=already-connected", request.url),
    );
  }

  const state = await createGithubState(user.id);
  const response = NextResponse.redirect(getGithubInstallUrl(state));
  response.cookies.set(GITHUB_STATE_COOKIE, state, {
    httpOnly: true,
    sameSite: "lax",
    secure: env.NODE_ENV === "production",
    path: "/api/github",
    maxAge: 10 * 60,
  });
  return response;
}
