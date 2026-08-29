from flask import Blueprint, request, jsonify
from app.db import get_db
import bcrypt
import jwt
import datetime
import traceback
import smtplib
import pytz  # Asegúrate de tener pytz instalado (pip install pytz)
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from bson.objectid import ObjectId
from app.config import Config

auth_bp = Blueprint('auth', __name__)

# Definimos la zona horaria oficial de Ecuador (Guayaquil/Quito)
TZ_ECUADOR = pytz.timezone('America/Guayaquil')

def obtener_tiempo_ecuador():
    """Retorna la fecha/hora actual formateada en hora local de Ecuador."""
    ahora_ec = datetime.datetime.now(TZ_ECUADOR)
    return {
        "fecha": ahora_ec.strftime("%d/%m/%Y"),
        "hora": ahora_ec.strftime("%H:%M"),
        "datetime_obj": ahora_ec
    }

# Helper para envío de correo vía SMTP
def enviar_correo_smtp(destinatario, token_reset):
    enlace_reset = f"http://localhost:5173/reset-password?token={token_reset}"
    
    mensaje = MIMEMultipart("alternative")
    mensaje["Subject"] = "Restablecer Contraseña - AulaCheck EC"
    mensaje["From"] = getattr(Config, 'MAIL_DEFAULT_SENDER', 'AulaCheck EC <aulacheckec@gmail.com>')
    mensaje["To"] = destinatario

    html_content = f"""
    <html>
      <body style="font-family: Arial, sans-serif; background-color: #0f172a; padding: 20px;">
        <div style="max-width: 500px; margin: 0 auto; background-color: #ffffff; padding: 30px; border-radius: 20px;">
          <h2 style="color: #059669; text-align: center;">AulaCheck EC</h2>
          <h3 style="text-align: center; color: #0f172a;">Restablecimiento de Contraseña</h3>
          <p style="color: #334155; font-size: 14px;">Hola,</p>
          <p style="color: #334155; font-size: 14px;">Hemos recibido una solicitud para cambiar la contraseña de su cuenta (<strong>{destinatario}</strong>).</p>
          <p style="color: #334155; font-size: 14px;">Haga clic en el siguiente botón para ingresar su nueva clave (este enlace expira en 15 minutos):</p>
          <div style="text-align: center; margin: 25px 0;">
            <a href="{enlace_reset}" style="background-color: #059669; color: #ffffff; padding: 12px 25px; border-radius: 10px; text-decoration: none; font-weight: bold; font-size: 14px; display: inline-block;">Restablecer mi contraseña</a>
          </div>
          <p style="font-size: 12px; color: #64748b; text-align: center;">Si no solicitó este cambio, puede ignorar este mensaje.</p>
        </div>
      </body>
    </html>
    """
    
    mensaje.attach(MIMEText(html_content, "html"))

    try:
        mail_server = getattr(Config, 'MAIL_SERVER', 'smtp.gmail.com')
        mail_port = getattr(Config, 'MAIL_PORT', 587)
        mail_user = getattr(Config, 'MAIL_USERNAME', '')
        mail_pass = getattr(Config, 'MAIL_PASSWORD', '')

        if not mail_user or not mail_pass:
            return False

        server = smtplib.SMTP(mail_server, mail_port)
        server.starttls()
        server.login(mail_user, mail_pass)
        server.sendmail(mail_user, destinatario, mensaje.as_string())
        server.quit()
        return True
    except Exception as e:
        print(f"\n❌ ERROR ENVIANDO CORREO SMTP: {str(e)}")
        return False


