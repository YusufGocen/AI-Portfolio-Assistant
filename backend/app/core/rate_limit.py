from collections import OrderedDict
from dataclasses import dataclass
from math import ceil
from time import monotonic


@dataclass
class Window:
    expires: float
    count: int = 0


class ChatRateLimiter:
    """Single-process fixed windows. Called synchronously on the ASGI event loop."""

    def __init__(self, ip_limit: int, session_limit: int, seconds: int = 60):
        self.ip_limit = ip_limit
        self.session_limit = session_limit
        self.seconds = seconds
        self.windows: OrderedDict[tuple[str, str], Window] = OrderedDict()

    def admit(self, ip: str, session: str) -> int:
        now = monotonic()
        while self.windows and next(iter(self.windows.values())).expires <= now:
            self.windows.popitem(last=False)
        limits = [(("ip", ip), self.ip_limit), (("session", session), self.session_limit)]
        wait = 0
        for key, limit in limits:
            window = self.windows.get(key)
            if window and window.count >= limit:
                wait = max(wait, ceil(window.expires - now))
        if not wait:
            for key, _ in limits:
                self.windows.setdefault(key, Window(now + self.seconds)).count += 1
        return wait
