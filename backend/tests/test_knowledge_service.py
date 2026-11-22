from unittest import TestCase

from app.core.config import BACKEND_ROOT
from app.services.knowledge_service import knowledge_chunks, portfolio_context


class KnowledgeTests(TestCase):
    def test_chunks_preserve_all_source_content_and_order(self):
        chunks = knowledge_chunks()
        for path in (BACKEND_ROOT / "knowledge").glob("*.md"):
            with self.subTest(source=path.name):
                original = path.read_text(encoding="utf-8").splitlines()
                body = [line for line in original if line.strip() and not line.startswith("#")]
                content = [line for chunk in chunks if chunk.source == path.name
                           for line in chunk.text.splitlines() if line.strip()]
                self.assertEqual(content, body)
        for chunk in chunks:
            self.assertIn(chunk.text, portfolio_context())

    def test_records_keep_their_own_project_links_and_employer(self):
        chunks = knowledge_chunks()
        project = next(c for c in chunks if c.heading == "PawsFocus")
        self.assertIn("PawsFocus-PomodoroApp", project.text)
        self.assertNotIn("TaskManagement", project.text)
        internship = next(c for c in chunks if c.source == "experience.md" and "Rast Mobile" in c.text)
        self.assertIn("React Native", internship.text)
        self.assertNotIn("NeveraTech", internship.text)
