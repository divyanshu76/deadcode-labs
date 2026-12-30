# The Workroom

The studio concierge on the website. A visitor's question goes from the chat
panel to `POST /api/workroom`, where the site's own answer engine matches it to
approved copy. **It needs no AI service and no API key.** Each reply is marked
"Prepared answer from the studio, not AI".

Live AI (Google's Gemini) is optional and off until `GEMINI_API_KEY` is set. When
it is on, the engine takes over whenever Gemini can't answer.

## Set it up

1. **Database.** In the Supabase dashboard for the website's project, open the
   SQL Editor, paste `supabase/migrations/20261229_create_workroom_tables.sql`
   and run it. It only adds things, and running it twice is safe.
2. **Live AI, optional.** Skip steps 2 to 4 to run without AI. Sign in to [Google AI Studio](https://aistudio.google.com/apikey)
   and create an API key in a **new project that has no billing account**. The
   project should show "Set up billing"; leave it that way. Google may ask you
   to verify the project with your phone, which is free.
3. Add the key as `GEMINI_API_KEY` in Vercel under Settings → Environment
   Variables, and in `.env.local` to try it on your computer. Redeploy.
4. Look up the model's daily limit on the
   [rate limit page](https://aistudio.google.com/rate-limit) and set
   `WORKROOM_DAILY_LIMIT` a little below it.

| Variable | Needed | Purpose |
| --- | --- | --- |
| `GEMINI_API_KEY` | only for live AI | Server only. Never prefix it with `NEXT_PUBLIC_`. |
| `GEMINI_MODEL` | no | `gemini-3.5-flash-lite` (default) or `gemini-helium`. Anything else is ignored. |
| `WORKROOM_DAILY_LIMIT` | no | Questions per day, whole site, that may go to live AI. Defaults to 300. |
| `CRON_SECRET` | yes | For the database check, see [SUPABASE.md](SUPABASE.md). |

## Staying free

The code only calls models Google lists as free of charge on the
[free tier](https://ai.google.dev/gemini-api/docs/pricing), and never changes
model by itself. But **billing belongs to the Google project, not the code**: a
key from a project with billing linked is charged for the same requests. Keep
that project without a billing account, and Google refuses extra requests
instead of charging for them.

Google does not publish fixed free limits for these models. They vary by account
and can change; the rate limit page above shows yours.

| What happens | What the visitor gets | Then |
| --- | --- | --- |
| More than 8 questions a minute or 30 an hour from one visitor | A polite request to wait | |
| More than 10 live replies a minute, per server instance | Prepared answers | Live again within a minute |
| `WORKROOM_DAILY_LIMIT` reached | Prepared answers | Live again after midnight UTC |
| Google's per-minute limit | Prepared answers | Retried when Google says, or after a minute |
| Google's daily limit | Prepared answers | Retried after midnight Pacific time |
| No reply within 12 seconds, or Google is down | A prepared answer | Retried after 30 seconds |
| Key, project or model refused | Prepared answers | Retried every 10 minutes. Look for `rejected` in the Vercel logs |
| Safety filter stops the reply | A prepared answer | |

Pauses are remembered per server instance, so a new instance may find out about
a limit for itself with one quick refused request.

## Prepared answers

These use no AI. Three files in `src/lib/workroom/` do the work:

- `language.ts` turns English, Hinglish and Hindi, with common misspellings, into one
  small vocabulary, so "kitne din lagenge" and "how many days will it take" read alike;
- `intents.ts` scores the question against each topic. Words that rule a topic out are
  under `unless`, "I don't want AI" is removed before scoring, and unfamiliar words lower
  the score, so "price of gold" isn't answered with our prices;
- `offline.ts` writes the reply. A score of 3 or more is answered, 2 to 3 gets "Did you
  mean…?", and anything lower is handed to the brief form, email and WhatsApp.

Replies come from approved entries, from the `studio_pricing` rows, or from `REPLIES` for
topics with nothing approved, such as discounts, EMI, hosting or SEO. Those say the studio
will confirm. Every price comes from `studio_pricing`, even when an FAQ also mentions it:
the FAQ's own figures are used only if there are no published prices.

Follow-ups such as "and for an online store?", "the second one" or "aur batao" are worked
out from the visitor's messages in the current chat, sent with each question. Nothing is
stored on the server, and our own earlier replies are ignored because the browser sends them.

**DukaanX** has its own file, `dukaanx.ts`, which is asked first because the app shares words
such as bills, payments and Android with our services. It recognises the name however it is
spelt, keeps "does it work offline?" on the app while the app is being discussed, and picks
an approved DukaanX entry by its title. When the app changes, edit those entries.

**To retire a project,** remove its entry and add its name to `RETIRED_PROJECTS` in
`src/data/studio-knowledge.ts`. Its old database row is then ignored, the update SQL unpublishes
it, and a question about it is pointed to DukaanX.

It works with the database down. It can't give advice or handle a question no topic covers.

**When an answer is wrong,** add the question to `tests/workroom-questions.test.ts`, then a
word in `language.ts` or a signal in `intents.ts`, and run `npm test`. A new FAQ row in
Supabase is matched only when a visitor asks it word for word, until a topic points to it
in `ENTRIES`. When you approve a policy, such as a discount, replace its text in `REPLIES`.

## Use a different AI service

Write a file like `src/lib/workroom/ai/gemini.ts` that fills in `AiProvider`
from `types.ts`, and choose it in `ai/assistant.ts`. Redaction, limits, time-outs, the
fallback and the chat window stay as they are. The privacy policy mentions Google
only while a key is set; name the new service there.

## Change prices, contacts or policies

`src/data/business.ts` is the one place for prices in India, the WhatsApp
numbers, the refund policy and the list of terms still awaiting approval. The
pricing cards, budget choices, refund page, emails and the concierge all read it.

1. Edit `src/data/business.ts`.
2. Run `npm run knowledge:sql`. It rewrites `supabase/knowledge-update.sql`.
3. Run `npm test`, then deploy the site.
4. Run `supabase/knowledge-update.sql` in the Supabase SQL Editor. The concierge
   picks it up within five minutes. (Skip this if the tables don't exist yet:
   the migration carries the same content.)

**International prices.** The approved USD starting prices are in
`src/data/international-pricing.ts`. Change them there and follow steps 2 to 4.
Setting `approved` to false hides them and offers a quotation instead. Rupee and
dollar prices are separate lists and are never converted.

Other facts (services, portfolio, FAQs) are in `src/data/studio-knowledge.ts`
and follow the same steps. You can also edit rows directly in Supabase → Table
Editor; only rows with `published` ticked are used, and an empty `price` means
"custom quotation". Step 4 overwrites direct edits to rows with the same title.

**Awaiting the owner.** Advance percentage, milestones, payment methods, GST,
delivery times, revisions, maintenance charges, domain and hosting charges,
third-party charges, and payment methods and currencies for international projects.
The concierge says these need confirmation.

## Privacy

Conversations are not stored on the server or logged. They live in the visitor's
browser tab. `chat_usage` holds only counts against a scrambled address that
changes daily. No table is readable with the public (anon) key.

Google uses what is sent to the free tier to improve its products, and people may
read it. So `src/lib/workroom/redact.ts` first removes email addresses, phone,
card, Aadhaar, PAN, GST, IFSC and account numbers, UPI addresses, passwords and
keys, link parameters, and names, addresses and birth dates that are labelled as
such. It can't recognise a name or address mentioned in passing, so the chat also
asks visitors to leave personal details out.

Google's [terms](https://ai.google.dev/gemini-api/terms) allow only the paid
service for visitors in the EEA, the UK and Switzerland. They get prepared
answers, and nothing they write is sent. The terms also rule out services aimed
at, or likely to be used by, people under 18.
