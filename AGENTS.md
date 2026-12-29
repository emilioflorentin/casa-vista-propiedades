# Architecture decisions

- Keep Spanish administrative boundary data as static TopoJSON and decode it on demand in the shared location overlay, because clickable map zones must work nationwide without a server or geocoding request per interaction.
- Pass selected map boundaries through the existing search selection contract and evaluate polygons in property and Roomie results, because a map section must filter by its real outline rather than an approximate radius.
- Read and write cookie consent only through `src/lib/consent.ts` (analytics) and the `cookie_consent` cookie (preferences), set together by `CookieBanner`, because one answer per purpose must reach both Lovable analytics and the app's own identifiers.
- Keep the site owner's legal identity in `src/lib/legal.ts` and render legal pages through `LegalLayout`, because every legal text must show the same owner data.
- Keep cost receipts in a private bucket and display them with short-lived signed URLs (`ReceiptLink`), because receipts are business documents only maintenance staff may open.
- Tenant incident photos upload into a folder named with the SHA-256 of the access code, because the storage rule accepts anonymous uploads only for an active tenant code.
- Professional logos are written only by the `professional-logo` edge function into `profile-avatars/logos/{user id}/` and recorded in `professional_logo_changes`, because the logo-change limit is enforced by a database trigger and must not be bypassable from the browser.
- The public site (www.piso-go.com) is deployed by `.github/workflows/deploy.yml` on GitHub Pages with `npm install` and `npm run build`; after any dependency change, check that a clean `npm install` resolves without peer conflicts, because a failed install silently leaves the old version live.
