from unittest import IsolatedAsyncioTestCase
from pydantic import ValidationError
import httpx

from app.core.config import Settings
from app.main import app, settings


class ApiSecurityTests(IsolatedAsyncioTestCase):
    async def asyncSetUp(self):
        self.http = httpx.AsyncClient(transport=httpx.ASGITransport(app=app), base_url="http://test")
        self.addAsyncCleanup(self.http.aclose)

    async def test_preflight(self):
        origin = settings.cors_origins[0]
        headers = {"Origin": origin, "Access-Control-Request-Method": "POST",
                   "Access-Control-Request-Headers": "Content-Type, X-Chat-Session"}
        response = await self.http.options("/api/v1/chat/stream", headers=headers)
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.headers["access-control-allow-origin"], origin)
        headers["Origin"] = "https://other.invalid"
        response = await self.http.options("/api/v1/chat/stream", headers=headers)
        self.assertEqual(response.status_code, 400)
        self.assertNotIn("access-control-allow-origin", response.headers)

    def test_wildcard_configuration_rejected(self):
        with self.assertRaises(ValidationError):
            Settings(cors_origins=["*"])

    async def test_validation_does_not_echo_inputs(self):
        for path in ("/api/v1/chat", "/api/v1/chat/stream"):
            response = await self.http.post(path, json={"message": " ", "private-field": "private-value"})
            self.assertEqual(response.status_code, 422)
            self.assertNotIn("private", response.text)
