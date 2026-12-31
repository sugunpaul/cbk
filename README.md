# Chitti Bible Kathalu: 2027 Bible Promise Card

Visitors open the site, enter their details, and receive a Bible promise card with their first name. The card appears only after MongoDB confirms that the details were saved.

Built with Next.js, TypeScript, MongoDB and Mongoose.

## Run it on your computer

You need Node.js 22 or later.

1. Install the packages: `npm install`
2. Copy `.env.example` to a new file named `.env.local`.
3. Fill in `MONGODB_URI` (see the next section).
4. Run `npm run admin:setup`, choose an admin password, and copy the two lines it prints into `.env.local`.
5. Start the site: `npm run dev`, then open http://localhost:3000

| Variable | Needed for |
| --- | --- |
| `MONGODB_URI` | Saving details. Required. |
| `APP_SECRET` | The delete button on the privacy page, and admin sign-in |
| `ADMIN_PASSWORD_HASH` | Admin sign-in |
| `PRIVACY_CONTACT_EMAIL` | The contact address shown on the privacy page |

## Set up MongoDB Atlas

1. **Create an account.** Sign up for free at https://www.mongodb.com/cloud/atlas/register
2. **Create a cluster.** Choose the free tier and a region near your visitors, such as Mumbai.
3. **Create a database user.** Open **Database Access** and add a user with a long generated password. Give it read and write access to the `chitti_bible_kathalu` database only, not an admin role.
4. **Configure network access.** Open **Network Access**.
   - For your computer, choose **Add Current IP Address**.
   - Vercel's standard plans do not use fixed IP addresses. The usual choice is to allow `0.0.0.0/0`, which means the database password is your main protection, so keep it long and private. For tighter control, use a Vercel plan with static IPs and allow only those.
5. **Copy the connection string.** On the cluster, choose **Connect**, then **Drivers**.
6. **Add it to `.env.local`.** Replace the username and password, and put the database name before the `?`:

   ```
   MONGODB_URI=mongodb+srv://USER:PASSWORD@cluster0.example.mongodb.net/chitti_bible_kathalu?retryWrites=true&w=majority
   ```

   If the password contains characters such as `@`, `/` or `#`, URL-encode them. If it contains `$`, write it as `\$` in `.env.local`.

The `promise_card_users` collection is created when the first person registers.

## Deploy to Vercel

1. Push the project to a GitHub repository. `.gitignore` already excludes `.env.local`; never commit it.
2. In Vercel, choose **Add New > Project** and import the repository.
3. Open **Settings > Environment Variables** and add the same variables as in `.env.local`. Mark them as sensitive.
4. Deploy. After changing a variable, redeploy for it to take effect.
5. On a real phone, make a card, download it, share it, and delete the test details.

## Admin dashboard

Go to `/admin` and sign in with the password you chose. It shows total registrations, names, dates of birth, locations and registration times, with search, pages of 25, and a delete button.

- Records are rendered on the server for a signed-in admin. No public endpoint returns them.
- Sessions last 8 hours. Sign-in allows 5 attempts per 15 minutes from one address.
- To change the password, run `npm run admin:setup` again and replace only `ADMIN_PASSWORD_HASH`. This signs everyone out. Keep the existing `APP_SECRET`, because visitors' delete buttons depend on it.

## One card per person

MongoDB refuses a second record with the same name and date of birth, ignoring capitals, spaces and dots. Someone who submits again sees their same card. There is no login, so a person who types a different name or date of birth is treated as someone new.

## Privacy

- Visitors can delete their own details from `/privacy`, on the device they used. For other requests, find and delete the record in the dashboard.
- Submitting the form is not consent to marketing. Do not use these details for channel messages.
- Decide how long you will keep the records, and delete them after that.
- Submissions are limited to 30 per 10 minutes from one address. Mobile networks share addresses between many people, so raise the limit in `app/api/promise-card/route.ts` if genuine visitors are blocked.

## Bible text

The verses are in `lib/promises.ts`.

- **Telugu:** Indian Revised Version (IRV) 2019, © 2017 Bridge Connectivity Solutions, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Wording is unchanged; unpaired quotation marks were tidied. The licence requires the credit line printed on the card.
- **English:** World English Bible, public domain.

## Checks

- `npm test` runs the validation tests.
- `npm run test:e2e` tests the whole site: the API, the visitor journey, the card and the dashboard. It needs a local MongoDB and Google Chrome, uses a temporary database, and never touches your real one. To include Safari's engine, run `npx playwright-core install webkit` once.
- `npm run typecheck` checks the types.
- `npm run build` makes the production build.
