from flask import Flask
from flask_cors import CORS
from app import create_app

app = create_app()

# Configuración explícita de CORS para solicitudes Preflight (OPTIONS)
CORS(app, 
     resources={r"/api/*": {"origins": "*"}}, 
     supports_credentials=True,
     methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
     allow_headers=["Content-Type", "Authorization", "Access-Control-Allow-Origin"])

if __name__ == '__main__':
    print("🚀 Servidor Backend corriendo en http://localhost:5000")
    app.run(host='0.0.0.0', port=5000, debug=True, use_reloader=False)