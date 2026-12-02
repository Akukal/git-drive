# GitDrive --- Product & Technical Requirements

**Document type:** Product Requirements Document (PRD) + Technical
Requirements\
**Project:** GitDrive\
**Status:** Initial specification / MVP\
**Version:** 1.0\
**Primary framework:** Next.js + TypeScript

------------------------------------------------------------------------

## 1. Project Overview

GitDrive is a web-based cloud file manager inspired by Google Drive.
Users can register, sign in, organize files into folders, upload and
download files, and manage their personal storage.

Unlike conventional cloud storage platforms, GitDrive uses a private
GitHub repository owned by each user as its initial file-storage
backend. GitDrive stores file contents in that repository and stores
searchable metadata, user data, folder structures, and application state
in PostgreSQL.

GitDrive is intended to be a public platform where anyone can register.
It must support both email/password authentication and GitHub OAuth
login.

### 1.1 Product Goals

-   Provide a modern, minimal, intuitive cloud-drive experience.
-   Allow public user registration.
-   Support email/password and GitHub sign-in.
-   Automatically provision a private GitHub storage repository for each
    user after they connect and authorize GitHub storage access.
-   Support file uploads up to **50 MB per file**, subject to verified
    platform and GitHub API constraints.
-   Provide basic file and folder management.
-   Keep the architecture modular so the storage backend can be replaced
    or extended in the future.
-   Prefer free-tier infrastructure during development and early
    testing, without assuming free tiers are suitable for unrestricted
    production traffic.

### 1.2 Non-Goals for the Initial MVP

The following are not required for the first MVP:

-   Real-time collaborative editing.
-   Desktop synchronization client.
-   Native mobile applications.
-   Unlimited storage.
-   Google Drive / Microsoft OneDrive import.
-   Full-text indexing of document contents.
-   Public file hosting or CDN distribution.
-   Git LFS integration unless a later technical validation requires it.
-   Enterprise organization and team administration.

------------------------------------------------------------------------

## 2. Confirmed Product Decisions

  -----------------------------------------------------------------------
  Area                                Decision
  ----------------------------------- -----------------------------------
  Product name                        GitDrive

  Product type                        Public cloud storage web
                                      application

  Framework                           Next.js App Router

  Language                            TypeScript

  UI direction                        Modern, minimal, Google
                                      Drive-inspired

  Authentication                      Email/password and GitHub OAuth

  Storage provisioning                Automatically create a repository

  Storage ownership                   One private GitHub repository per
                                      user

  File size target                    Maximum 50 MB per file

  Database                            PostgreSQL on Neon

  ORM                                 Prisma

  UI components                       Tailwind CSS and shadcn/ui

  Hosting target                      Cloudflare Workers using the
                                      supported Next.js/OpenNext
                                      deployment path

  Source control                      GitHub
  -----------------------------------------------------------------------

**Important distinction:** GitHub OAuth login and GitHub storage
authorization are separate capabilities. A user who signs in with GitHub
must still complete the GitHub App installation/authorization flow if
storage permissions have not been granted.

------------------------------------------------------------------------

## 3. User Roles

### 3.1 Guest

A visitor who is not authenticated.

Permissions: - View public landing page. - View product information. -
Register. - Sign in.

Restrictions: - Cannot access dashboard or user files. - Cannot upload,
download, modify, or delete private files.

### 3.2 Registered User

An authenticated GitDrive user.

Permissions: - View and edit their own profile. - Connect or disconnect
GitHub storage, subject to safe handling of existing files. - Use their
own GitDrive storage repository. - Create, list, rename, move, download,
and delete their own files and folders. - Search their own files. - View
storage usage and upload status. - Create and revoke sharing links if
sharing is enabled in a later phase.

Restrictions: - Cannot access another user's private files or GitHub
credentials. - Cannot select or operate on another user's storage
repository. - Cannot exceed configured upload and storage quotas.

### 3.3 Administrator

Administrative capabilities are not required for the initial MVP UI.
However, the architecture should allow future admin tooling for: - User
and abuse reports. - Rate-limit and quota policy management. - Upload
job inspection. - Service health monitoring. - Account suspension.

