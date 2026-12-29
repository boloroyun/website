'use strict';
// Strictly branch-specific staging-only values; real mail, CRM, admin APIs,
// Cloudinary writes and live authentication credentials must never reach a preview.
const expected = {
  "LUX_PREVIEW_ISOLATED": "true",
  "CABINET_ESTIMATES_ENABLED": "true",
  "CABINET_PRIVATE_PHOTOS_ENABLED": "false",
  "LUX_ADMIN_ESTIMATE_ORIGIN": "https://preview-disabled.invalid",
  "RESEND_API_KEY": "re_preview_disabled_not_real",
  "SMTP_HOST": "127.0.0.1",
  "SMTP_PORT": "2525",
  "SMTP_USER": "preview-disabled",
  "SMTP_PASS": "preview-disabled",
  "CLOUDINARY_CLOUD_NAME": "preview-disabled",
  "CLOUDINARY_API_KEY": "preview-disabled",
  "CLOUDINARY_API_SECRET": "preview-disabled",
  "NEXT_PUBLIC_CRISP_WEBSITE_ID": "preview-disabled",
  "ADMIN_API_BASE": "https://preview-disabled.invalid",
  "NEXT_PUBLIC_ADMIN_API_BASE": "https://preview-disabled.invalid",
  "NEXTAUTH_URL": "https://preview-disabled.invalid",
  "SMTP_FROM": "preview@example.invalid",
  "EMAIL_HOST": "127.0.0.1",
  "EMAIL_PORT": "2525",
  "EMAIL_USER": "preview-disabled",
  "EMAIL_PASSWORD": "preview-disabled",
  "EMAIL_FROM": "preview@example.invalid",
  "NEXT_PUBLIC_SITE_URL": "https://preview-disabled.invalid",
  "CRISP_IDENTIFIER": "preview-disabled",
  "CRISP_KEY": "preview-disabled",
  "INTERNAL_API_TOKEN": "preview-disabled"
};
const authKeys = ["NEXTAUTH_SECRET"];
function checkPreview(env) {
  if (env.VERCEL_ENV !== 'preview' ||
      (env.VERCEL_TARGET_ENV && env.VERCEL_TARGET_ENV !== 'preview') ||
      (env.VERCEL_GIT_COMMIT_REF && env.VERCEL_GIT_COMMIT_REF !== 'feature/lux-fresh-start-20261221')) throw Error('Unexpected preview target');
  for (const [key,value] of Object.entries(expected)) if (env[key] !== value) throw Error('Staging integration isolation check failed: '+key);
  const secrets=authKeys.map(key=>env[key]);
  if (secrets.some(value=>typeof value!=='string'||value.length<32||!/^[A-Za-z0-9_-]+$/.test(value)) ||
      new Set(secrets).size!==secrets.length) throw Error('Staging-only test sign-in settings required');
}
module.exports = checkPreview;
