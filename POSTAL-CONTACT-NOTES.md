# Postcard delivery

The Home postcard is in src/components/contact/PostalContact.jsx. It keeps the email draft and copy actions when direct delivery is unavailable. The Work and About contact links still open email.

For direct delivery, set the environment variables documented in README.md. Use a verified sender in CONTACT_FROM. The function in api/contact.js sends plain text to the fixed portfolio inbox and puts the visitor address in Reply-To. The review dialog only reports acceptance after the provider returns an ID. Acceptance does not guarantee inbox delivery.

The function checks the HTTP method, same-site origin, content type, field lengths, project and schedule choices and a honeypot. The throttle permits three attempts per minute per address on a warm instance. It resets across instances and deployments. For public traffic, add a persistent host-level rate rule for POST /api/contact. The function does not log message bodies. If you change the choices in the UI, also update the allowlists in api/contact.js.

Restored original postcard stylesheet and background from Original-Postal-Contact-React.zip. Retained current contact delivery, animation integration and field readability fixes.
