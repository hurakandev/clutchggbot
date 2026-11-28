# CLUTCH.GG Telegram Bot (Python)

The Telegram bot is a separate Python service, as required by CLUTCH.GG v2.0. This folder reserves its service boundary and internal API contract. Bot workflows (registration, device confirmation, notifications, support, and Telegram Stars) are intentionally implemented in their corresponding roadmap stages rather than added as placeholders here.

The bot must call the Backend only through the private internal API using a dedicated service credential. Incoming Telegram webhooks must be HTTPS and validate `X-Telegram-Bot-Api-Secret-Token`.
