"""Gemini-powered contract analysis.
"""

import asyncio
import json
import logging
import re

import httpx
from google import genai

try:  # Interactions API errors live in their own module in google-genai 3.x.
    from google.genai import _interactions_errors as interaction_errors
except Exception:  # pragma: no cover - older SDKs may not have it
    interaction_errors = None

from config import (
    GEMINI_API_KEY,
    GEMINI_MODELS,
    GEMINI_REQUEST_TIMEOUT_SECONDS,
)
from models import AnalysisResult, ClauseAnalysis, RiskFlag, RiskLevel
from service.prompt import CONTRACT_ANALYSIS_PROMPT


logger = logging.getLogger(__name__)

MAX_CONTRACT_CHARS = 15000
TRANSIENT_STATUS_CODES = {408, 409, 425, 429, 500, 502, 503, 504}


class AnalysisServiceError(Exception):
    """An error that can safely be shown to the API caller."""

    def __init__(self, detail: str, status_code: int = 503):
        super().__init__(detail)
        self.detail = detail
        self.status_code = status_code


class AnalysisOutputError(ValueError):
    """The model replied, but its reply could not be used as an analysis."""


# JSON schema used for Gemini's structured output mode. It mirrors the
# AnalysisResult model so the reply is valid JSON with the expected keys.
ANALYSIS_JSON_SCHEMA = {
    "type": "object",
    "properties": {
        "summary": {"type": "string"},
        "contract_type": {"type": "string"},
        "key_clauses": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "clause_title": {"type": "string"},
                    "clause_text": {"type": "string"},
                    "explanation": {"type": "string"},
                    "is_standard": {"type": "boolean"},
                },
                "required": [
                    "clause_title",
                    "clause_text",
                    "explanation",
                    "is_standard",
                ],
            },
        },
        "risk_flags": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "risk_title": {"type": "string"},
                    "description": {"type": "string"},
                    "risk_level": {
                        "type": "string",
                        "enum": ["low", "medium", "high", "critical"],
                    },
                    "recommendation": {"type": "string"},
                    "clause_reference": {"type": "string"},
                },
                "required": [
                    "risk_title",
                    "description",
                    "risk_level",
                    "recommendation",
                    "clause_reference",
                ],
            },
        },
        "overall_risk_level": {
            "type": "string",
            "enum": ["low", "medium", "high", "critical"],
        },
        "recommendations": {"type": "array", "items": {"type": "string"}},
    },
    "required": [
        "summary",
        "contract_type",
        "key_clauses",
        "risk_flags",
        "overall_risk_level",
        "recommendations",
    ],
}


_client = None


def _get_client():
    global _client
    if not GEMINI_API_KEY:
        raise AnalysisServiceError(
            "Gemini API key is not configured. Add GEMINI_API_KEY to app/.env.",
            status_code=503,
        )
    if _client is None:
        _client = genai.Client(api_key=GEMINI_API_KEY)
    return _client


def _status_code(exc: Exception):
    for attr in ("status_code", "code"):
        value = getattr(exc, attr, None)
        if isinstance(value, int) and not isinstance(value, bool):
            return value
    response = getattr(exc, "response", None)
    return getattr(response, "status_code", None)


def _normalise_key(key) -> str:
    return re.sub(r"[^a-z0-9]", "", str(key).lower())


def _lookup(data: dict, *names, default=None):
    """Fetch the first present key, tolerating case / spelling variations."""
    for name in names:
        if name in data and data[name] is not None:
            return data[name]
    lowered = {_normalise_key(k): v for k, v in data.items() if v is not None}
    for name in names:
        value = lowered.get(_normalise_key(name))
        if value is not None:
            return value
    return default


def _to_text(value, default: str = "") -> str:
    if value is None:
        return default
    if isinstance(value, str):
        value = value.strip()
        return value if value else default
    if isinstance(value, (dict, list)):
        return json.dumps(value, ensure_ascii=False)
    return str(value)


