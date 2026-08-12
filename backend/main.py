from app import create_app

app = create_app()

if __name__ == '__main__':
    print("🚀 Servidor Backend corriendo de forma estable en http://127.0.0.1:5000")
    # Desactivamos use_reloader para evitar que watchdog reinicie el servidor constantemente
    app.run(host='127.0.0.1', port=5000, debug=True, use_reloader=False)