from unittest import IsolatedAsyncioTestCase
from unittest.mock import patch

from app.core.config import Settings
from app.services.groq_service import career_assessment_question, create_groq_client


class GroqSetupTests(IsolatedAsyncioTestCase):
    async def test_settings_and_client_without_network(self):
        with patch.dict("os.environ", {"GROQ_API_KEY": "test-only-key", "GROQ_MODEL": "test-model"}):
            settings = Settings(_env_file=None)
        self.assertEqual(settings.groq_model, "test-model")
        self.assertNotIn("test-only-key", repr(settings))
        async with create_groq_client(settings) as client:
            self.assertFalse(client.is_closed())
        self.assertTrue(client.is_closed())

    def test_missing_key_only_blocks_client_creation(self):
        for value in (None, "", "   "):
            settings = Settings(_env_file=None, groq_api_key=value)
            with self.subTest(value=value), self.assertRaisesRegex(ValueError, "GROQ_API_KEY"):
                create_groq_client(settings)

    def test_broad_career_assessment_preserves_specific_questions(self):
        self.assertIn("uygun", career_assessment_question("Yusuf’un kariyer hedefleri neler?"))
        self.assertIn("career direction", career_assessment_question("What are Yusuf’s career goals?"))
        for question in ("Yusuf’un kariyer hedefleri arasında hangi şirket var?", "Hangi API’leri yaptı?"):
            self.assertEqual(career_assessment_question(question), question)