def _to_bool(value, default: bool = False) -> bool:
    if isinstance(value, bool):
        return value
    if value is None:
        return default
    if isinstance(value, (int, float)):
        return bool(value)
    text = re.sub(r"[\s_-]+", " ", str(value).strip().lower())
    if text in {"true", "yes", "y", "1", "standard", "market standard", "customary"}:
        return True
    if text in {
        "false",
        "no",
        "n",
        "0",
        "non standard",
        "nonstandard",
        "not standard",
        "unusual",
        "uncommon",
    }:
        return False
    return default


def _normalise_risk_level(value, default: str = "low") -> str:
    text = re.sub(r"[\s_-]+", " ", str(value or "").strip().lower())
    aliases = {
        "low": "low",
        "minimal": "low",
        "very low": "low",
        "medium": "medium",
        "moderate": "medium",
        "med": "medium",
        "high": "high",
        "critical": "critical",
        "crit": "critical",
        "very high": "critical",
        "severe": "critical",
    }
    return aliases.get(text, default)


def _as_list(value) -> list:
    if value is None:
        return []
    if isinstance(value, list):
        return value
    if isinstance(value, tuple):
        return list(value)
    if isinstance(value, str):
        stripped = value.strip()
        if not stripped:
            return []
        if stripped[0] in "[{":
            try:
                parsed = json.loads(stripped, strict=False)
            except json.JSONDecodeError:
                parsed = None
            if isinstance(parsed, list):
                return parsed
            if isinstance(parsed, dict):
                return [parsed]
        return [stripped]
    return [value]


def _as_object_items(value) -> list[dict]:
    """Return only dict entries from a list (or a single dict wrapped in one)."""
    if isinstance(value, dict):
        return [value]
    return [item for item in _as_list(value) if isinstance(item, dict)]


def _strip_code_fences(text: str) -> str:
    text = text.strip().lstrip("\ufeff").strip()
    if text.startswith("```"):
        text = re.sub(r"^```[a-zA-Z0-9_-]*\s*", "", text, count=1)
        if text.rstrip().endswith("```"):
            text = text.rstrip()[:-3]
        text = text.strip()
    return text


def _parse_json_object(raw) -> dict:
    """Parse model text into a dict, tolerating code fences / extra prose."""
    if isinstance(raw, dict):
        return raw
    if raw is None:
        raise AnalysisOutputError("The model returned an empty response")
    if not isinstance(raw, str):
        raw = str(raw)

    text = _strip_code_fences(raw)
    if not text:
        raise AnalysisOutputError("The model returned an empty response")

    decoder = json.JSONDecoder(strict=False)
    data = None
    try:
        data = json.loads(text, strict=False)
    except json.JSONDecodeError:
        # The model may have wrapped the JSON in a sentence or code block.
        for index, char in enumerate(text):
            if char != "{":
                continue
            try:
                candidate, _ = decoder.raw_decode(text, index)
            except json.JSONDecodeError:
                continue
            if isinstance(candidate, dict):
                data = candidate
                break

    if not isinstance(data, dict):
        raise AnalysisOutputError("The model response did not contain a JSON object")

    # Tolerate a single-key wrapper such as {"analysis": {...}}.
    if len(data) == 1:
        only_value = next(iter(data.values()))
        if isinstance(only_value, dict):
            nested_keys = {_normalise_key(k) for k in only_value}
            if nested_keys & {"summary", "keyclauses", "riskflags", "overallrisklevel"}:
                data = only_value
    return data


def _normalise_clauses(value) -> list[ClauseAnalysis]:
    clauses = []
    for raw in _as_object_items(value):
        clauses.append(
            ClauseAnalysis(
                clause_title=_to_text(
                    _lookup(raw, "clause_title", "title", "name", "clause"),
                    default="Untitled Clause",
                ),
                clause_text=_to_text(
                    _lookup(raw, "clause_text", "text", "content", "clause_content"),
                    default="",
                ),
                explanation=_to_text(
                    _lookup(
                        raw,
                        "explanation",
                        "meaning",
                        "simple_explanation",
                        "description",
                    ),
                    default="",
                ),
                is_standard=_to_bool(
                    _lookup(raw, "is_standard", "standard", "market_standard"),
                    default=False,
                ),
            )
        )
    return clauses


