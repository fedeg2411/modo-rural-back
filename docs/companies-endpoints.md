# Companies endpoints

This file documents the Companies endpoints and includes example requests.

## POST /companies
- Description: Create a company
- Auth: Required (Supabase JWT)
- Payload (JSON):
  - name: string (required, max 200)
  - taxId?: string (optional, max 64)
  - website?: string (optional, URL)
  - phone?: string (optional, max 32)
  - logoUrl?: string (optional, max 1024)

Example:

```json
{
  "name": "ACME Agro",
  "taxId": "30-12345678-9",
  "website": "https://acme.example",
  "phone": "+549112345678",
  "logoUrl": "https://cdn.example.com/logos/acme.png"
}
```

## GET /companies
- Description: List companies (paginated)
- Query params: page (default 1), limit (default 20)

## GET /companies/:id
- Description: Get company by id

## PATCH /companies/:id
- Description: Update company
- Payload: same fields as POST (all optional)

## DELETE /companies/:id
- Description: Delete company

---

Use the Postman collection file `postman/companies.postman_collection.json` to import these requests into Postman.
