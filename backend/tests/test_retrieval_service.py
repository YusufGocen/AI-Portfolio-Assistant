from unittest import TestCase
from unittest.mock import patch

from app.repositories.knowledge import SearchHit
from app.schemas.chat import ChatRequest
from app.services.retrieval_service import select_context


class RetrievalTests(TestCase):
    def setUp(self):
        self.embed = self.enterContext(patch("app.services.retrieval_service.embed", return_value=[[0.1]]))
        self.search = self.enterContext(patch("app.services.retrieval_service.nearest"))
        self.search.return_value = [SearchHit("experience.md", 2, "Deneyim", "Rast Mobile", .8)]

    def test_history_adds_evidence_without_replacing_the_current_question(self):
        history = [{"role": "user", "content": "Rast Mobile stajı nasıldı?"}]
        self.embed.return_value = [[0.1], [0.2]]
        extra = SearchHit("profile.md", 0, "Profil", "Web ve mobil", .7)
        direct = self.search.return_value[0]
        self.search.side_effect = [[direct], [direct, extra]]
        question = "Bundan nasıl bir sonuç çıkarırsın?"
        context = select_context("db", ChatRequest(message=question, history=history))
        direct_query, contextual_query = self.embed.call_args.args[0]
        self.assertEqual(direct_query, question)
        self.assertIn("Rast Mobile", contextual_query)
        self.assertEqual(context.count("Rast Mobile"), 1)
        self.assertIn("Web ve mobil", context)

    def test_overview_expands_requested_section(self):
        for question in ("Tüm iş deneyimlerini anlat", "Describe his work history"):
            context = select_context("db", ChatRequest(message=question))
            self.assertEqual(self.search.call_args.kwargs["include_sources"], ["experience.md"])
            self.assertEqual(context, "# Deneyim\nRast Mobile")

    def test_overview_keeps_employers_in_source_order(self):
        self.search.return_value = [
            SearchHit("experience.md", 4, "Deneyim", "Smartiks", .9),
            SearchHit("skills.md", 0, "Beceriler", "Java", .8),
            SearchHit("experience.md", 3, "Deneyim", "FLO", .7),
        ]
        context = select_context("db", ChatRequest(message="Describe his work history"))
        self.assertLess(context.index("FLO"), context.index("Smartiks"))
        self.assertLess(context.index("Smartiks"), context.index("Java"))

    def test_profile_link_and_career_questions_include_their_sources(self):
        for question in ("githbu üzerinden geçebilirmiyim", "Yusuf’un GitHub profili?", "His GitHub link?"):
            select_context("db", ChatRequest(message=question))
            self.assertIn("contact.md", self.search.call_args.kwargs["include_sources"])
        select_context("db", ChatRequest(message="Yusuf’un kariyer hedefleri neler?"))
        self.assertIn("profile.md", self.search.call_args.kwargs["include_sources"])

    def test_empty_index_preserves_portfolio_answers(self):
        self.search.return_value = []
        with self.assertLogs("app.services.retrieval_service", level="WARNING"):
            context = select_context("db", ChatRequest(message="Yusuf kimdir?"))
        self.assertIn("İstanbul Aydın Üniversitesi", context)
