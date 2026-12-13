import { createAppAuth } from "@octokit/auth-app";
import { Octokit } from "@octokit/rest";

import { env } from "../env";
import { getGithubAppPrivateKey } from "./private-key";

/**
 * Semua panggilan ke GitHub API lewat file ini.
 * Komponen UI tidak boleh memanggil GitHub langsung.
 *
 * Tiga jenis identitas:
 * - App (JWT dari private key): untuk urusan instalasi.
 * - Installation token: akses repo storage user (umur 1 jam,
 *   dibuat ulang otomatis oleh Octokit, tidak disimpan).
 * - User token: atas nama user, hanya untuk membuat repo storage
 *   dan memeriksa instalasi miliknya.
 */

export interface GithubUserToken {
  accessToken: string;
  refreshToken: string | null;
  accessTokenExpiresAt: Date | null;
  refreshTokenExpiresAt: Date | null;
}

interface TokenResponse {
  access_token?: string;
  refresh_token?: string;
  expires_in?: number;
  refresh_token_expires_in?: number;
  error?: string;
  error_description?: string;
}

function toUserToken(data: TokenResponse): GithubUserToken {
  if (!data.access_token) {
    throw new Error(
      `GitHub menolak pertukaran token: ${data.error ?? "unknown_error"}`,
    );
  }
  const now = Date.now();
  return {
    accessToken: data.access_token,
    refreshToken: data.refresh_token ?? null,
    accessTokenExpiresAt: data.expires_in
      ? new Date(now + data.expires_in * 1000)
      : null,
    refreshTokenExpiresAt: data.refresh_token_expires_in
      ? new Date(now + data.refresh_token_expires_in * 1000)
      : null,
  };
}

async function postTokenRequest(
  body: Record<string, string>,
): Promise<GithubUserToken> {
  const response = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  const data = (await response.json()) as TokenResponse;
  return toUserToken(data);
}

export function exchangeCodeForUserToken(
  code: string,
): Promise<GithubUserToken> {
  return postTokenRequest({
    client_id: env.GITHUB_APP_CLIENT_ID,
    client_secret: env.GITHUB_APP_CLIENT_SECRET,
    code,
    redirect_uri: `${env.APP_URL}/api/github/callback`,
  });
}

export function refreshUserToken(
  refreshToken: string,
): Promise<GithubUserToken> {
  return postTokenRequest({
    client_id: env.GITHUB_APP_CLIENT_ID,
    client_secret: env.GITHUB_APP_CLIENT_SECRET,
    grant_type: "refresh_token",
    refresh_token: refreshToken,
  });
}

export function createUserOctokit(accessToken: string): Octokit {
  return new Octokit({ auth: accessToken });
}

export function createInstallationOctokit(installationId: bigint): Octokit {
  return new Octokit({
    authStrategy: createAppAuth,
    auth: {
      appId: env.GITHUB_APP_ID,
      privateKey: getGithubAppPrivateKey(),
      clientId: env.GITHUB_APP_CLIENT_ID,
      clientSecret: env.GITHUB_APP_CLIENT_SECRET,
      installationId: Number(installationId),
    },
  });
}

export function getGithubInstallUrl(state: string): string {
  const url = new URL(
    `https://github.com/apps/${encodeURIComponent(env.GITHUB_APP_SLUG)}/installations/new`,
  );
  url.searchParams.set("state", state);
  return url.toString();
}
