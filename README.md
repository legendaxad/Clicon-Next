# clicon-web

Next.js frontend of **Clicon**, a multi-seller electronics marketplace built from the Clicon Figma design.
The backend lives in the separate `clicon` project (NestJS + GraphQL + MongoDB).

## Stack

- Next.js 14 (Pages Router), React 18, TypeScript
- Apollo Client with `apollo-upload-client`, reactive vars in `apollo/store.ts`
- MUI 5 + SCSS (`scss/pc`, `scss/mobile`), next-i18next, sweetalert2, swiper

## Run locally

```bash
cp .env.example .env.local   # points to clicon-api on http://localhost:3007
yarn install                 # or npm install
yarn dev                     # http://localhost:3000
```

## Structure

| Folder | Contents |
| --- | --- |
| `apollo/` | Apollo client, reactive vars, `user/` and `admin/` GraphQL documents |
| `libs/auth` | login, signup, token storage, `userVar` |
| `libs/components` | `Top`, `Footer`, layouts, `admin/`, `seller/`, `panel/`, `common/` |
| `libs/enums`, `libs/types` | mirrors of the clicon-api enums and DTOs |
| `pages/` | store pages, `/_admin` super admin panel, `/_seller` seller panel |
| `scss/` | `MaterialTheme/`, `pc/`, `mobile/`, `variables.scss` (Figma colors) |

## Roles

| Role | Home after sign in |
| --- | --- |
| USER (buyer) | `/` |
| SELLER | `/_seller` (stays PENDING until a super admin approves the store) |
| ADMIN (super admin) | `/_admin` |