@auth_bp.route('/register', methods=['POST'])
def register():
    try:
        db = get_db()
        data = request.get_json()

        if not data or not data.get('correo') or not data.get('password'):
            return jsonify({"error": "Faltan datos obligatorios (correo y contraseña)"}), 400

        correo_clean = data['correo'].strip().lower()

        if db.Usuarios.find_one({"correo": correo_clean}):
            return jsonify({"error": "El correo electrónico ya se encuentra registrado"}), 400

        password_bytes = data['password'].encode('utf-8')
        salt = bcrypt.gensalt()
        password_hash = bcrypt.hashpw(password_bytes, salt).decode('utf-8')

        rol_input = data.get('rol', 'Estudiante')
        rol_usuario = 'Administrador' if rol_input.lower() == 'administrador' else rol_input

        # Obtener tiempo real de Ecuador
        tiempo_ec = obtener_tiempo_ecuador()

        nuevo_usuario = {
            "nombres": data.get('nombres', '').strip(),
            "apellidos": data.get('apellidos', '').strip(),
            "correo": correo_clean,
            "passwordHash": password_hash,
            "password_hash": password_hash,
            "rol": rol_usuario,
            "estadoCuenta": "Activo",
            "fechaRegistro": tiempo_ec["fecha"],
            "horaRegistro": tiempo_ec["hora"],
            "ultimoAccesoFecha": tiempo_ec["fecha"],
            "ultimoAccesoHora": tiempo_ec["hora"],
            "permisos": {
                "gestion_usuarios": {"lectura": rol_usuario == "Administrador", "escritura": rol_usuario == "Administrador"},
                "verificaciones": {"lectura": True, "escritura": True},
                "repositorio_evidencias": {"lectura": True, "escritura": rol_usuario in ["Docente", "Administrador"]}
            },
            "resumen_actividad": {
                "total_verificaciones": 0,
                "en_proceso": 0,
                "completadas": 0,
                "evidencias_registradas": 0
            }
        }

        resultado = db.Usuarios.insert_one(nuevo_usuario)

        return jsonify({
            "message": "Usuario registrado exitosamente en MongoDB Atlas",
            "user_id": str(resultado.inserted_id)
        }), 201

    except Exception as e:
        print("\n❌ ERROR DETECTADO AL REGISTRAR USUARIO:")
        traceback.print_exc()
        return jsonify({"error": f"Error interno en el servidor: {str(e)}"}), 500


@auth_bp.route('/login', methods=['POST'])
def login():
    try:
        db = get_db()
        data = request.get_json()

        if not data or not data.get('correo') or not data.get('password'):
            return jsonify({"error": "Debe ingresar correo y contraseña"}), 400

        correo_clean = data['correo'].strip().lower()
        user = db.Usuarios.find_one({"correo": correo_clean})

        if not user:
            return jsonify({"error": "Credenciales inválidas"}), 401

        if user.get('estadoCuenta') != 'Activo':
            return jsonify({"error": "Su cuenta se encuentra inactiva. Contacte al administrador."}), 403

        stored_hash = user.get('passwordHash') or user.get('password_hash') or user.get('password')
        
        if not stored_hash or not bcrypt.checkpw(data['password'].encode('utf-8'), stored_hash.encode('utf-8')):
            return jsonify({"error": "Credenciales inválidas"}), 401

        tiempo_ec = obtener_tiempo_ecuador()

        db.Usuarios.update_one(
            {"_id": user["_id"]},
            {"$set": {
                "ultimoAccesoFecha": tiempo_ec["fecha"],
                "ultimoAccesoHora": tiempo_ec["hora"]
            }}
        )

        rol_real = user.get("rol", "Estudiante")

        payload = {
            "user_id": str(user["_id"]),
            "correo": user["correo"],
            "rol": rol_real,
            "exp": datetime.datetime.utcnow() + datetime.timedelta(hours=Config.JWT_EXPIRATION_HOURS)
        }

        token = jwt.encode(payload, Config.SECRET_KEY, algorithm="HS256")

        return jsonify({
            "message": "Inicio de sesión exitoso",
            "token": token,
            "user": {
                "id": str(user["_id"]),
                "nombres": user.get("nombres", ""),
                "apellidos": user.get("apellidos", ""),
                "correo": user["correo"],
                "rol": rol_real,
                "fechaRegistro": user.get("fechaRegistro", tiempo_ec["fecha"]),
                "horaRegistro": user.get("horaRegistro", tiempo_ec["hora"]),
                "ultimoAccesoFecha": tiempo_ec["fecha"],
                "ultimoAccesoHora": tiempo_ec["hora"]
            }
        }), 200

    except Exception as e:
        print("\n❌ ERROR DETECTADO EN LOGIN:")
        traceback.print_exc()
        return jsonify({"error": f"Error interno en el servidor: {str(e)}"}), 500


