import { escapeHtml } from "@/lib/unsubscribe";

const SITE_URL = "https://veredero.com";
const SITE_LABEL = "veredero.com";
const REPLY_EMAIL = "hello@veredero.com";
const POSTAL_ADDRESS = "500 Westover Dr #7506 · Sanford, NC 27330 · USA";

export const WELCOME_SUBJECT = "Welcome to Veredero";

export function buildWelcomeText(unsubscribeUrl: string): string {
  return [
    "Welcome to Veredero.",
    "",
    "You will receive one weekly issue every Tuesday morning. Each issue features five independent makers and standout gear picks for gravel, touring, and errands around town.",
    "",
    `Browse the directory: ${SITE_URL}`,
    "",
    `If you know an independent maker who belongs in the directory, reply to ${REPLY_EMAIL} and tell us who they are.`,
    "",
    "Veredero",
    "",
    `${SITE_LABEL}: ${SITE_URL}`,
    `unsubscribe: ${unsubscribeUrl}`,
    POSTAL_ADDRESS,
  ].join("\n");
}

export function buildWelcomeHtml(unsubscribeUrl: string): string {
  const safeUnsubscribeUrl = escapeHtml(unsubscribeUrl);

  return `<!DOCTYPE html>
<html lang="en" dir="ltr">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${WELCOME_SUBJECT}</title>
  </head>
  <body lang="en" dir="ltr" style="margin:0;padding:0;background:#F7F4EE;color:#1C1B18;">
    <div lang="en" dir="ltr" style="margin:0;padding:0;background:#F7F4EE;">
      <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background:#F7F4EE;">
        <tr>
          <td align="center" style="padding:32px 16px;">
            <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="max-width:560px;background:#FBF9F4;border:1px solid rgba(28,27,24,0.16);">
              <tr>
                <td style="padding:28px 28px 8px 28px;font-family:'IBM Plex Mono',ui-monospace,Menlo,monospace;font-size:13px;letter-spacing:0.22em;color:#1C1B18;">
                  VEREDERO
                </td>
              </tr>
              <tr>
                <td style="padding:0 28px 20px 28px;">
                  <div style="width:6px;height:6px;background:#B8532A;"></div>
                </td>
              </tr>
              <tr>
                <td style="padding:0 28px 12px 28px;border-top:1px solid rgba(28,27,24,0.16);">
                  <h1 style="margin:20px 0 0 0;font-family:'IBM Plex Mono',ui-monospace,Menlo,monospace;font-size:22px;line-height:1.3;font-weight:500;color:#1C1B18;">
                    Welcome to Veredero
                  </h1>
                </td>
              </tr>
              <tr>
                <td style="padding:8px 28px 0 28px;font-family:Inter,ui-sans-serif,system-ui,sans-serif;font-size:16px;line-height:1.6;color:#1C1B18;">
                  <p style="margin:0 0 16px 0;">
                    You are on the list for independent gear and bicycles made for gravel, touring, and errands around town.
                  </p>
                  <p style="margin:0 0 16px 0;">
                    Every Tuesday morning you will receive one weekly issue featuring five independent makers and standout gear picks.
                  </p>
                  <p style="margin:0 0 24px 0;">
                    If you know an independent maker who belongs here, reply to
                    <a href="mailto:${REPLY_EMAIL}" style="color:#2D5A3D;text-decoration:underline;">${REPLY_EMAIL}</a>
                    and tell us who they are.
                  </p>
                </td>
              </tr>
              <tr>
                <td style="padding:16px 28px 28px 28px;border-top:1px solid rgba(28,27,24,0.16);font-family:'IBM Plex Mono',ui-monospace,Menlo,monospace;font-size:12px;letter-spacing:0.08em;color:#6D685F;">
                  INDEPENDENT BIKE &amp; GEAR DIRECTORY
                  <div style="margin-top:12px;letter-spacing:0.04em;">
                    <a href="${SITE_URL}" style="color:#2D5A3D;text-decoration:underline;">${SITE_LABEL}</a>
                    <span style="color:#6D685F;"> · </span>
                    <a href="${safeUnsubscribeUrl}" style="color:#2D5A3D;text-decoration:underline;">unsubscribe</a>
                  </div>
                  <div style="margin-top:10px;letter-spacing:0.04em;line-height:1.5;color:#6D685F;">
                    ${POSTAL_ADDRESS}
                  </div>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </div>
  </body>
</html>`;
}
