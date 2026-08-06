class PromptBuilder:
    """Prompt engineering templates for AI provider operations"""

    @staticmethod
    def build_translation_prompt(text: str, target_language: str, source_language: str = "English") -> str:
        return (
            f"You are an expert multilingual translator for official government public surveys.\n"
            f"Translate the following text from {source_language} to {target_language}.\n"
            f"Maintain clear, respectful, and accessible wording suitable for citizens.\n"
            f"Source Text: \"{text}\"\n"
            f"Return ONLY the direct translation."
        )

    @staticmethod
    def build_sentiment_prompt(text: str) -> str:
        return (
            f"Analyze the sentiment of this public survey citizen feedback:\n"
            f"\"{text}\"\n"
            f"Classify sentiment as one of: positive, neutral, negative.\n"
            f"Provide confidence score between 0.0 and 1.0 and extract top 3 keywords."
        )

    @staticmethod
    def build_narrative_prompt(survey_title: str, department: str, response_count: int, feedback_samples: list) -> str:
        samples_str = "\n".join([f"- {s}" for s in feedback_samples[:10]])
        return (
            f"Generate an executive governance summary narrative report for public survey:\n"
            f"Survey: {survey_title}\n"
            f"Department: {department}\n"
            f"Total Responses: {response_count}\n"
            f"Feedback Samples:\n{samples_str}\n"
            f"Provide: Department Summary, Key Findings, and Actionable Recommendations."
        )
