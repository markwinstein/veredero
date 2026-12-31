import { escapeHtml } from "@/lib/unsubscribe";

const SITE_URL = "https://veredero.com";
const SITE_LABEL = "veredero.com";
const REPLY_EMAIL = "hello@veredero.com";
const POSTAL_ADDRESS = "500 Westover Dr #7506 · Sanford, NC 27330 · USA";

export const CONFIRM_SUBJECT = "Confirm your Veredero subscription";

export function buildConfirmText(confirmUrl: string): string {
  return [
    "Welcome to Veredero.",
    "",
    "You are on the list for independent gear and bicycles made for gravel, touring, and errands around town.",
    "",
    "Every Tuesday morning you will receive one weekly issue featuring five independent makers and standout gear picks.",
    "",
    `If you know an independent maker who belongs here, reply to ${REPLY_EMAIL} and tell us who they are.`,
    "",
    "Please confirm your email below. If this signup was unexpected, ignore this email and the list will stay unchanged.",
    "",
    `Confirm subscription: ${confirmUrl}`,
    "",
    "Veredero",
    "",
    "INDEPENDENT BIKE & GEAR DIRECTORY",
    `${SITE_LABEL}: ${SITE_URL}`,
    POSTAL_ADDRESS,
  ].join("\n");
}

export function buildConfirmHtml(confirmUrl: string): string {
  const safeConfirmUrl = escapeHtml(confirmUrl);

  return `<!DOCTYPE html>
<html lang="en" dir="ltr">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${CONFIRM_SUBJECT}</title>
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
                <td style="padding:16px 28px 8px 28px;border-top:1px solid rgba(28,27,24,0.16);font-family:Inter,ui-sans-serif,system-ui,sans-serif;font-size:14px;line-height:1.6;color:#6D685F;">
                  Please confirm your email below. If this signup was unexpected, ignore this email and the list will stay unchanged.
                </td>
              </tr>
              <tr>
                <td style="padding:16px 28px 28px 28px;">
                  <a href="${safeConfirmUrl}" style="display:block;width:100%;box-sizing:border-box;background:#2D5A3D;color:#FBF9F4;font-family:'IBM Plex Mono',ui-monospace,Menlo,monospace;font-size:14px;line-height:1.4;letter-spacing:0.08em;text-transform:uppercase;text-decoration:none;text-align:center;padding:16px 24px;">
                    Confirm subscription
                  </a>
                </td>
              </tr>
              <tr>
                <td style="padding:16px 28px 28px 28px;border-top:1px solid rgba(28,27,24,0.16);font-family:'IBM Plex Mono',ui-monospace,Menlo,monospace;font-size:12px;letter-spacing:0.08em;color:#6D685F;">
                  INDEPENDENT BIKE &amp; GEAR DIRECTORY
                  <div style="margin-top:12px;letter-spacing:0.04em;">
                    <a href="${SITE_URL}" style="color:#2D5A3D;text-decoration:underline;">${SITE_LABEL}</a>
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