Do not create an insecure hard-coded admin account or expose admin
functionality without authorization.

------------------------------------------------------------------------

## 4. Functional Requirements

Priority definitions: - **P0:** Required for MVP. - **P1:** Important
after core MVP. - **P2:** Future enhancement.

### 4.1 Landing Page

**FR-001 (P0):** The application must provide a public landing page
explaining GitDrive.

**FR-002 (P0):** The landing page must provide clear Register and Sign
In actions.

**FR-003 (P1):** The landing page may show product features, storage
model explanation, and FAQ.

### 4.2 Registration and Authentication

**FR-010 (P0):** Users must be able to register with email and password.

**FR-011 (P0):** Users must be able to sign in with email and password.

**FR-012 (P0):** Users must be able to sign in using GitHub OAuth.

**FR-013 (P0):** The system must use secure, server-managed sessions.

**FR-014 (P0):** Passwords must be securely hashed by the authentication
library. Plain-text passwords must never be stored.

**FR-015 (P0):** Protected pages and API routes must require a valid
authenticated session.

**FR-016 (P1):** Email verification must be supported before enabling
sensitive account operations.

**FR-017 (P1):** Password reset must use a time-limited, single-use
verification token.

**FR-018 (P0):** Authentication endpoints must have rate limiting and
abuse protection.

**FR-019 (P0):** OAuth callback URLs and allowed origins must be
explicitly configured for development and production.

Recommended implementation: Better Auth, subject to verifying current
Cloudflare Workers and Prisma adapter compatibility before
implementation.

### 4.3 GitHub Storage Connection and Provisioning

**FR-020 (P0):** GitDrive must use a GitHub App for storage
authorization. Do not request a user's GitHub password or rely on a
manually copied Personal Access Token as the normal user flow.

**FR-021 (P0):** GitDrive must clearly explain the requested GitHub
permissions before the user authorizes the app.

**FR-022 (P0):** GitHub storage authorization must be separate from
GitDrive authentication.

**FR-023 (P0):** After a user completes GitHub storage authorization,
GitDrive must automatically provision a private repository for that
user.

**FR-024 (P0):** Repository names must be generated safely and uniquely,
for example `gitdrive-storage-<short-id>`.

**FR-025 (P0):** The repository must be private by default.

**FR-026 (P0):** The application must persist the GitHub account
identifier, installation identifier or equivalent authorization
reference, repository owner, repository name, and repository ID.

**FR-027 (P0):** The application must not expose GitHub App private
keys, installation tokens, OAuth client secrets, or refresh credentials
to the browser.

**FR-028 (P0):** GitHub tokens must be encrypted at rest if persisted.
Prefer short-lived installation tokens generated server-side where
possible.

**FR-029 (P0):** The system must handle revoked permissions, removed
installations, deleted repositories, and expired credentials gracefully.

**FR-030 (P0):** If repository provisioning fails, show a useful error
and allow a safe retry without creating duplicate repositories.

**FR-031 (P1):** Users may reconnect GitHub storage after authorization
is revoked.

**FR-032 (P1):** Disconnecting GitHub must not silently delete the
user's GitHub repository or files. Explain the consequences and require
confirmation.

**Implementation note:** Validate the exact GitHub App permissions and
account-repository creation flow against current GitHub documentation.
Do not assume repository administration permission alone is sufficient
for every account or organization scenario.

### 4.4 File and Folder Management

**FR-040 (P0):** Users must be able to view files and folders belonging
to their account.

**FR-041 (P0):** Users must be able to create folders.

**FR-042 (P0):** Users must be able to upload files into the current
folder.

**FR-043 (P0):** Users must be able to download their own files.

**FR-044 (P0):** Users must be able to rename files and folders.

**FR-045 (P0):** Users must be able to delete files and folders.

**FR-046 (P0):** Users must be able to navigate nested folders using
breadcrumbs.

**FR-047 (P0):** Users must be able to search their own file and folder
names.

**FR-048 (P1):** Users may move files and folders between folders.

