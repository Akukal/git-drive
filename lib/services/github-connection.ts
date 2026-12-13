import { decryptSecret, encryptSecret } from "../crypto";
import { prisma } from "../db";
import { env } from "../env";
import {
  createInstallationOctokit,
  createUserOctokit,
  exchangeCodeForUserToken,
  refreshUserToken,
  type GithubUserToken,
} from "../github/client";

/**
 * Logika connect/disconnect GitHub storage dan provisioning
 * repository private per user.
 */

export class GithubConnectError extends Error {
  constructor(
    public code: string,
    message: string,
  ) {
    super(message);
    this.name = "GithubConnectError";
  }
}

/**
 * Nama repo deterministik dari userId: connect ulang oleh user
 * yang sama selalu menunjuk repo yang sama, jadi tidak akan
 * tercipta repo duplikat walaupun proses sebelumnya gagal di tengah.
 */
async function storageRepoName(userId: string): Promise<string> {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(userId),
  );
  const hex = [...new Uint8Array(digest)]
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
  return `gitdrive-storage-${hex.slice(0, 12)}`;
}

function isNotFound(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "status" in error &&
    (error as { status: unknown }).status === 404
  );
}

interface ProvisionedRepo {
  repositoryId: bigint;
  owner: string;
  name: string;
  defaultBranch: string;
}

async function provisionStorageRepo(
  userToken: string,
  githubLogin: string,
  userId: string,
): Promise<ProvisionedRepo> {
  const octokit = createUserOctokit(userToken);
  const name = await storageRepoName(userId);

  // Repo mungkin sudah tercipta pada percobaan sebelumnya yang
  // gagal sebelum sempat tercatat di database. Pakai lagi repo itu.
  try {
    const { data: existing } = await octokit.rest.repos.get({
      owner: githubLogin,
      repo: name,
    });
    if (!existing.private) {
      throw new GithubConnectError(
        "repo-not-private",
        `Repository ${name} sudah ada tapi tidak private. Ubah jadi private atau hapus dulu di GitHub.`,
      );
    }
    return {
      repositoryId: BigInt(existing.id),
      owner: existing.owner.login,
      name: existing.name,
      defaultBranch: existing.default_branch,
    };
  } catch (error) {
    if (error instanceof GithubConnectError) throw error;
    if (!isNotFound(error)) throw error;
  }

  const { data: created } =
    await octokit.rest.repos.createForAuthenticatedUser({
      name,
      private: true,
      auto_init: true,
      description:
        "Storage pribadi GitDrive. File di repo ini dikelola oleh aplikasi GitDrive.",
    });

  return {
    repositoryId: BigInt(created.id),
    owner: created.owner.login,
    name: created.name,
    defaultBranch: created.default_branch,
  };
}

export interface ConnectGithubInput {
  userId: string;
  code: string;
  installationId: bigint;
}

export async function connectGithub(input: ConnectGithubInput) {
  const token = await exchangeCodeForUserToken(input.code);
  const userOctokit = createUserOctokit(token.accessToken);

  const { data: githubUser } =
    await userOctokit.rest.users.getAuthenticated();

  // installation_id dari URL tidak boleh dipercaya begitu saja:
  // pastikan instalasi itu benar-benar bisa diakses user ini.
  const installations = await userOctokit.paginate(
    userOctokit.rest.apps.listInstallationsForAuthenticatedUser,
    { per_page: 100 },
  );
  const installation = installations.find(
    (item) => BigInt(item.id) === input.installationId,
  );
  if (!installation) {
    throw new GithubConnectError(
      "installation-not-found",
      "Instalasi GitHub App tidak ditemukan untuk akun ini. Coba hubungkan lagi.",
    );
  }
  // Tipe account dari Octokit adalah union user | organization |
  // enterprise, dan varian enterprise tidak punya properti `type`.
  const account = installation.account;
  if (!account || !("type" in account) || account.type !== "User") {
    throw new GithubConnectError(
      "organization-not-supported",
      "Untuk saat ini storage hanya bisa dihubungkan ke akun GitHub pribadi, bukan organisasi.",
    );
  }
  if (BigInt(account.id) !== BigInt(githubUser.id)) {
    throw new GithubConnectError(
      "installation-mismatch",
      "Instalasi GitHub tidak cocok dengan akun yang mengotorisasi.",
    );
  }

  // Satu akun GitHub hanya boleh terhubung ke satu akun GitDrive.
  const claimed = await prisma.githubConnection.findUnique({
    where: { githubUserId: BigInt(githubUser.id) },
    select: { userId: true },
  });
  if (claimed && claimed.userId !== input.userId) {
    throw new GithubConnectError(
      "github-account-in-use",
      "Akun GitHub ini sudah terhubung ke akun GitDrive lain.",
    );
  }

  const repo = await provisionStorageRepo(
    token.accessToken,
    githubUser.login,
    input.userId,
  );

  // Pastikan installation token benar-benar bisa mengakses repo itu.
  // App otomatis mendapat akses ke repo yang dia buat, jadi kegagalan
  // di sini biasanya berarti izin instalasi diubah manual di GitHub.
  try {
    const installationOctokit = createInstallationOctokit(
      input.installationId,
    );
    await installationOctokit.rest.repos.get({
      owner: repo.owner,
      repo: repo.name,
    });
  } catch {
    throw new GithubConnectError(
      "installation-no-repo-access",
      "GitHub App belum punya akses ke repository storage. Buka pengaturan instalasi di GitHub, beri akses ke repository tersebut, lalu hubungkan lagi.",
    );
  }

  const [encryptedAccessToken, encryptedRefreshToken] = await Promise.all([
    encryptSecret(token.accessToken),
    token.refreshToken ? encryptSecret(token.refreshToken) : null,
  ]);

  const connection = await prisma.$transaction(async (tx) => {
    const saved = await tx.githubConnection.upsert({
      where: { userId: input.userId },
      create: {
        userId: input.userId,
        githubUserId: BigInt(githubUser.id),
        githubLogin: githubUser.login,
        installationId: input.installationId,
        status: "CONNECTED",
        encryptedAccessToken,
        encryptedRefreshToken,
        accessTokenExpiresAt: token.accessTokenExpiresAt,
        refreshTokenExpiresAt: token.refreshTokenExpiresAt,
      },
      update: {
        githubUserId: BigInt(githubUser.id),
        githubLogin: githubUser.login,
        installationId: input.installationId,
        status: "CONNECTED",
        encryptedAccessToken,
        encryptedRefreshToken,
        accessTokenExpiresAt: token.accessTokenExpiresAt,
        refreshTokenExpiresAt: token.refreshTokenExpiresAt,
        connectedAt: new Date(),
      },
    });

    await tx.storageRepository.upsert({
      where: { userId: input.userId },
      create: {
        userId: input.userId,
        githubConnectionId: saved.id,
        provider: "GITHUB",
        repositoryId: repo.repositoryId,
        owner: repo.owner,
        name: repo.name,
        defaultBranch: repo.defaultBranch,
      },
      update: {
        githubConnectionId: saved.id,
        repositoryId: repo.repositoryId,
        owner: repo.owner,
        name: repo.name,
        defaultBranch: repo.defaultBranch,
      },
    });

    return saved;
  });

  return { connection, repo };
}

