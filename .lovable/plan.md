# Quick recap: how your site is connected (no changes needed)

```text
Customer -> pandoraglass.ca (GoDaddy domain) -> Cloudflare (hosts your website code)
                                                   |
                                  form submitted (quote / contact)
                                                   v
                                Lovable Cloud (database + form handlers)
                                     |                         |
                              saves to database          asks Resend to send email
                              (shows in /admin inbox)         |
                                                   noreply@pandoraglass.ca -> customer + pandoraglassinc@gmail.com
```

1. **GoDaddy** — where you bought pandoraglass.ca. Its DNS settings point the domain at Cloudflare (website) and hold the records Resend gave you to prove you own the domain.
2. **Cloudflare** — runs your website code (pulled from GitHub). It only needs the public keys already in the code; no secret keys live there.
3. **Lovable Cloud** — your database (gallery photos, collections, quotes, contact messages, admin login) plus the quote and contact handlers. Your Resend key is stored here as a secret.
4. **Resend** — sends the emails from noreply@pandoraglass.ca: a confirmation to the customer and a copy to pandoraglassinc@gmail.com for new quotes.
5. **GitHub** — holds the code; Cloudflare redeploys from it. Photos you upload in /admin go straight to the database, not GitHub.

Things to keep in mind:
- If photos/forms stop working, the database may be paused — resume it in Cloud settings.
- If emails stop, check the domain is still verified in Resend and the DNS records at GoDaddy are intact.
- After code changes here, redeploy on Cloudflare to see them on pandoraglass.ca.
