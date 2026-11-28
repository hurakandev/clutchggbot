"""Initial service entrypoint reserved for the Telegram Bot roadmap stage.

Webhook handlers and bot flows are added only with the Accounts & Security stage.
"""

from __future__ import annotations

import os


def main() -> None:
    required = ("TELEGRAM_BOT_TOKEN", "TELEGRAM_WEBHOOK_SECRET", "BACKEND_INTERNAL_URL", "TELEGRAM_SERVICE_KEY")
    missing = [key for key in required if not os.getenv(key)]
    if missing:
        raise SystemExit(f"Telegram Bot is not configured. Missing: {', '.join(missing)}")

    raise SystemExit(
        "Telegram Bot service scaffold is configured. "
        "Webhook routes and business handlers are implemented in the Accounts & Security stage."
    )


if __name__ == "__main__":
    main()
