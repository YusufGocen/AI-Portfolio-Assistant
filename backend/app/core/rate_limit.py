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


class DatabaseRateLimiter:
    """Serialize admission per namespace across application instances."""

    def __init__(self, url: str, namespace: str, ip_limit: int, session_limit: int, seconds: int = 60):
        self.url = url
        self.namespace = namespace
        self.ip_limit = ip_limit
        self.session_limit = session_limit
        self.seconds = seconds

    def admit(self, ip: str, session: str) -> int:
        import hashlib
        import psycopg

        limits = [(f"{self.namespace}:ip:{ip}", self.ip_limit),
                  (f"{self.namespace}:session:{session}", self.session_limit)]
        limits = [(hashlib.sha256(key.encode()).hexdigest(), limit) for key, limit in limits]
        with psycopg.connect(self.url, connect_timeout=5) as db:
            db.execute("SELECT pg_advisory_xact_lock(hashtext(%s))", (self.namespace,))
            db.execute("DELETE FROM rate_limit_windows WHERE expires_at <= clock_timestamp()")
            wait = 0
            for key, limit in limits:
                row = db.execute("""SELECT count, ceil(extract(epoch FROM expires_at-clock_timestamp()))
                    FROM rate_limit_windows WHERE key=%s""", (key,)).fetchone()
                if row and row[0] >= limit:
                    wait = max(wait, max(1, int(row[1])))
            if not wait:
                for key, _ in limits:
                    db.execute("""INSERT INTO rate_limit_windows(key,expires_at,count)
                        VALUES (%s,clock_timestamp()+%s*interval '1 second',1)
                        ON CONFLICT (key) DO UPDATE SET count=rate_limit_windows.count+1""",
                               (key, self.seconds))
            return wait
