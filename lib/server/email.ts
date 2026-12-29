import { SendEmailCommand, SESClient } from "@aws-sdk/client-ses";

export async function sendEmail(to: string, subject: string, text: string) {
  const from = process.env.SES_FROM_EMAIL;
  if (!from) return; // email is off until a sender is configured

  const client = new SESClient({ region: process.env.AWS_REGION || "ap-south-1" });
  try {
    await client.send(
      new SendEmailCommand({
        Source: from,
        Destination: { ToAddresses: [to] },
        Message: {
          Subject: { Charset: "UTF-8", Data: subject },
          Body: { Text: { Charset: "UTF-8", Data: text } },
        },
      }),
    );
  } catch (err) {
    console.error("Email failed", err);
  }
}