@auth_bp.route('/change-password', methods=['POST', 'OPTIONS'])
def change_password():
    # Respuesta inmediata a la petición Preflight del navegador
    if request.method == 'OPTIONS':
        return jsonify({"status": "ok"}), 200

    try:
        db = get_db()
        auth_header = request.headers.get('Authorization')
        if not auth_header or not auth_header.startswith('Bearer '):
            return jsonify({"error": "Token no provisto o no válido."}), 401

        token = auth_header.split(' ')[1]
        payload = jwt.decode(token, Config.SECRET_KEY, algorithms=['HS256'])
        user_id = payload.get('user_id')

        data = request.get_json() or {}
        current_password = data.get('currentPassword')
        new_password = data.get('newPassword')

        if not current_password or not new_password:
            return jsonify({"error": "Debe ingresar la contraseña actual y la nueva contraseña."}), 400

        user = db.Usuarios.find_one({"_id": ObjectId(user_id)})
        if not user:
            return jsonify({"error": "Usuario no encontrado en el sistema."}), 404

        # Recuperar el hash de contraseña sin importar la clave en MongoDB
        stored_hash = user.get('passwordHash') or user.get('password_hash') or user.get('password')

        if not stored_hash:
            return jsonify({"error": "No se encontró una contraseña registrada."}), 400

        # Validar contraseña actual con bcrypt
        if not bcrypt.checkpw(current_password.encode('utf-8'), stored_hash.encode('utf-8')):
            return jsonify({"error": "La contraseña actual es incorrecta."}), 400

        # Hashear la nueva clave
        new_salt = bcrypt.gensalt()
        new_password_hash = bcrypt.hashpw(new_password.encode('utf-8'), new_salt).decode('utf-8')

        # Actualizar en MongoDB Atlas
        db.Usuarios.update_one(
            {"_id": ObjectId(user_id)},
            {"$set": {
                "passwordHash": new_password_hash,
                "password_hash": new_password_hash,
                "password": new_password_hash
            }}
        )

        return jsonify({"message": "Contraseña actualizada exitosamente."}), 200

    except jwt.ExpiredSignatureError:
        return jsonify({"error": "Su sesión ha expirado. Inicie sesión nuevamente."}), 401
    except Exception as e:
        print("\n❌ ERROR EN CHANGE PASSWORD:")
        traceback.print_exc()
        return jsonify({"error": f"Error interno al cambiar contraseña: {str(e)}"}), 500


@auth_bp.route('/forgot-password', methods=['POST'])
def forgot_password():
    try:
        db = get_db()
        data = request.get_json() or {}
        correo_clean = str(data.get('correo', '')).strip().lower()

        if not correo_clean:
            return jsonify({"error": "Debe ingresar su correo institucional"}), 400

        user = db.Usuarios.find_one({"correo": correo_clean})
        if not user:
            return jsonify({"error": "El correo no se encuentra registrado en el sistema"}), 404

        ahora = datetime.datetime.utcnow()
        payload = {
            "user_id": str(user["_id"]),
            "correo": user["correo"],
            "type": "reset_password",
            "exp": ahora + datetime.timedelta(minutes=15)
        }
        token_reset = jwt.encode(payload, Config.SECRET_KEY, algorithm="HS256")

        enviado = enviar_correo_smtp(correo_clean, token_reset)

        enlace_dev = f"http://localhost:5173/reset-password?token={token_reset}"

        if enviado:
            return jsonify({"message": f"Instrucciones enviadas exitosamente a {correo_clean}"}), 200
        else:
            return jsonify({
                "message": "Enlace de restablecimiento generado correctamente",
                "reset_link_dev": enlace_dev
            }), 200

    except Exception as e:
        print("\n❌ ERROR EN FORGOT PASSWORD:")
        traceback.print_exc()
        return jsonify({"error": f"Error interno: {str(e)}"}), 500


@auth_bp.route('/reset-password', methods=['POST'])
def reset_password():
    try:
        db = get_db()
        data = request.get_json() or {}
        token = data.get('token')
        nueva_password = data.get('password')

        if not token or not nueva_password:
            return jsonify({"error": "Token y nueva contraseña obligatorios"}), 400

        try:
            payload = jwt.decode(token, Config.SECRET_KEY, algorithms=['HS256'])
            if payload.get('type') != 'reset_password':
                return jsonify({"error": "Token no válido"}), 400
            user_id = payload.get('user_id')
        except jwt.ExpiredSignatureError:
            return jsonify({"error": "El enlace ha expirado. Solicite uno nuevo."}), 400
        except Exception:
            return jsonify({"error": "Enlace de recuperación no válido"}), 400

        password_bytes = nueva_password.encode('utf-8')
        salt = bcrypt.gensalt()
        password_hash = bcrypt.hashpw(password_bytes, salt).decode('utf-8')

        db.Usuarios.update_one(
            {"_id": ObjectId(user_id)},
            {"$set": {
                "passwordHash": password_hash,
                "password_hash": password_hash,
                "password": password_hash
            }}
        )

        return jsonify({"message": "Contraseña actualizada exitosamente en MongoDB Atlas"}), 200

    except Exception as e:
        print("\n❌ ERROR EN RESET PASSWORD:")
        traceback.print_exc()
        return jsonify({"error": f"Error al actualizar la contraseña: {str(e)}"}), 500