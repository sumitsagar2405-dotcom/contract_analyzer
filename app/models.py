from datetime import datetime
from enum import Enum
from typing import Optional

from pydantic import AliasChoices, BaseModel, Field


class Contract(BaseModel):
    id: str = ""
    contract_id: str = ""
    file_name: str
    original_name: str
    upload_date: str = ""
    text_content: str = ""
    page_count: int = 0
    word_count: int = 0
    status: str = "Uploaded"
    # Populated after an AI analysis is started/completed/failed.
    analysis_status: str = ""

    def model_post_init(self, __context):
        if not self.upload_date:
            self.upload_date = datetime.now().isoformat()


class ClauseAnalysis(BaseModel):
    clause_title: str
    clause_text: str = ""
    explanation: str = ""
    is_standard: bool = False


class RiskLevel(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"

    @classmethod
    def _missing_(cls, value):
        if isinstance(value, str):
            normalized = value.strip().lower()
            aliases = {
                "moderate": "medium",
                "med": "medium",
                "crit": "critical",
                "very high": "critical",
                "severe": "critical",
            }
            normalized = aliases.get(normalized, normalized)
            for member in cls:
                if member.value == normalized:
                    return member
        return None


class RiskFlag(BaseModel):
    risk_title: str
    risk_level: RiskLevel = RiskLevel.LOW
    description: str = ""
    recommendation: str = Field(
        default="",
        validation_alias=AliasChoices("recommendation", "recomendation"),
    )
    clause_reference: str = ""


class AnalysisResult(BaseModel):
    id: Optional[str] = None
    contract_id: str = ""
    analysis_date: str = ""
    summary: str = ""
    contract_type: str = ""
    key_clauses: list[ClauseAnalysis] = Field(default_factory=list)
    risk_flags: list[RiskFlag] = Field(default_factory=list)
    overall_risk_level: RiskLevel = RiskLevel.LOW
    recommendations: list[str] = Field(default_factory=list)

    def model_post_init(self, __context):
        if not self.analysis_date:
            self.analysis_date = datetime.now().isoformat()
