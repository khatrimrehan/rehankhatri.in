# Beyond Pixels — Rehan Khatri

Start with Node.js 24 and the existing npm lockfile. Run commands from the folder containing package.json.

    npm ci
    npm run dev

For a production build and a local preview, run

    npm run lint
    node scripts/check-contact.mjs
    node --test scripts/projects.test.mjs
    npm run build
    npm run preview

The contact test uses a mock. It cannot send email. The Vite preview serves static files only. Use a Vercel preview for serverless delivery and HTTP status tests.

## Portfolio work

The four case studies use static screenshots in public/projects. Edit src/data/projects.js for order and src/data/studies.js for copy. The React components in project-source/ are retained for reference and excluded from the production build. The A4 résumé source is scripts/resume.html.

## Deployment

Use the folder containing this file as the Vercel project root. Use the Vite build command above and the dist output directory. Keep api/contact.js in the project root's api folder. No deployment is performed by this ZIP.

The build runs scripts/pages.mjs after Vite to emit static HTML metadata for each route, 404.html, robots.txt and sitemap.xml. vercel.json uses clean URLs. Check /work, /work/citycast, /about and a nonexistent URL on a preview deployment. Public URLs default to https://rehankhatri.in in src/data/metadata.js. Check the PDF, profile links and public/social.jpg if the domain changes.

## Optional services

Copy the variable names from .env.example into the host configuration. Rebuild after changing VITE_ flags. No credentials are included.

- Direct mail uses Resend. Verify a sending domain, configure RESEND_API_KEY and CONTACT_FROM on the server, then enable VITE_DIRECT_CONTACT=true. Never put credentials into a VITE_ variable. Check that a test submission arrives at work@rehankhatri.in. Until enabled the postcard can be copied or opened in the visitor's email app. See POSTAL-CONTACT-NOTES.md.
- To load the optional analytics script, enable Vercel Web Analytics in the hosting account and set VITE_WEB_ANALYTICS=true. Verify events after deployment.

# rehankhatri.in