**FR-049 (P1):** Users may mark files as starred/favorites.

**FR-050 (P1):** Users may view recent files.

**FR-051 (P1):** A trash/recycle-bin feature may be added. If
implemented, its retention and permanent-delete behavior must be
explicit.

**FR-052 (P0):** Every file and folder operation must enforce ownership
checks on the server.

### 4.5 Upload Requirements

**FR-060 (P0):** The target maximum file size is 50 MB per file.

**FR-061 (P0):** The client must display upload progress and a clear
success or failure state.

**FR-062 (P0):** The server must validate file size, filename, path, and
allowed content handling. Client-side validation alone is insufficient.

**FR-063 (P0):** The system must prevent path traversal and unsafe
repository paths.

**FR-064 (P0):** The system must avoid loading large files into memory
multiple times or converting large payloads to Base64 unnecessarily.

**FR-065 (P0):** Upload operations must be represented by an upload-job
record with statuses such as `pending`, `processing`, `completed`, and
`failed`.

**FR-066 (P0):** The system must handle partial failures. If GitHub
accepts a file but the database write fails, the operation must be
recoverable or reconcilable.

**FR-067 (P0):** Duplicate filenames must have a documented behavior.
The MVP should prevent accidental overwrite and ask the user to rename
or explicitly confirm replacement.

**FR-068 (P0):** The server must enforce per-user upload rate limits and
storage quotas.

**FR-069 (P0):** The 50 MB target must not be advertised as guaranteed
until end-to-end tests pass on the selected deployment platform and
GitHub API flow.

**Technical constraint:** GitHub's repository APIs have file-size,
request, and rate limits. The implementation must verify the actual
supported file size and upload method. GitHub Contents API has a 100 MB
per-file limit, but Git itself and GitHub impose additional practical
limits and warnings. A 50 MB file is close to the practical upper range
for ordinary Git objects. If the required upload cannot be implemented
reliably within the chosen API and hosting limits, report the limitation
and propose a different storage transport/provider rather than silently
truncating, buffering excessively, or claiming success.

### 4.6 Download and Preview

**FR-070 (P0):** Users must be able to download files through an
authenticated server-controlled flow.

**FR-071 (P0):** Private GitHub repository URLs and credentials must not
be exposed to unauthorized users.

**FR-072 (P1):** Image and PDF previews may be supported.

**FR-073 (P1):** Preview must use safe content handling and must not
execute uploaded HTML or scripts.

### 4.7 Storage Usage and Quotas

**FR-080 (P0):** The dashboard must display the user's storage usage.

**FR-081 (P0):** The system must support configurable per-user quotas.

**FR-082 (P0):** Uploads that exceed the configured quota must be
rejected before the storage write where possible.

**FR-083 (P0):** The application must not describe GitHub storage as
unlimited.

**FR-084 (P0):** The system must explain that deleting a file from the
current Git tree does not necessarily remove its historical Git objects
or reclaim repository history storage.

**FR-085 (P1):** Storage usage reconciliation must be available to
correct metadata drift.

### 4.8 Sharing

Sharing is not required for the initial MVP.

**FR-090 (P1):** Users may create revocable share links for selected
files.

**FR-091 (P1):** Share links must use unguessable tokens and optional
expiration dates.

**FR-092 (P1):** Share endpoints must enforce the configured access
policy and must not expose GitHub credentials.

**FR-093 (P1):** Users must be able to revoke share links.

------------------------------------------------------------------------

## 5. UI / UX Requirements

### 5.1 Visual Direction

GitDrive must use a modern, minimal, clean visual language inspired by
contemporary cloud storage applications.

Design principles: - Clear hierarchy and generous spacing. - Neutral
surfaces with a restrained accent color. - Consistent typography and
iconography. - Responsive layouts for desktop, tablet, and mobile. -
Accessible contrast and keyboard navigation. - Avoid excessive
gradients, shadows, and decorative elements.

### 5.2 Main Screens

**Public** - Landing page - Register - Login - Forgot password - Privacy
policy - Terms of service

