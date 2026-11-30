# Moving to a private repo

The plan: the site moves from GitHub Pages to Cloudflare Pages, and the summary email is started by
a small Cloudflare timer. Both are free. Then the repo can go private without anything going
offline and while staying within GitHub's free 2,000 Actions minutes a month.

Do the steps in order. Nothing breaks until step 8, and by then everything already runs from the
new address. Household data lives in Firebase, so moving screens loses nothing that's synced.

## 1. Make a free Cloudflare account

Sign up at [dash.cloudflare.com/sign-up](https://dash.cloudflare.com/sign-up). Open
**Workers & Pages** once. Copy the **Account ID** shown on the right.

## 2. Make a Cloudflare token

**My Profile › API Tokens › Create Token › Create Custom Token**, with these permissions:

- Account · **Cloudflare Pages** · Edit
- Account · **Workers Scripts** · Edit

Create it and copy the token.

## 3. Make a GitHub token for the email timer

Go to [github.com/settings/personal-access-tokens/new](https://github.com/settings/personal-access-tokens/new):

- **Repository access:** Only select repositories › Home-Assistance
- **Permissions › Repository › Actions:** Read and write. Nothing else; it can start workflows, not change code.
- **Expiration:** a year. Put a reminder in your calendar to renew it.

## 4. Add three secrets

In the repo go to **Settings › Secrets and variables › Actions › New repository secret**:

| Secret | Value |
| --- | --- |
| `CLOUDFLARE_ACCOUNT_ID` | the Account ID from step 1 |
| `CLOUDFLARE_API_TOKEN` | the token from step 2 |
| `EMAIL_TIMER_GITHUB_TOKEN` | the token from step 3 |

## 5. Deploy both

Merge the pull request. The site deploy now publishes to GitHub Pages *and* Cloudflare Pages.
Then go to **Actions › Deploy email timer › Run workflow**.

The new address is shown at **Workers & Pages › hometide** in Cloudflare, usually
`https://hometide.pages.dev`.

## 6. Let the new address sign in

- **Firebase console › Authentication › Settings › Authorized domains › Add domain:** `hometide.pages.dev`
- **Google Cloud › APIs & Services › Credentials:** open the **Browser key** and add
  `https://hometide.pages.dev/*` under Website restrictions. Then open the Fitbit **OAuth client**
  and add `https://hometide.pages.dev` as an authorized JavaScript origin.

## 7. Switch the email to the timer, then move each screen

1. Under **Settings › Secrets and variables › Actions › Variables**, add the variable `EMAIL_TIMER`
   with the value `on`. This turns off the old hourly runs, which are only free on a public repo.
2. Check that the next email (7:30 AM, noon, 5 PM or 9 PM) arrives on time.
3. On the fridge and each phone, open the new address, install it (Edge: **⋯ › Apps › Install**;
   iPhone: **Share › Add to Home Screen**), sign in with Google and you're back in your household.
   Pick **Who uses this device**, the theme and phone alerts again: those settings are kept per
   device. Then remove the old app.

## 8. Make the repo private

**Settings › General › Danger Zone › Change repository visibility › Make private.** The GitHub
Pages copy goes offline, and from then on each deploy goes to Cloudflare only.

After a week, look at **Settings › Billing and plans › Usage** (on your account) to check Actions
minutes. With the timer, expect a few hundred minutes a month.

## Good to know

- **Household in another time zone?** Add it to `TIMEZONES` in `workers/email-timer/wrangler.toml`
  (for example `America/Los_Angeles,Asia/Ho_Chi_Minh`). Each extra zone adds 4 short runs a day.
- **The email didn't come:** open the worker's address (Cloudflare › Workers & Pages ›
  hometide-email-timer) to see when it will start the next run, and check the
  **Daily summary email** runs in the Actions tab. If the GitHub token expired, make a new one
  (step 3), update the secret and run **Deploy email timer** again.
- **To undo before step 8:** delete the `EMAIL_TIMER` variable and keep using the old address.
