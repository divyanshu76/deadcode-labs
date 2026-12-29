import type { ReactNode } from "react";
import Image from "next/image";
import { LegalLayout, LegalSection } from "@/components/layout/LegalLayout";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  path: "/dark/privacy-policy",
  title: "DARK Privacy Policy",
  description:
    "Privacy Policy for DARK, the offline-first Android study and life organiser app by DEADCODE LABS: what stays on your phone, what YouTube and Google receive, permissions, backups and deletion.",
});

const EFFECTIVE = "December 18, 2026";
const UPDATED = "December 18, 2026";

const link = "text-signal-bright font-semibold underline hover:text-signal-dark break-words";

function Mail() {
  return (
    <a href="mailto:contact@deadcode.space?subject=DARK%20privacy" className={link}>
      contact@deadcode.space
    </a>
  );
}

function Ext({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={link}>
      {children}
    </a>
  );
}

export default function DarkPrivacyPolicyPage() {
  return (
    <LegalLayout title="Privacy Policy" lastUpdated={UPDATED}>
      <div className="flex flex-col sm:flex-row sm:items-center gap-5 p-5 sm:p-6 rounded-2xl border border-white/10 bg-white/[0.03]">
        <Image
          src="/dark/dark-logo.png"
          alt="DARK app icon"
          width={72}
          height={72}
          className="rounded-[18px] shrink-0"
          priority
        />
        <div className="space-y-1">
          <p className="text-xl sm:text-2xl font-bold text-ink tracking-tight">DARK</p>
          <p className="text-sm sm:text-base text-ink-soft">
            Offline-first study and life organiser for Android (package <code className="font-mono text-xs sm:text-sm">app.darkstudy.dark</code>)
          </p>
          <p className="text-xs sm:text-sm font-mono text-ink-muted">
            Developer: Divyanshu Verma, DEADCODE LABS · Effective: {EFFECTIVE} · Last updated: {UPDATED}
          </p>
        </div>
      </div>

      <LegalSection title="1. About DARK and this policy">
        <p>
          DARK is an Android app for studying and organising daily life. It lets you watch YouTube lectures, read and annotate PDFs, play
          videos stored on your phone, write and draw notes, plan tasks, run focus sessions, review flashcards and track your progress. Its
          Life Desk adds My Day, Fees &amp; Bills, a Personal Organizer for dates and reminders, and Quick Capture.
        </p>
        <p>
          This policy explains what information DARK keeps, where it is kept, what leaves your phone and who receives it. It applies to
          DARK version 1.0.4 and later unless this page says otherwise. DARK is developed and published by Divyanshu Verma (DEADCODE LABS),
          Mirzapur, Uttar Pradesh, India (&quot;we&quot;, &quot;us&quot;). The separate{" "}
          <a href="/privacy-policy" className={link}>
            DEADCODE LABS website privacy policy
          </a>{" "}
          covers the deadcode.space website, not the app.
        </p>
      </LegalSection>

      <LegalSection title="2. Summary">
        <ul className="list-disc pl-6 space-y-2">
          <li>DARK has no account, no sign-in and no cloud sync. Your study and Life Desk data is stored on your phone.</li>
          <li>
            We do not run any server for DARK and do not receive your notes, documents, tasks, payments, reminders or captures. DARK contains no
            analytics, advertising or crash-reporting SDKs.
          </li>
          <li>
            Some information does leave your phone: DARK&apos;s YouTube features connect to YouTube and Google, which receive information such
            as your IP address, device details and the videos you look up or play. See section 8.
          </li>
          <li>
            Backups and exports are ordinary, <strong>unencrypted</strong> files that you save to a place you choose. Whoever has the file can
            read it.
          </li>
          <li>DARK never makes, receives or verifies payments. Fees &amp; Bills only records what you enter.</li>
        </ul>
      </LegalSection>

      <LegalSection title="3. Information stored on your device">
        <p>DARK stores the following in its private app storage on your phone, created by you while you use the app:</p>
        <ul className="list-disc pl-6 space-y-2">
          <li>Subjects, lectures, YouTube video links, titles, channel names and thumbnail addresses, playback positions and watched time.</li>
          <li>Notes, handwriting and drawings, flashcards, review history, planner tasks and focus session history.</li>
          <li>PDFs you import, your reading position, bookmarks and annotations.</li>
          <li>Life Desk records: personal tasks, dates and reminders, Fees &amp; Bills records, receipts and Quick Capture items.</li>
          <li>
            App settings, such as theme, daily goal, recent YouTube searches (up to eight) and the list of reminders currently scheduled.
          </li>
        </ul>
        <p>
          This information is used only to provide DARK&apos;s features on your phone. It is not sent to us or to any other service, except
          where you share it yourself or where a YouTube feature needs it, as described below.
        </p>
      </LegalSection>

      <LegalSection title="4. Notes, PDFs, documents and attachments">
        <p>
          You choose files through Android&apos;s system file picker or photo picker. DARK does not ask for permission to read your storage,
          photos or media library and cannot browse your other files.
        </p>
        <ul className="list-disc pl-6 space-y-2">
          <li>PDFs you import are copied into DARK&apos;s private storage so they keep working if the original is moved.</li>
          <li>Note attachments are copied into DARK&apos;s private storage.</li>
          <li>
            Videos you open in DARK&apos;s video player are played from where they are on your phone. DARK records their title and your playback
            progress.
          </li>
          <li>PDFs, documents and videos are processed on your phone. DARK does not upload them anywhere.</li>
        </ul>
      </LegalSection>

      <LegalSection title="5. Personal tasks, reminders and calendar dates">
        <p>
          In My Day and the Personal Organizer you can save personal tasks, birthdays, anniversaries, appointments, exams, deadlines, events
          and reminders. These can include names, dates, times, places and notes you type.
        </p>
        <p>
          This information stays on your phone. DARK does not read or write your phone&apos;s calendar or contacts. Reminders are scheduled
          with Android&apos;s alarm and notification system on your device.
        </p>
      </LegalSection>

      <LegalSection title="6. Fees & Bills, payment history and receipts">
        <p>Fees &amp; Bills helps you keep track of fees and bills you need to pay. You may enter:</p>
        <ul className="list-disc pl-6 space-y-2">
          <li>Payment titles, categories, amounts, due dates and how often a payment repeats.</li>
          <li>
            When you choose <em>Mark as paid</em>: the amount, date, method (for example UPI, cash or card), an optional transaction reference
            such as a UTR, and an optional note. Partial payments are recorded the same way.
          </li>
          <li>Receipt photos or PDFs (up to 20 MB each), which are copied into DARK&apos;s private storage.</li>
        </ul>
        <p>
          DARK does not connect to banks, UPI apps, wallets or payment processors. It does not make or receive payments, and it does not check
          or verify whether a payment really happened. A payment shows as paid only because you marked it. Do not store card numbers, PINs,
          passwords or one-time codes in DARK.
        </p>
      </LegalSection>

      <LegalSection title="7. Quick Capture and Android sharing">
        <p>
          Quick Capture keeps short texts and links that you type, paste or share into DARK. When you share text from another app using
          Android&apos;s share menu and choose DARK, DARK receives only the shared text. YouTube links are added as lectures, and any other text
          or link is saved in Quick Capture. DARK does not open, fetch or preview links you save in Quick Capture.
        </p>
        <p>
          When you share or export something <em>from</em> DARK, for example a note as a PDF or image, it goes only to the app or location
          you pick. That app&apos;s own privacy policy then applies.
        </p>
      </LegalSection>

      <LegalSection title="8. YouTube features and Google">
        <p>
          DARK uses YouTube API Services, including the embedded YouTube player. By using DARK&apos;s YouTube features you agree to the{" "}
          <Ext href="https://www.youtube.com/t/terms">YouTube Terms of Service</Ext>, and Google&apos;s handling of information is governed by
          the <Ext href="https://policies.google.com/privacy">Google Privacy Policy</Ext>.
        </p>
        <p>When you use these features, your phone connects directly to YouTube and Google:</p>
        <ul className="list-disc pl-6 space-y-2">
          <li>
            <strong>Adding a video:</strong> DARK sends the video link to YouTube&apos;s public oEmbed service
            (www.youtube.com) to get its title and channel, and loads its thumbnail from YouTube&apos;s image servers (i.ytimg.com).
          </li>
          <li>
            <strong>Playing a video:</strong> the official YouTube player runs inside DARK in privacy-enhanced mode (youtube-nocookie.com).
            Privacy-enhanced mode reduces, but does not eliminate, what Google collects. When a video plays, Google can receive your IP
            address, device and browser details, the video and your playback activity, and may use cookies or similar technologies in the
            player.
          </li>
          <li>
            <strong>Searching and &quot;Open in YouTube&quot;:</strong> in the current version, YouTube search and some links open in the
            YouTube app or your browser, where YouTube and Google handle your activity under their own terms.
          </li>
        </ul>
        <p>
          YouTube activity is therefore not private from Google. DARK does not sign you in to YouTube, does not access your Google account
          and does not send your notes or other DARK data to YouTube. We do not receive any of the information Google collects through
          these features.
        </p>
      </LegalSection>

      <LegalSection title="9. Notifications and Android permissions">
        <p>DARK requests only these Android permissions:</p>
        <ul className="list-disc pl-6 space-y-2">
          <li>
            <strong>Internet and network state:</strong> for the YouTube features above, and to show when you are offline.
          </li>
          <li>
            <strong>Notifications</strong> (asked when first needed): focus-session alerts and Life Desk reminders for payments, dates and
            tasks. You can turn notifications off at any time in Android settings, and the rest of DARK keeps working.
          </li>
          <li>
            <strong>Exact alarms, run at startup, wake lock and vibrate:</strong> so reminders and timers arrive on time, are restored after
            your phone restarts, and keep the screen awake while you watch or study.
          </li>
          <li>
            <strong>Do Not Disturb access</strong> (optional): only if you turn on Lock-in, so DARK can silence interruptions during a focus
            session. It is used only after you grant it in Android settings.
          </li>
        </ul>
        <p>
          DARK does not request access to your location, contacts, calendar, camera, microphone, phone, SMS or device storage. Notifications
          are created on your phone; DARK does not use push notification services.
        </p>
      </LegalSection>

      <LegalSection title="10. Backup, restore and export">
        <ul className="list-disc pl-6 space-y-2">
          <li>
            <strong>DARK backup:</strong> creates one file containing your DARK database, imported PDFs, note attachments and Life Desk receipts.
            You choose where it is saved, for example your phone, an SD card or a cloud drive app you use. The file is not encrypted, so
            anyone who has it can read its contents.
          </li>
          <li>
            <strong>Restore:</strong> reads a backup file you pick and replaces the data in DARK on that phone.
          </li>
          <li>
            <strong>Exports:</strong> notes as Markdown, PDF or image files, and study history as CSV, are saved where you choose and are not
            encrypted.
          </li>
          <li>
            <strong>Android cloud backup is turned off</strong> for DARK. Your data is not automatically copied to Google Drive or moved to a
            new phone; only backups you make yourself are.
          </li>
        </ul>
        <p>
          If you save a backup or export to a cloud storage service, that service&apos;s privacy policy applies to the file. We never receive
          your backups.
        </p>
      </LegalSection>

      <LegalSection title="11. Data sharing and third parties">
        <p>We do not sell, rent or share your information, and we do not collect it on any server. The only third parties involved are:</p>
        <ul className="list-disc pl-6 space-y-2">
          <li>
            <strong>YouTube / Google LLC:</strong> for the YouTube features in section 8.
          </li>
          <li>
            <strong>Google Play:</strong> distributes and updates DARK. Google may collect information about installs and, if you have agreed in
            your Android settings, may share aggregated crash and performance statistics with us through Google Play Console. This happens
            under Google&apos;s terms, not through code in DARK.
          </li>
          <li>
            <strong>Apps and services you choose:</strong> when you share, export or save a backup to them.
          </li>
        </ul>
        <p>
          DARK contains no advertising, analytics, tracking, social media or crash-reporting SDKs. We may disclose information only if
          required by law, and as we do not hold your DARK data, in practice there is nothing on our side to disclose.
        </p>
      </LegalSection>

      <LegalSection title="12. Data retention">
        <ul className="list-disc pl-6 space-y-2">
          <li>Information in DARK stays on your phone until you delete it, reset DARK, clear its storage or uninstall it.</li>
          <li>Notes you delete move to Trash until you empty it. Other items are removed when you delete them.</li>
          <li>Backup and export files stay wherever you saved them until you delete them yourself.</li>
          <li>We do not retain any of your DARK data, because we never receive it.</li>
          <li>Information collected by YouTube, Google or Google Play is retained under their own policies.</li>
        </ul>
      </LegalSection>

      <LegalSection title="13. Deleting your data">
        <ul className="list-disc pl-6 space-y-2">
          <li>Delete individual notes, tasks, payments, dates, captures, receipts and files inside DARK.</li>
          <li>
            Delete everything with DARK&apos;s reset option in Settings. This permanently removes all DARK data on that phone, including
            imported PDFs, attachments and receipts. It cannot be undone.
          </li>
          <li>Clear DARK&apos;s storage in Android Settings, or uninstall DARK. Both remove all data stored inside the app.</li>
          <li>Delete any backup or export files you saved, from wherever you saved them.</li>
          <li>
            For information held by Google, use your Google account controls or contact Google, as described in the Google Privacy Policy.
          </li>
        </ul>
        <p>DARK has no user accounts, so there is no account to delete with us.</p>
      </LegalSection>

      <LegalSection title="14. Children's privacy">
        <p>
          DARK is a general-audience study and productivity app and is not directed at children under 13. We do not knowingly collect
          personal information from anyone, including children, because DARK does not send its data to us. YouTube content and the embedded
          player are provided by Google under YouTube&apos;s terms. Parents and guardians who have questions can contact us at <Mail />.
        </p>
      </LegalSection>

      <LegalSection title="15. Security measures and limitations">
        <ul className="list-disc pl-6 space-y-2">
          <li>DARK&apos;s data is kept in Android&apos;s private app storage, which other apps cannot normally read.</li>
          <li>
            DARK does not add its own encryption to its database or files. Protection at rest depends on your phone&apos;s screen lock and
            Android&apos;s device encryption, so use a secure screen lock.
          </li>
          <li>Backups and exports are not encrypted. Store and share them carefully.</li>
          <li>Connections to YouTube and Google use HTTPS.</li>
          <li>Receipt files are checked with a SHA-256 checksum when backed up and restored. This detects damaged files but does not hide their contents.</li>
          <li>
            No method of storage is completely secure. Anyone with access to your unlocked phone, a rooted device or your backup files may be
            able to read your DARK data.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="16. Your choices and rights">
        <p>
          Because your DARK data stays on your phone, you can view, correct, export and delete it yourself at any time, as described above.
          If you have a privacy request or complaint, including under India&apos;s Digital Personal Data Protection Act, 2023, contact us at{" "}
          <Mail /> and we will respond within a reasonable time.
        </p>
      </LegalSection>

      <LegalSection title="17. Changes to this policy">
        <p>
          We may update this policy when DARK changes, for example if a feature starts using a new service. We will publish the updated
          policy on this page and change the &quot;Last updated&quot; date. If a change significantly affects how information leaves your
          phone, we will also mention it in the app&apos;s update notes.
        </p>
      </LegalSection>

      <LegalSection title="18. Contact">
        <p>For questions about this policy or DARK&apos;s privacy practices:</p>
        <p>
          <strong>DEADCODE LABS</strong> (Divyanshu Verma, developer of DARK)
        </p>
        <p>
          Email: <Mail />
        </p>
        <p>Location: Mirzapur, Uttar Pradesh, India</p>
      </LegalSection>
    </LegalLayout>
  );
}