**Authenticated** - Dashboard / My Drive - File and folder browser -
Recent files - Starred files (P1) - Trash (P1) - Settings - GitHub
connection status - Storage usage

### 5.3 Dashboard Layout

The dashboard should include: - Sidebar navigation. - Main content
area. - Breadcrumb navigation. - Search field. - Upload button. - New
folder action. - File list/grid toggle. - File rows/cards with name,
type, size, and modified date. - Upload progress panel. - Storage usage
indicator. - Account menu.

### 5.4 UI States

Every data-driven screen must support: - Loading state. - Empty state. -
Error state. - Success feedback. - Disabled state where an action is
unavailable. - Responsive overflow behavior.

### 5.5 Accessibility

-   Use semantic HTML.
-   All interactive controls must be keyboard accessible.
-   Inputs must have labels.
-   Dialogs must manage focus correctly.
-   Do not communicate status using color alone.

------------------------------------------------------------------------

## 6. Technical Architecture

### 6.1 Application

-   Next.js App Router.
-   TypeScript with strict mode.
-   React Server Components by default.
-   Client Components only when browser interaction/state is needed.
-   Route Handlers for API endpoints.
-   Server-side authorization for every protected operation.
-   Zod for request and environment validation.

### 6.2 Database

-   PostgreSQL hosted on Neon.
-   Prisma ORM.
-   Database access only from server-side code.
-   Use migrations for schema changes.
-   Add indexes for common lookups.
-   Use transactions for related metadata operations where appropriate.

### 6.3 Authentication

-   Better Auth is the proposed authentication library.
-   Email/password and GitHub OAuth.
-   Secure, HTTP-only, same-site cookies.
-   Session validation on the server.
-   Email verification and password reset should use a transactional
    email provider.
-   Verify runtime and adapter compatibility before committing to the
    final implementation.

### 6.4 GitHub Integration

Create a dedicated GitHub App for GitDrive storage.

Responsibilities: - Start installation/authorization flow. - Validate
callback state and installation identity. - Create a private repository
for each user. - Create, read, update, and delete file entries using
GitHub APIs. - Handle rate limits and secondary rate limits. - Store
repository metadata and authorization references. - Process relevant
GitHub webhooks if required.

The GitHub integration must be isolated behind service/provider modules.
UI components must never call GitHub APIs directly.

### 6.5 Storage Abstraction

Define a storage interface so GitHub is not hard-coded throughout the
application.

Example:

``` typescript
export interface StorageProvider {
  createFile(input: CreateFileInput): Promise<StoredFile>;
  readFile(input: ReadFileInput): Promise<ReadableStream>;
  updateFile(input: UpdateFileInput): Promise<StoredFile>;
  deleteFile(input: DeleteFileInput): Promise<void>;
  createFolder(input: CreateFolderInput): Promise<void>;
}
```

Implement `GitHubStorageProvider` first.

A future `R2StorageProvider` may be added without rewriting the file
manager or database-facing services.

### 6.6 Suggested Project Structure

``` text
gitdrive/
├── prisma/
│   └── schema.prisma
├── public/
├── src/
│   ├── app/
│   │   ├── (marketing)/
│   │   ├── (auth)/
│   │   ├── (dashboard)/
│   │   └── api/
│   ├── components/
│   │   ├── ui/
│   │   ├── layout/
│   │   ├── dashboard/
│   │   ├── file-manager/
│   │   └── auth/
│   ├── lib/
│   │   ├── auth/
│   │   ├── database/
│   │   ├── github/
│   │   ├── storage/
│   │   └── validations/
│   ├── services/
│   └── types/
├── .env.example
├── next.config.ts
├── open-next.config.ts
├── wrangler.jsonc
├── package.json
└── tsconfig.json
```

The exact structure may be adjusted to current framework conventions,
but responsibilities must remain separated.

------------------------------------------------------------------------

## 7. Initial Data Model

The schema should include at least the following entities.
Authentication-specific tables should follow the selected Better Auth
adapter's required schema.

### User

-   `id`
-   `name`
-   `email` (unique)
-   `emailVerified`
-   `image`
-   `createdAt`
-   `updatedAt`

