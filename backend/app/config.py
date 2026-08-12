import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    SECRET_KEY = os.getenv('SECRET_KEY', 'aulacheck_secret_key_2026')
    # Forzamos la URI de tu clúster real en MongoDB Atlas
    MONGO_URI = "mongodb+srv://aulacheckec_db_user:vNyLLAeELCrijReA@aulacheckec.g0h5bg5.mongodb.net/Aulacheckec_db?retryWrites=true&w=majority"
    JWT_EXPIRATION_HOURS = 24

    # Parámetros del Servidor SMTP para recuperación de clave
    MAIL_SERVER = os.getenv('MAIL_SERVER', 'smtp.gmail.com')
    MAIL_PORT = int(os.getenv('MAIL_PORT', 587))
    MAIL_USERNAME = os.getenv('MAIL_USERNAME', 'aulacheckec@gmail.com')
    MAIL_PASSWORD = os.getenv('MAIL_PASSWORD', '')  # Contraseña de aplicación
    MAIL_DEFAULT_SENDER = os.getenv('MAIL_DEFAULT_SENDER', 'AulaCheck EC <aulacheckec@gmail.com>')