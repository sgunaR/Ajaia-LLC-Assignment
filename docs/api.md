# API reference & testing

Base URL (local): **`http://localhost:3000`**

| Format | File |
|--------|------|
| OpenAPI 3 (Swagger) | [openapi.yaml](./openapi.yaml) — also at [/openapi.yaml](http://localhost:3000/openapi.yaml) when the app is running |
| VS Code / Cursor REST Client | [api.http](./api.http) |
| Quick table | [AGENTS.md § API](../AGENTS.md#api-reference-quick) |

## Authentication

There is no Bearer token. Sign-in sets an **encrypted session cookie** (`ajaia_docs_session`).

1. `POST /api/auth/login` with `{ "email": "alice@ajaia.demo" }`
2. Send the `Set-Cookie` on all following requests (browser does this automatically).

Demo emails: `alice@ajaia.demo`, `bob@ajaia.demo`, `carol@ajaia.demo`.

## Endpoints overview

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/users` | No | Demo users for login UI |
| POST | `/api/auth/login` | No | Create session |
| POST | `/api/auth/logout` | Cookie | End session |
| GET | `/api/auth/me` | Cookie | Current user |
| GET | `/api/documents` | Cookie | Owned + shared lists |
| POST | `/api/documents` | Cookie | Create document |
| GET | `/api/documents/{id}` | Cookie | Read (owner or shared) |
| PATCH | `/api/documents/{id}` | Cookie | Update content; title owner-only |
| DELETE | `/api/documents/{id}` | Cookie | Owner only |
| GET | `/api/documents/{id}/share` | Cookie | Owner: users + shares |
| POST | `/api/documents/{id}/share` | Cookie | Owner: `{ "userId": "..." }` |
| POST | `/api/documents/import` | Cookie | `multipart/form-data`: `file`, optional `documentId` |

Errors are usually `{ "error": "message" }` with `400` / `401` / `403` / `404` / `500`.

---

## Swagger UI (local)

1. Start the app: `npm run dev` (or Docker on port 3000).
2. Open **[http://localhost:3000/api-docs](http://localhost:3000/api-docs)** (or `/api-docs.html`) in your browser.

   **Docker:** rebuild the image after pulling changes (`docker build -t ajaia-docs .`), then run the container again.
3. Sign in at [/login](http://localhost:3000/login) in the **same browser** (session cookie).
4. On `/api-docs`, use **Try it out** on any endpoint (cookies are sent with `credentials: include`).

OpenAPI file only (no UI): [http://localhost:3000/openapi.yaml](http://localhost:3000/openapi.yaml)

**Alternative tools:** Import `docs/openapi.yaml` into [Postman](https://www.postman.com/), [Insomnia](https://insomnia.rest/), or [Bruno](https://www.usebruno.com/).

---

## curl (cookie jar)

From the repo root with the server running:

```bash
BASE=http://localhost:3000
COOKIES=/tmp/ajaia-cookies.txt

# 1. Login as Alice
curl -s -c "$COOKIES" -X POST "$BASE/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"alice@ajaia.demo"}'

# 2. Who am I?
curl -s -b "$COOKIES" "$BASE/api/auth/me"

# 3. List documents
curl -s -b "$COOKIES" "$BASE/api/documents"

# 4. Create document
curl -s -b "$COOKIES" -X POST "$BASE/api/documents" \
  -H "Content-Type: application/json" \
  -d '{"title":"API test doc"}'

# 5. Share with Bob (replace DOCUMENT_ID and BOB_USER_ID from GET /api/documents/{id}/share)
# curl -s -b "$COOKIES" -X POST "$BASE/api/documents/DOCUMENT_ID/share" \
#   -H "Content-Type: application/json" \
#   -d '{"userId":"BOB_USER_ID"}'

# 6. Import samples/welcome.md as new doc
curl -s -b "$COOKIES" -X POST "$BASE/api/documents/import" \
  -F "file=@samples/welcome.md"

# Logout
curl -s -b "$COOKIES" -c "$COOKIES" -X POST "$BASE/api/auth/logout"
```

Switch users: delete the cookie file, login as `bob@ajaia.demo`, repeat.

---

## VS Code / Cursor REST Client

Install the [REST Client](https://marketplace.visualstudio.com/items?itemName=humao.rest-client) extension, open **[api.http](./api.http)**, click **Send Request** above each block. The `@cookie` flow runs login once and reuses cookies.

---

## Document `content` format

`content` is a **stringified TipTap / ProseMirror JSON** document, e.g.:

```json
{
  "type": "doc",
  "content": [
    {
      "type": "paragraph",
      "content": [{ "type": "text", "text": "Hello" }]
    }
  ]
}
```

Store with `JSON.stringify(...)` in PATCH bodies.