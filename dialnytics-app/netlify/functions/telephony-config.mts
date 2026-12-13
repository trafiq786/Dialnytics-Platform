import { json, env } from "./_lib.mts";

// Public, non-secret telephony config the browser reads at runtime.
export default async (_req: Request) => {
  const sipWss = env("SIP_WSS");
  const sipDomain = env("SIP_DOMAIN");
  return json({
    configured: Boolean(sipWss),
    sipWss: sipWss || null,
    sipDomain: sipDomain || null,
    twilio: Boolean(env("TWILIO_ACCOUNT_SID") && env("TWILIO_AUTH_TOKEN")),
    connexcs: Boolean(env("CONNEXCS_API_TOKEN")),
    stripePublishableKey: env("STRIPE_PUBLISHABLE_KEY") || null,
  });
};
