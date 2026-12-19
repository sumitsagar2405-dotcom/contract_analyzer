# Router for contract analysis.
import logging

from bson import ObjectId
from bson.errors import InvalidId
from fastapi import APIRouter, HTTPException

from config import GEMINI_API_KEY
from database import analysis_collection, contracts_collection
from service.gemini_analyze import AnalysisServiceError, analyze_contract


logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/analysis",
    tags=["analysis"],
)


def _object_id(value: str, resource: str) -> ObjectId:
    try:
        return ObjectId(value)
    except (InvalidId, TypeError):
        raise HTTPException(status_code=400, detail=f"Invalid {resource}")


def _serialise_analysis(doc: dict) -> dict:
    doc = dict(doc)
    doc["id"] = str(doc.pop("_id"))
    return doc


@router.post("/analysis/{contract_id}")
async def analyse_contract(contract_id: str):
    """Analyze a contract using AI, store the report and return it."""
    object_id = _object_id(contract_id, "contract id")
    contract = contracts_collection.find_one({"_id": object_id})

    if not contract:
        raise HTTPException(status_code=404, detail="Contract not found")

    text_content = (contract.get("text_content") or "").strip()
    if not text_content:
        raise HTTPException(
            status_code=400,
            detail="This contract has no extracted text to analyze.",
        )

    if not GEMINI_API_KEY:
        raise HTTPException(
            status_code=503,
            detail="Gemini API key is not configured. Add GEMINI_API_KEY to app/.env.",
        )

    contracts_collection.update_one(
        {"_id": object_id}, {"$set": {"analysis_status": "in_progress"}}
    )

    try:
        result = await analyze_contract(str(object_id), text_content)

        analysis_object_id = ObjectId()
        result.id = str(analysis_object_id)
        doc = result.model_dump(mode="json")
        doc["_id"] = analysis_object_id
        analysis_collection.insert_one(doc)

        contracts_collection.update_one(
            {"_id": object_id}, {"$set": {"analysis_status": "completed"}}
        )
    except AnalysisServiceError as exc:
        logger.warning("Analysis failed for contract %s: %s", contract_id, exc)
        contracts_collection.update_one(
            {"_id": object_id}, {"$set": {"analysis_status": "failed"}}
        )
        raise HTTPException(status_code=exc.status_code, detail=exc.detail) from exc
    except Exception as exc:
        logger.exception("Unexpected error while analysing contract %s", contract_id)
        contracts_collection.update_one(
            {"_id": object_id}, {"$set": {"analysis_status": "failed"}}
        )
        raise HTTPException(
            status_code=503,
            detail="Unable to complete the analysis right now. Please try again.",
        ) from exc

    return {
        "message": "Contract analyzed successfully",
        "analysis": result.model_dump(mode="json"),
        "id": result.id,
    }


@router.get("/")
def list_analyses():
    """List all analyses performed."""
    analyses = [
        _serialise_analysis(doc)
        for doc in analysis_collection.find({}).sort("analysis_date", -1)
    ]
    return {"analyses": analyses, "total": len(analyses)}


@router.get("/contract/{contract_id}")
def get_analyses_for_contract(contract_id: str):
    """Get all analyses for a specific contract."""
    analyses = [
        _serialise_analysis(doc)
        for doc in analysis_collection.find({"contract_id": contract_id}).sort(
            "analysis_date", -1
        )
    ]
    return {"analyses": analyses, "total": len(analyses)}


@router.get("/{analysis_id}")
def get_analysis(analysis_id: str):
    """Retrieve the result of an analysis by its ID."""
    object_id = _object_id(analysis_id, "analysis id")
    analysis = analysis_collection.find_one({"_id": object_id})

    if not analysis:
        raise HTTPException(status_code=404, detail="Analysis not found")

    return {"analysis": _serialise_analysis(analysis)}
