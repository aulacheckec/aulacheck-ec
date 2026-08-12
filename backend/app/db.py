from pymongo import MongoClient
import certifi
from app.config import Config

client = None
db = None

def get_db():
    global client, db
    if db is None:
        # Nos conectamos a Atlas pasando tlsCAFile con certifi para evitar bloqueos SSL en Windows
        client = MongoClient(Config.MONGO_URI, tlsCAFile=certifi.where())
        db = client.get_database("Aulacheckec_db")
    return db