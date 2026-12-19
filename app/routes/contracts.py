from fastapi import APIRouter, UploadFile, File, HTTPException
import os
from config import ALLOWED_EXTENSIONS, MAX_FILE_SIZE_MB, UPLOAD_DIR
import uuid
from service.document_parser import extract_text
from models import Contract
from database import contracts_collection
from bson import ObjectId
from bson.errors import InvalidId


router  = APIRouter(
    prefix="/contracts",
    tags=["contracts"]
)


@router.post("/upload")
async def upload_contract(
    file: UploadFile = File(...)
):
    """Upload a pdf or text of contracts for analysis"""
    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(status_code=400, detail="File type not allowed. Only .pdf and .txt files are allowed.")

    content = await file.read()

    size_mb = len(content)/(1024*1024)

    if size_mb > MAX_FILE_SIZE_MB:
        raise HTTPException(status_code=400, detail="File size exceeds the maximum limit. Maximum 10 MB files are allowed.")

    os.makedirs(UPLOAD_DIR, exist_ok=True)
    unipue_name = f"{uuid.uuid4().hex}{ext}"

    file_path = os.path.join(UPLOAD_DIR, unipue_name)

    with open(file_path,"wb") as f:
        f.write(content)

    parsed = extract_text(file_path)

    contract_id=str(uuid.uuid4())

    contract_data = Contract(
        contract_id=contract_id,
        file_name=unipue_name,
        original_name=file.filename,
        text_content=parsed["text"] if isinstance(parsed, dict) else parsed,
        page_count=int(parsed["page_count"]) if isinstance(parsed, dict) else 1,
        word_count=int(parsed["word_count"]) if isinstance(parsed, dict) else len(parsed.split()),
    )

    doc = contract_data.model_dump()
    result = contracts_collection.insert_one(doc)
    contract_data.id = str(result.inserted_id)

    

    return {
        "message":"File upload and processed successfully",
        "contract":contract_data.model_dump(),
        "id" : contract_data.id
    }


@router.get("/")
async def list_contracts():
    """
    List all upload contracts.
    """
    contracts = []
    for doc in contracts_collection.find({},{"text_content":0}):
        contract = Contract(**doc)
        contract.id = str(doc["_id"])
        contracts.append(contract.model_dump())
    return {"contracts":contracts}



# fetch contract by its id
@router.get("/{contract_id}")
async def get_cntract(contract_id:str):
    """retrieving a specific contract by its ID."""
    try:
        object_id = ObjectId(contract_id)
    except (InvalidId, TypeError):
        raise HTTPException(status_code=400, detail="Invalid contract id")

    doc = contracts_collection.find_one({"_id": object_id})
    if not doc:
        raise HTTPException(status_code=404, detail="Contract not found")

    contract = Contract(**doc)
    contract.id = str(doc["_id"])

    return {"contract":contract.model_dump()}