### Session

-   Authentication-library session fields.
-   User relation.
-   Expiration.

### Account

-   Authentication provider and account identifiers.
-   Secure provider token fields as required by the auth library.
-   User relation.

### Verification

-   Authentication-library verification fields.

### GithubConnection

-   `id`
-   `userId` (unique if one storage connection per user in MVP)
-   `githubUserId`
-   `githubLogin`
-   `installationId` or equivalent authorization reference
-   encrypted credential fields only if persistence is necessary
-   `connectedAt`
-   `updatedAt`

### StorageRepository

-   `id`
-   `userId` (unique for MVP)
-   `provider`
-   `repositoryId`
-   `owner`
-   `name`
-   `defaultBranch`
-   `createdAt`
-   `updatedAt`

### Folder

-   `id`
-   `userId`
-   `parentId` (nullable)
-   `name`
-   `createdAt`
-   `updatedAt`
-   `deletedAt` (nullable)

### File

-   `id`
-   `userId`
-   `folderId` (nullable)
-   `name`
-   `mimeType`
-   `size`
-   `storagePath`
-   `blobSha`
-   `commitSha`
-   `createdAt`
-   `updatedAt`
-   `deletedAt` (nullable)

### UploadJob

-   `id`
-   `userId`
-   `fileName`
-   `fileSize`
-   `status`
-   `errorCode`
-   `errorMessage` (safe, non-sensitive)
-   `createdAt`
-   `updatedAt`
-   `completedAt`

### ShareLink (P1)

-   `id`
-   `fileId`
-   hashed token
-   `expiresAt`
-   `revokedAt`
-   `createdAt`

Use foreign keys, unique constraints, and indexes. Avoid storing file
binary data in PostgreSQL.

------------------------------------------------------------------------

## 8. API Requirements

API naming and payloads may be refined during implementation, but the
following capabilities are required.

  ---------------------------------------------------------------------------
  Method                  Endpoint                    Purpose
  ----------------------- --------------------------- -----------------------
  GET                     `/api/files`                List files in a folder

  POST                    `/api/files`                Create/upload file
                                                      metadata through upload
                                                      workflow

  GET                     `/api/files/:id`            Get file metadata

  PATCH                   `/api/files/:id`            Rename or move file

  DELETE                  `/api/files/:id`            Delete file

  GET                     `/api/files/:id/download`   Authenticated file
                                                      download

  GET                     `/api/folders`              List folders

  POST                    `/api/folders`              Create folder

  PATCH                   `/api/folders/:id`          Rename or move folder

  DELETE                  `/api/folders/:id`          Delete folder

  POST                    `/api/uploads`              Start upload

  GET                     `/api/uploads/:id`          Get upload status

  GET                     `/api/github/connect`       Start GitHub storage
                                                      authorization

  GET                     `/api/github/callback`      Handle GitHub
                                                      authorization callback

  POST                    `/api/github/disconnect`    Disconnect GitHub
                                                      storage

  POST                    `/api/webhooks/github`      Receive verified GitHub
                                                      webhooks
  ---------------------------------------------------------------------------

All endpoints must: - Validate input with schemas. - Require
authentication when appropriate. - Enforce ownership and
authorization. - Return consistent error responses. - Avoid leaking
secrets or private repository details. - Apply rate limiting to
sensitive operations.

Do not trust user-supplied `userId`, repository owner, repository name,
or GitHub path. Derive these from the authenticated user's server-side
records.

------------------------------------------------------------------------

## 9. Security Requirements

**SEC-001:** All production traffic must use HTTPS.

**SEC-002:** Secrets must be stored in platform environment secrets, not
committed to source control.

**SEC-003:** GitHub App private keys and OAuth client secrets must never
reach client-side bundles.

**SEC-004:** Encrypt persisted GitHub credentials using a server-side
encryption key, with key rotation planned.

**SEC-005:** Validate OAuth state and callback parameters to prevent
CSRF and account-linking attacks.

**SEC-006:** Prevent account takeover through unsafe account linking.
Require proof of control of both accounts before linking identities.

