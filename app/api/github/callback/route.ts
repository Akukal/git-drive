import { NextResponse, type NextRequest } from "next/server";

import {
  GITHUB_STATE_COOKIE,
  verifyGithubState,
} from "../../../../lib/github/state";
import { getCurrentUser } from "../../../../lib/session";
import {
  connectGithub,
  GithubConnectError,
} from "../../../../lib/services/github-connection";


function redirectWithError(request: NextRequest, code: string) {
  const response = NextResponse.redirect(
    new URL(`/connect-github?error=${encodeURIComponent(code)}`, request.url),
  );
  response.cookies.delete(GITHUB_STATE_COOKIE);
  return response;
}

/**
 * Callback setelah user memasang GitHub App dan mengotorisasi.
 * GitHub mengirim code, installation_id, setup_action, dan state.
 */
export async function GET(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  const params = request.nextUrl.searchParams;
  const setupAction = params.get("setup_action");

  // User hanya bisa MEMINTA instalasi (mis. di organisasi);
  // pemilik akun harus menyetujui dulu di GitHub.
  if (setupAction === "request") {
    return redirectWithError(request, "installation-request-pending");
  }

  const state = params.get("state");
  const cookieState = request.cookies.get(GITHUB_STATE_COOKIE)?.value;
  const stateValid =
    state !== null &&
    cookieState === state &&
    (await verifyGithubState(state, user.id));
  if (!stateValid) {
    return redirectWithError(request, "invalid-state");
  }

  const code = params.get("code");
  const installationIdRaw = params.get("installation_id");
  if (!code || !installationIdRaw || !/^\d+$/.test(installationIdRaw)) {
    return redirectWithError(request, "missing-parameters");
  }

  try {
    await connectGithub({
      userId: user.id,
      code,
      installationId: BigInt(installationIdRaw),
    });
  } catch (error) {
    if (error instanceof GithubConnectError) {
      return redirectWithError(request, error.code);
    }
    // Detail error hanya dicatat di server, tidak dikirim ke browser.
    console.error("Connect GitHub gagal:", error);
    return redirectWithError(request, "connect-failed");
  }

  const response = NextResponse.redirect(
    new URL("/drive/my-drive?github=connected", request.url),
  );
  response.cookies.delete(GITHUB_STATE_COOKIE);
  return response;
}