def _normalise_risks(value) -> list[RiskFlag]:
    risks = []
    for raw in _as_object_items(value):
        level = _normalise_risk_level(
            _lookup(raw, "risk_level", "level", "severity", "risk"),
            default="medium",
        )
        risks.append(
            RiskFlag(
                risk_title=_to_text(
                    _lookup(raw, "risk_title", "title", "name", "risk"),
                    default="Identified Risk",
                ),
                description=_to_text(
                    _lookup(raw, "description", "details", "explanation", "what_is_the_risk"),
                    default="",
                ),
                risk_level=RiskLevel(level),
                recommendation=_to_text(
                    _lookup(
                        raw,
                        "recommendation",
                        "recomendation",
                        "recommended_action",
                        "remediation",
                        "mitigation",
                        "advice",
                    ),
                    default="",
                ),
                clause_reference=_to_text(
                    _lookup(
                        raw,
                        "clause_reference",
                        "clause_ref",
                        "clause",
                        "reference",
                        "clause_title",
                    ),
                    default="",
                ),
            )
        )
    return risks


def _normalise_recommendations(value) -> list[str]:
    recommendations = []
    for item in _as_list(value):
        if isinstance(item, dict):
            text = _to_text(
                _lookup(
                    item,
                    "recommendation",
                    "text",
                    "action",
                    "title",
                    "description",
                ),
                default="",
            )
        else:
            text = _to_text(item)
        if text:
            recommendations.append(text)
    return recommendations


def build_analysis_result(contract_id: str, data: dict) -> AnalysisResult:
    """Validate and normalise the model's JSON into an AnalysisResult."""
    if not isinstance(data, dict):
        raise AnalysisOutputError("The model response was not a JSON object")

    expected_keys = {
        "summary",
        "contracttype",
        "keyclauses",
        "keycluses",
        "clauses",
        "riskflags",
        "riskflag",
        "risks",
        "overallrisklevel",
        "overallrisk",
        "recommendations",
        "recomendations",
    }
    actual_keys = {_normalise_key(key) for key in data}
    if not actual_keys & expected_keys:
        raise AnalysisOutputError("The model response did not contain analysis fields")

    summary = _to_text(
        _lookup(data, "summary", "contract_summary", "overview"), default=""
    )
    contract_type = _to_text(
        _lookup(data, "contract_type", "agreement_type", "type"),
        default="Unknown",
    )
    key_clauses = _normalise_clauses(
        _lookup(data, "key_clauses", "key_cluses", "clauses", "clause_analysis")
    )
    risk_flags = _normalise_risks(
        _lookup(data, "risk_flags", "risk_flag", "risks", "risk_assessment")
    )
    overall_level = _normalise_risk_level(
        _lookup(
            data,
            "overall_risk_level",
            "overall_risk",
            "overall_risk_rating",
            "risk_level",
        ),
        default="low",
    )
    recommendations = _normalise_recommendations(
        _lookup(
            data,
            "recommendations",
            "recomendations",
            "recomendation",
            "recommended_actions",
            "actions",
        )
    )

    return AnalysisResult(
        contract_id=contract_id,
        summary=summary,
        contract_type=contract_type,
        key_clauses=key_clauses,
        risk_flags=risk_flags,
        overall_risk_level=RiskLevel(overall_level),
        recommendations=recommendations,
    )


def _collect_text_from_steps(interaction) -> str:
    """Fallback for SDK versions that do not populate ``output_text``."""
    chunks = []
    for step in getattr(interaction, "steps", None) or []:
        if getattr(step, "type", None) != "model_output":
            continue
        for content in getattr(step, "content", None) or []:
            text = getattr(content, "text", None)
            if isinstance(text, str):
                chunks.append(text)
    return "".join(chunks)