**SEC-007:** Enforce per-user authorization on every file, folder,
upload, download, and sharing operation.

**SEC-008:** Apply rate limiting to authentication, upload, download,
and GitHub connection routes.

**SEC-009:** Validate and normalize file names and storage paths. Reject
path traversal and control characters.

**SEC-010:** Never execute or render uploaded HTML, JavaScript, or other
active content as trusted application content.

**SEC-011:** Use safe response headers for downloads and previews,
including appropriate content disposition and content type.

**SEC-012:** Verify GitHub webhook signatures before processing webhook
events.

**SEC-013:** Redact access tokens, private keys, passwords, and
sensitive file contents from logs.

**SEC-014:** Use secure cookies and appropriate CSRF protections.

**SEC-015:** Provide account deletion and data-handling behavior that
explains what happens to the user's GitHub repository.

------------------------------------------------------------------------

## 10. Reliability and Consistency

GitHub and PostgreSQL are separate systems; there is no distributed
transaction between them.

The implementation must: - Record upload jobs before starting remote
writes. - Use idempotency keys or deterministic operation identifiers
where practical. - Track GitHub commit/blob identifiers. - Handle the
case where GitHub succeeds but PostgreSQL fails. - Provide a
reconciliation mechanism for incomplete operations. - Avoid reporting an
upload as completed until both storage and metadata are confirmed. - Use
safe retry logic that does not unintentionally overwrite existing
files. - Handle GitHub API rate-limit responses with backoff and clear
user feedback.

For MVP, document the consistency model and known failure cases.

------------------------------------------------------------------------

## 11. Hosting and Environment Requirements

### 11.1 Development

-   Node.js version compatible with the selected Next.js release.
-   npm (or one consistent package manager).
-   Local development server.
-   Neon development database.
-   GitHub OAuth App and GitHub App configured for development
    callbacks.
-   `.env.local` for local secrets.

### 11.2 Deployment Target

Proposed target: - Cloudflare Workers. - OpenNext Cloudflare adapter. -
Neon PostgreSQL. - GitHub App for storage. - Transactional email
provider for verification and password reset.

Before implementation, verify: - Current Next.js version compatibility
with OpenNext. - Runtime compatibility of Prisma and Better Auth. -
Request body and execution limits. - Maximum execution duration and
streaming support. - Environment secret configuration. - Database
connection behavior under serverless execution.

Do not assume that a free plan permits commercial use or unrestricted
public traffic. Review each provider's current terms, quotas, and
pricing before public launch.

### 11.3 Environment Variables

Create `.env.example` with placeholder values only.

Suggested variables:

``` env
# Application
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=http://localhost:3000
APP_URL=http://localhost:3000

# Database
DATABASE_URL=

# GitHub OAuth (GitDrive sign-in)
GITHUB_OAUTH_CLIENT_ID=
GITHUB_OAUTH_CLIENT_SECRET=

# GitHub App (storage authorization)
GITHUB_APP_ID=
GITHUB_APP_SLUG=
GITHUB_APP_PRIVATE_KEY=
GITHUB_APP_CLIENT_ID=
GITHUB_APP_CLIENT_SECRET=
GITHUB_WEBHOOK_SECRET=

# Email
RESEND_API_KEY=
EMAIL_FROM=

# Encryption
CREDENTIAL_ENCRYPTION_KEY=

# Application policy
MAX_UPLOAD_SIZE_MB=50
DEFAULT_USER_QUOTA_MB=
```

Never put real credentials in `.env.example`. Validate required
environment variables at application startup.

------------------------------------------------------------------------

## 12. Testing Requirements

### 12.1 Unit Tests

Test: - File-name and path validation. - Upload-size validation. - Quota
calculation. - Authorization helpers. - Storage-provider methods. -
Error mapping and retry rules.

### 12.2 Integration Tests

Test: - Registration and login. - GitHub OAuth. - GitHub App
installation and callback. - Private repository provisioning. - Database
persistence. - Upload and download using a test repository. - Rename,
move, and delete operations. - Revoked GitHub authorization. - GitHub
API rate-limit handling.