/**
 * Putuskan koneksi dari sisi GitDrive.
 * Repository dan file user TIDAK dihapus; token yang tersimpan dibuang.
 * User bisa mencabut instalasi sepenuhnya dari pengaturan GitHub.
 */
export async function disconnectGithub(userId: string) {
  await prisma.githubConnection.updateMany({
    where: { userId },
    data: {
      status: "DISCONNECTED",
      encryptedAccessToken: null,
      encryptedRefreshToken: null,
      accessTokenExpiresAt: null,
      refreshTokenExpiresAt: null,
    },
  });
}

export async function getStorageStatus(userId: string) {
  const [connection, repository, usage] = await Promise.all([
    prisma.githubConnection.findUnique({ where: { userId } }),
    prisma.storageRepository.findUnique({ where: { userId } }),
    prisma.file.aggregate({
      where: { userId, deletedAt: null },
      _sum: { size: true },
      _count: true,
    }),
  ]);

  return {
    connected: connection?.status === "CONNECTED",
    status: connection?.status ?? null,
    githubLogin: connection?.githubLogin ?? null,
    repository: repository
      ? {
          owner: repository.owner,
          name: repository.name,
          defaultBranch: repository.defaultBranch,
        }
      : null,
    usage: {
      fileCount: usage._count,
      usedBytes: Number(usage._sum.size ?? BigInt(0)),
      quotaBytes: env.DEFAULT_USER_QUOTA_MB * 1024 * 1024,
      maxUploadBytes: env.MAX_UPLOAD_SIZE_MB * 1024 * 1024,
    },
  };
}

/**
 * Ambil user token yang masih berlaku, refresh kalau hampir kedaluwarsa.
 * Refresh token GitHub bersifat sekali pakai dan berputar, jadi hasil
 * refresh wajib disimpan kembali.
 */
export async function getValidUserToken(
  userId: string,
): Promise<string | null> {
  const connection = await prisma.githubConnection.findUnique({
    where: { userId },
  });
  if (
    !connection ||
    connection.status !== "CONNECTED" ||
    !connection.encryptedAccessToken
  ) {
    return null;
  }

  const expiresAt = connection.accessTokenExpiresAt?.getTime() ?? Infinity;
  if (Date.now() < expiresAt - 5 * 60 * 1000) {
    return decryptSecret(connection.encryptedAccessToken);
  }

  if (!connection.encryptedRefreshToken) return null;
  const refreshToken = await decryptSecret(connection.encryptedRefreshToken);

  let refreshed: GithubUserToken;
  try {
    refreshed = await refreshUserToken(refreshToken);
  } catch {
    await prisma.githubConnection.update({
      where: { userId },
      data: { status: "REVOKED" },
    });
    return null;
  }

  const [encryptedAccessToken, encryptedRefreshToken] = await Promise.all([
    encryptSecret(refreshed.accessToken),
    refreshed.refreshToken ? encryptSecret(refreshed.refreshToken) : null,
  ]);

  await prisma.githubConnection.update({
    where: { userId },
    data: {
      encryptedAccessToken,
      encryptedRefreshToken,
      accessTokenExpiresAt: refreshed.accessTokenExpiresAt,
      refreshTokenExpiresAt: refreshed.refreshTokenExpiresAt,
    },
  });

  return refreshed.accessToken;
}

/**
 * Octokit dengan installation token untuk operasi file (Phase 4).
 * Mengembalikan null kalau user belum connect storage.
 */
export async function getInstallationOctokitForUser(userId: string) {
  const connection = await prisma.githubConnection.findUnique({
    where: { userId },
    select: { installationId: true, status: true },
  });
  if (!connection || connection.status !== "CONNECTED") return null;
  return createInstallationOctokit(connection.installationId);
}
