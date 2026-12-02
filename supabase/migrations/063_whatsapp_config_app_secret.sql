-- Per-workspace encrypted Meta App Secret for Bring-Your-Own-Meta-App webhook verification.
-- When set, POST /api/whatsapp/webhook verifies X-Hub-Signature-256 against either
-- the platform-level META_APP_SECRET env var OR this workspace's decrypted app_secret.
ALTER TABLE whatsapp_config
  ADD COLUMN IF NOT EXISTS app_secret TEXT;