### 12.3 Security Tests

Test: - User A cannot read User B's file metadata. - User A cannot
download User B's file. - User A cannot delete or rename User B's
file. - Invalid or expired sessions are rejected. - OAuth state mismatch
is rejected. - Invalid webhook signatures are rejected. - Path traversal
attempts are rejected. - Oversized uploads are rejected. - Secrets do
not appear in browser responses or logs.

### 12.4 Upload Acceptance Tests

Test at minimum: - Small file (e.g. 1 KB). - Typical document (e.g. 5
MB). - Large file (e.g. 25 MB). - Target maximum (50 MB). - Unsupported
or malformed content. - Interrupted upload. - GitHub API failure. -
Database failure after GitHub success. - Duplicate filename.

The 50 MB acceptance test must be run against the actual deployment
runtime, not only localhost.

------------------------------------------------------------------------

## 13. MVP Acceptance Criteria

The MVP is considered ready for controlled testing when all P0 criteria
below pass:

1.  A visitor can register using email and password.
2.  A visitor can sign in using email and password.
3.  A user can sign in using GitHub OAuth.
4.  A user can separately authorize GitHub storage access.
5.  GitDrive automatically creates a private repository for the
    authorized user.
6.  The repository is linked to the correct GitDrive account.
7.  An authenticated user can create folders.
8.  An authenticated user can upload a file within the verified size
    limit.
9.  The uploaded file is stored in the user's private repository.
10. File metadata is persisted in PostgreSQL.
11. The user can list and search their own files.
12. The user can download their own files.
13. The user can rename and delete their own files.
14. Users cannot access each other's private files.
15. The dashboard displays storage usage.
16. Upload progress and failures are communicated clearly.
17. GitHub credentials are not exposed to the browser.
18. Core flows work in the deployed Cloudflare environment.
19. Tests cover authorization, upload limits, and cross-user isolation.
20. The product clearly communicates storage limits and GitHub-related
    constraints.

------------------------------------------------------------------------

## 14. Development Phases

### Phase 1 --- Foundation

-   Create Next.js project.
-   Configure TypeScript and Tailwind CSS.
-   Add shadcn/ui.
-   Configure Prisma and Neon.
-   Configure Cloudflare/OpenNext.
-   Add environment validation.
-   Establish linting and test setup.

### Phase 2 --- Authentication

-   Configure Better Auth.
-   Implement email/password registration and login.
-   Implement GitHub OAuth login.
-   Implement session protection.
-   Add email verification and password reset.

### Phase 3 --- GitHub Storage Connection

-   Create GitHub App.
-   Configure minimum required permissions.
-   Implement installation flow.
-   Implement private repository provisioning.
-   Persist repository connection metadata.
-   Handle retries and revoked access.

### Phase 4 --- File Manager

-   Implement folder hierarchy.
-   Implement file listing.
-   Implement upload jobs.
-   Implement upload and download.
-   Implement rename, move, and delete.
-   Implement quota checks and search.

### Phase 5 --- Dashboard

-   Implement responsive dashboard.
-   Implement sidebar and navigation.
-   Implement file list/grid.
-   Implement upload progress UI.
-   Implement empty, loading, and error states.
-   Implement settings and storage information.

### Phase 6 --- Hardening and Deployment

-   Add rate limiting.
-   Add security tests.
-   Add integration tests.
-   Test 50 MB uploads in production-like conditions.
-   Configure production secrets and domains.
-   Deploy to Cloudflare Workers.
-   Document limitations and operational procedures.

------------------------------------------------------------------------

## 15. Instructions for AI Coding Agents

The AI coding agent must follow these rules throughout development:

1.  Read this entire `requirements.md` before making changes.
2.  Treat the confirmed product decisions and P0 requirements as the
    source of truth.
3.  Work incrementally, one phase or clearly defined task at a time.
4.  Before editing, inspect the existing project structure and package
    versions.
5.  Do not overwrite existing files or configuration without inspecting
    them first.
6.  Use current official documentation when framework, provider, or API
    behavior may have changed.
