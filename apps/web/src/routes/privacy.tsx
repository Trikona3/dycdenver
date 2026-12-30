import type { Route } from './+types/privacy';
import { seo } from '@/lib/seo';
import { openCookiePreferences } from '@/lib/cookie-consent';
import { PRIVACY_CONTACT_EMAIL } from '@/lib/registration-consent';

export function meta({ matches, location }: Route.MetaArgs) {
  return seo({ matches, location }, {
    title: 'Privacy & Cookies | Om Yoga Denver',
    description: 'How Om Yoga Denver uses registration information, protects submissions and lets you choose optional cookies.',
  });
}

export default function Privacy() {
  const contactEmail = PRIVACY_CONTACT_EMAIL;
  return (
    <main className="privacy-page section-rail">
      <span className="eyebrow">YOUR INFORMATION, YOUR CHOICES</span>
      <h1>Privacy & cookies</h1>
      <p className="privacy-updated">Updated December 17, 2026</p>
      <p>This notice describes the information used by the Om Yoga Denver website and the choices available to you.</p>

      <section id="registration" aria-labelledby="registration-privacy-heading">
        <h2 id="registration-privacy-heading">How we use your information</h2>
        <p>When you register for details, we collect your name and email, your optional phone number, programme interest, optional message and your agreement to be contacted. We use these details to answer your request and share information about the programmes you select. Providing a phone number lets our team respond to your request by phone; this form does not authorize automated promotional texts.</p>
        <p>Programme choices and messages can reveal spiritual or religious interests. Sharing these interests is optional: you can leave the programme as “Not sure yet” and leave the message blank. Please do not include medical, financial or other sensitive information in your message.</p>
        <p>Event registration also collects the event you choose, a phone number and any optional remarks you provide. Please do not include sensitive personal information in remarks. Event questions collect your email, question and optional name.</p>
        <p>You can create an account separately or choose account creation during event registration. We use your name, email and sign-in information to manage your account. Creating an account does not register you for an event or subscribe you to marketing updates. Registrations made while signed in are linked to your account so you can view your events. Earlier guest registrations can appear once your account's email address has been verified.</p>
        <p>Submissions are stored in a private database and are not shown on public event pages. Authorized team members use them to handle requests and registrations. Our hosting and security providers process information needed to operate the website.</p>
      </section>

      <section id="updates" aria-labelledby="event-updates-heading">
        <h2 id="event-updates-heading">Event updates by email or text</h2>
        <p>The registration form offers separate, optional choices for future event and programme updates by email and text. Both are selected by default; you can untick either before registering. Registering for details does not require either choice. We store the choices, the consent wording and the time they were recorded so the team can honor your preferences.</p>
        <p>If you choose text updates, your phone number is required. Messages may be automated; frequency varies and message and data rates may apply. Reply STOP to unsubscribe or HELP for assistance when receiving texts. You can also withdraw either choice by emailing <a href={`mailto:${contactEmail}`}>{contactEmail}</a>. Marketing emails must include an unsubscribe method.</p>
      </section>

      <section id="cookies" aria-labelledby="cookie-privacy-heading">
        <h2 id="cookie-privacy-heading">Cookies and browser storage</h2>
        <p>Essential storage supports security, sign-in, your chosen theme and cookie preferences. These functions remain available when you reject optional cookies. Your cookie choice is remembered for approximately six months.</p>
        <p>Optional analytics, site-performance and marketing categories are off until you allow them. Where configured, analytics can measure website use and marketing tools can measure advertising interactions. You can accept, reject or choose categories in the cookie controls. Changing your mind does not stop you from using the registration form.</p>
        <p>We honor Global Privacy Control by keeping optional marketing disabled when that browser signal is enabled. Rejecting or withdrawing optional tracking stops future optional script loading; the page may reload to apply your change.</p>
        <p>Our controls use your cookie choices and Global Privacy Control; the site does not separately interpret legacy “Do Not Track” signals.</p>
        <button className="text-link" type="button" onClick={openCookiePreferences}>Change cookie settings</button>
      </section>

      <section aria-labelledby="provider-privacy-heading">
        <h2 id="provider-privacy-heading">Services used by this website</h2>
        <p>Cloudflare Turnstile checks registration and question forms for spam. It processes technical information about the browser and connection to perform security verification. Learn more in <a href="https://www.cloudflare.com/privacypolicy/" target="_blank" rel="noopener noreferrer">Cloudflare’s privacy policy</a>.</p>
        <p>Our hosting platform provides website and database services. Some images are delivered by Hostinger and fonts by Google Fonts; those services receive the technical connection information needed to deliver the files. Optional Google Analytics or Meta advertising tools, if configured, are controlled by the relevant cookie choices.</p>
      </section>

      <section aria-labelledby="children-privacy-heading">
        <h2 id="children-privacy-heading">Parents and children</h2>
        <p>Adults should submit these forms. For children’s programmes, a parent or guardian should use their own contact details. Please do not enter a child’s personal email, phone number or other sensitive information. If you believe a child has submitted personal information, contact us using the process below so our team can review and remove it as appropriate.</p>
      </section>

      <section aria-labelledby="retention-privacy-heading">
        <h2 id="retention-privacy-heading">Storage and retention</h2>
        <p>Registration details remain in the private database until our team deletes them, including when handling a verified deletion request. Security logs and backups may follow separate hosting-provider retention schedules. You can ask what information is held about you and request its deletion.</p>
      </section>

      <section id="requests" aria-labelledby="requests-privacy-heading">
        <h2 id="requests-privacy-heading">Questions and privacy requests</h2>
        <p>You can ask to access, correct, delete or receive a copy of your information, withdraw permission to be contacted, or raise a privacy concern. Depending on the laws that apply, you may have additional rights, including opting out of sale, targeted advertising or certain profiling. Cookie settings are available in the footer on every page.</p>
        <p>{contactEmail
          ? <>Send your request to <a href={`mailto:${contactEmail}`}>{contactEmail}</a>.</>
          : <>Use the <a href="/#connect">registration form</a>, select “Not sure yet” and write “Privacy request” in the optional message with the action you want us to take.</>}
          {' '}Use the email associated with your request when possible. We may need proportionate information to verify your identity before releasing or deleting records; please do not send identity documents through the form.</p>
        <p>If you disagree with our response, reply and ask our team to reconsider it. Where applicable, you can also contact the <a href="https://coag.gov/file-complaint/" target="_blank" rel="noopener noreferrer">Colorado Attorney General</a>. We handle requests under the requirements and time limits that apply to them.</p>
      </section>

      <section aria-labelledby="updates-privacy-heading">
        <h2 id="updates-privacy-heading">Changes to this notice</h2>
        <p>Updates will be posted on this page with a revised date. If the way information is used changes in a way that needs new permission, that permission must be obtained before the new use.</p>
      </section>
    </main>
  );
}
