from fastapi import FastAPI
from database import init_db
from routes.contracts import router as contracts_router
from routes.analysis import router as analysis_router


app = FastAPI(
    title="AI vakeel vision",
    description="upload a contract pdf or txt file with help of google gemini api we analyze the pdf and return structured analysis",
    version="1.0.0"
)

app.include_router(contracts_router)
app.include_router(analysis_router)

@app.on_event("startup")
async def startup_event():
    init_db()


@app.get("/")
def root():
    return {
        "app":"vakeel app api",
        "version":"1.0.0",
        "message":{
            "POST contract/upload":"Upload a pdf or txt file and to analyz",
                "GET /contract":"get a list of all uploaded contract",
                "GET /contract/{id}":"Get detail of all contract by id ",
                "POST analysis/analyse/{contract_id}":"Analyse with help of ai and return all the details",
                "GET analysis/{analysis_id}":"Get analysis of a specific contract by ID",
                "GET analysis/contract/{contract_id}":"get a list of all analysis for a specific "
        }
    }






# next video onward we start a to analyze the content with help of AI 
# we integrate ai in this