7.  Do not invent API methods, environment variables, SDK capabilities,
    or provider limits.
8.  Prefer official SDKs and documented APIs.
9.  Keep TypeScript strict; avoid `any` unless justified and documented.
10. Keep UI components separate from business logic, database access,
    and provider integrations.
11. Keep all secrets and privileged operations on the server.
12. Validate every API input and enforce authorization on the server.
13. Do not use mock data in production paths. Mock data is allowed only
    in clearly identified development fixtures or tests.
14. Do not claim a feature is complete unless it has been implemented
    and tested.
15. Run relevant lint, type-check, and test commands after each
    meaningful change.
16. Fix errors introduced by the current task before proceeding.
17. Update documentation and `.env.example` when configuration changes.
18. Never place real credentials, tokens, private keys, or user files in
    source control.
19. If a requirement conflicts with a provider's actual technical limits
    or terms, stop and explain the conflict before implementing a
    workaround.
20. Do not silently change the architecture, storage provider,
    authentication approach, or product decisions. Explain the trade-off
    and request approval when a material change is needed.

### Required AI Work Report

At the end of each development task, provide:

-   What was implemented.
-   Files created or modified.
-   Dependencies added or changed.
-   Environment variables required.
-   Commands executed.
-   Tests and their results.
-   Known limitations or unresolved issues.
-   The exact next recommended task.

### First Task for the AI Agent

Start with **Phase 1 --- Foundation**.

First inspect the repository and runtime environment. Then: 1. Create or
configure the Next.js App Router project with TypeScript. 2. Configure
Tailwind CSS and shadcn/ui. 3. Add Prisma and configure the Neon
PostgreSQL connection using environment variables. 4. Add
`.env.example`. 5. Configure Cloudflare/OpenNext only after checking
compatibility with the installed Next.js version. 6. Run linting and
TypeScript checks. 7. Report what is complete and what credentials or
setup actions are still required.

Do not start implementing authentication, GitHub App integration, or
file upload until the foundation is verified.

------------------------------------------------------------------------

## 16. Risks and Open Technical Decisions

These items must be validated before claiming production readiness:

1.  **GitHub as file storage:** GitHub is a source-code hosting
    platform, not an object-storage service. Large files and high-volume
    file hosting may be restricted or throttled.
2.  **50 MB upload path:** Validate the actual API, request encoding,
    Workers limits, memory usage, and execution duration. Do not assume
    that a 50 MB file can be safely converted to Base64 and passed
    through a serverless function.
3.  **Repository history growth:** Deleting a file from the current tree
    does not erase prior Git history. Repository size can continue
    growing.
4.  **GitHub API rate limits:** Many users uploading and downloading
    files can exhaust API limits.
5.  **Public service economics:** Free-tier plans have quotas and terms.
    They may not permit commercial use or support production-scale
    traffic.
6.  **Authentication runtime compatibility:** Verify Better Auth,
    Prisma, and Cloudflare compatibility for the chosen versions.
7.  **Email delivery:** Email verification and password reset require a
    configured transactional email service.
8.  **Abuse prevention:** Public registration requires rate limits,
    quotas, abuse reporting, and account suspension capabilities.
9.  **Data deletion:** Define how account deletion affects the user's
    GitHub repository, tokens, database metadata, and backups.
10. **Privacy and legal pages:** Before public launch, provide accurate
    Terms of Service and Privacy Policy describing GitHub-based storage,
    retention, deletion, and provider dependencies.

Do not promise unlimited storage, permanent availability, or
production-grade durability while GitHub remains the primary storage
provider.

------------------------------------------------------------------------

## 17. Definition of Success

GitDrive's initial success is a secure, working MVP where a user can:

1.  Create a GitDrive account.
2.  Sign in with email/password or GitHub.
3.  Connect GitHub storage.
4.  Receive an automatically created private repository.
5.  Upload a file within the verified size limit.
6.  See that file in the GitDrive dashboard.
7.  Download, rename, and delete the file.
8.  Be confident that another GitDrive user cannot access their private
    files.

**End of requirements.**
