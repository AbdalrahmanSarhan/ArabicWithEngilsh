import { db } from "../db";
import { emailTemplates, emailLogs, emailSettings } from "@shared/schema";
import { eq } from "drizzle-orm";
import { Resend } from "resend";

export async function getResendClient() {
  // Try direct API key first (from secrets)
  const directApiKey = process.env.RESEND_API_KEY;
  if (directApiKey) {
    console.log("Using direct RESEND_API_KEY from secrets");
    return {
      client: new Resend(directApiKey),
      fromEmail: "info@arabicwithenglish.com",
    };
  }

  // Fallback to Replit connector
  const hostname = process.env.REPLIT_CONNECTORS_HOSTNAME;
  const xReplitToken = process.env.REPL_IDENTITY
    ? "repl " + process.env.REPL_IDENTITY
    : process.env.WEB_REPL_RENEWAL
      ? "depl " + process.env.WEB_REPL_RENEWAL
      : null;

  console.log("getResendClient: hostname =", hostname);
  console.log(
    "getResendClient: token type =",
    process.env.REPL_IDENTITY
      ? "REPL_IDENTITY"
      : process.env.WEB_REPL_RENEWAL
        ? "WEB_REPL_RENEWAL"
        : "NONE",
  );

  if (!xReplitToken) {
    throw new Error(
      "RESEND_API_KEY not found in secrets and X_REPLIT_TOKEN not available",
    );
  }

  if (!hostname) {
    throw new Error(
      "RESEND_API_KEY not found in secrets and REPLIT_CONNECTORS_HOSTNAME not available",
    );
  }

  const response = await fetch(
    "https://" +
      hostname +
      "/api/v2/connection?include_secrets=true&connector_names=resend",
    {
      headers: {
        Accept: "application/json",
        X_REPLIT_TOKEN: xReplitToken,
      },
    },
  );

  const data = await response.json();
  console.log("getResendClient: response status =", response.status);

  const connectionSettings = data.items?.[0];

  if (!connectionSettings || !connectionSettings.settings?.api_key) {
    console.error("Resend connection error:", JSON.stringify(data));
    throw new Error("Resend not connected or API key missing");
  }

  console.log(
    "getResendClient: from_email =",
    connectionSettings.settings.from_email,
  );

  return {
    client: new Resend(connectionSettings.settings.api_key),
    fromEmail: connectionSettings.settings.from_email,
  };
}

export function replaceVariables(
  text: string,
  data: Record<string, string>,
): string {
  let result = text;
  for (const [key, value] of Object.entries(data)) {
    result = result.replace(new RegExp(`{{${key}}}`, "g"), value || "");
  }
  return result;
}

export async function sendWelcomeEmail(
  recipientEmail: string,
  recipientName: string,
): Promise<boolean> {
  try {
    const [welcomeTemplate] = await db
      .select()
      .from(emailTemplates)
      .where(eq(emailTemplates.category, "welcome"));

    if (!welcomeTemplate || !welcomeTemplate.isActive) {
      console.log("No active welcome template found");
      return false;
    }

    const [settings] = await db.select().from(emailSettings);

    const variables: Record<string, string> = {
      name: recipientName,
      email: recipientEmail,
      meetingLink: welcomeTemplate.meetingLink || "",
      assessmentLink: welcomeTemplate.assessmentLink || "",
    };

    const subject = replaceVariables(welcomeTemplate.subject, variables);
    const bodyHtml = replaceVariables(
      welcomeTemplate.bodyHtml || "",
      variables,
    );
    const bodyText = replaceVariables(
      welcomeTemplate.bodyText || "",
      variables,
    );

    const { client, fromEmail } = await getResendClient();
    const senderName = settings?.fromName || "عربي مع إنجليزي";
    const fromAddress = `${senderName} <${fromEmail}>`;
    const replyTo = settings?.replyTo || fromEmail;

    console.log("Sending welcome email with:", {
      from: fromAddress,
      to: recipientEmail,
      subject,
    });

    const result = await client.emails.send({
      from: fromAddress,
      to: recipientEmail,
      subject,
      html: bodyHtml,
      text: bodyText,
      replyTo,
    });

    console.log("Resend result:", JSON.stringify(result));

    await db.insert(emailLogs).values({
      templateId: welcomeTemplate.id,
      recipientEmail,
      recipientName,
      subject,
      status: result.error ? "failed" : "sent",
      errorMessage: result.error?.message || null,
      sentAt: new Date(),
    });

    console.log(
      `Welcome email sent to ${recipientEmail}: ${result.error ? "failed - " + result.error.message : "success"}`,
    );
    return !result.error;
  } catch (error) {
    console.error("Error sending welcome email:", error);
    return false;
  }
}