def _extract_analysis_data(interaction) -> dict:
    status = getattr(interaction, "status", None)
    if status is not None and str(status).lower() != "completed":
        raise AnalysisOutputError(f"The model interaction ended with status '{status}'")

    raw_text = getattr(interaction, "output_text", None)
    if not raw_text or not str(raw_text).strip():
        raw_text = _collect_text_from_steps(interaction)
    if not raw_text or not str(raw_text).strip():
        raise AnalysisOutputError("The model returned an empty response")

    return _parse_json_object(raw_text)


async def _create_interaction(client, model: str, prompt: str, structured: bool):
    kwargs = {"model": model, "input": prompt}
    if structured:
        kwargs["response_format"] = {
            "type": "text",
            "mime_type": "application/json",
            "schema": ANALYSIS_JSON_SCHEMA,
        }
    return await asyncio.wait_for(
        client.aio.interactions.create(**kwargs),
        timeout=GEMINI_REQUEST_TIMEOUT_SECONDS,
    )


async def analyze_contract(contract_id: str, text_content: str) -> AnalysisResult:
    """Analyse contract text with Gemini, falling back across models on failure."""
    client = _get_client()
    prompt = CONTRACT_ANALYSIS_PROMPT.format(
        contract_text=(text_content or "")[:MAX_CONTRACT_CHARS]
    )

    failures = []
    last_kind = "unavailable"

    for model in GEMINI_MODELS:
        try:
            try:
                interaction = await _create_interaction(client, model, prompt, structured=True)
            except AnalysisServiceError:
                raise
            except Exception as exc:
                # Some models may reject the response_format/schema option;
                # retry the same model with prompt-only JSON instructions.
                if _status_code(exc) == 400:
                    logger.warning(
                        "Model %s rejected structured output (%s); retrying with prompt-only JSON.",
                        model,
                        exc,
                    )
                    interaction = await _create_interaction(
                        client, model, prompt, structured=False
                    )
                else:
                    raise

            data = _extract_analysis_data(interaction)
            return build_analysis_result(contract_id, data)
        except AnalysisOutputError as exc:
            last_kind = "output"
            failures.append(f"{model}: bad output ({exc})")
            logger.warning("Gemini model %s returned unusable output: %s", model, exc)
            continue
        except (TimeoutError, asyncio.TimeoutError):
            last_kind = "unavailable"
            failures.append(f"{model}: timed out")
            logger.warning(
                "Gemini model %s timed out after %ss.",
                model,
                GEMINI_REQUEST_TIMEOUT_SECONDS,
            )
            continue
        except Exception as exc:
            status_code = _status_code(exc)
            if status_code in (401, 403):
                logger.error("Gemini authentication failed: %s", exc)
                raise AnalysisServiceError(
                    "Gemini rejected the configured API key. Please check GEMINI_API_KEY in app/.env.",
                    status_code=503,
                ) from exc

            is_transient = (
                status_code in TRANSIENT_STATUS_CODES
                or isinstance(exc, (TimeoutError, ConnectionError, httpx.HTTPError))
                or (
                    interaction_errors is not None
                    and isinstance(exc, interaction_errors.APIConnectionError)
                )
            )
            is_model_unavailable = status_code == 404

            if is_transient or is_model_unavailable:
                last_kind = "quota" if status_code == 429 else "unavailable"
                failures.append(f"{model}: HTTP {status_code or 'connection error'}")
                logger.warning("Gemini model %s failed (%s): %s", model, status_code, exc)
                continue

            # Unexpected error for this model - remember it and try the next.
            last_kind = "unavailable"
            failures.append(f"{model}: {type(exc).__name__}")
            logger.warning("Gemini model %s failed unexpectedly: %s", model, exc)
            continue

    logger.error("All Gemini model attempts failed: %s", "; ".join(failures))

    if last_kind == "output":
        raise AnalysisServiceError(
            "The AI model returned a response that could not be parsed. Please try again.",
            status_code=502,
        )
    if last_kind == "quota":
        raise AnalysisServiceError(
            "Gemini API rate limit or quota was reached. Please wait a moment and try again.",
            status_code=429,
        )
    raise AnalysisServiceError(
        "The AI model is temporarily unavailable or overloaded. Please try again in a moment.",
        status_code=503,
    )
