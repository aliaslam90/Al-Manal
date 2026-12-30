# Al Manal Dental Center website

Live site: https://almanalclinic.ae (Tasjeel hosting, files in `public_html`).

- Pages are plain HTML, CSS and `script.js`. `.htaccess` gives clean addresses such as `/services`, redirects and security headers.
- `api/booking.php`, `api/careers.php` and `api/subscribe.php` email each form to the clinic; bookings and applications include a PDF made by `backend/pdf.php`. There is no database or admin page.
- Vercel (https://al-manal.vercel.app) is a preview of the pages only. It does not run PHP, so forms there show the "please call" message.

## Updating the live site

Pushing to GitHub does not change the live site. Upload the changed files to `public_html` in cPanel's File Manager. The host's scanner rejects zips that contain JavaScript, so upload `script.js` on its own.
