from pymongo import MongoClient
from config import MONGODB_URI


client = MongoClient(MONGODB_URI)
db = client["mydb"]    # get defualt database from URI


# Collections

contracts_collection = db["contracts"]
analysis_collection = db["analysis"]


def init_db():
    """ Create indexes for the collection if they don't exist"""
    contracts_collection.create_index("contract_id", unique= True)

    # Older versions created a unique index on "analysis_id", a field that is
    # never written. MongoDB indexes missing fields as null, so the second
    # analysis insert always failed with a duplicate key error.
    existing_indexes = analysis_collection.index_information()
    if "analysis_id_1" in existing_indexes:
        analysis_collection.drop_index("analysis_id_1")

    analysis_collection.create_index("contract_id")
    analysis_collection.create_index("id", unique= True)

def insert_contracts(contracts_data):
    """This inserts a new contracts into the contracts collection."""
    result = contracts_collection.insert_one(contracts_data)
    return str(result.inserted_id)
