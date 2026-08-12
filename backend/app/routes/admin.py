from flask import Blueprint, request, jsonify
from app.db import get_db
from bson.objectid import ObjectId
import bcrypt
import datetime
import traceback

admin_bp = Blueprint('admin', __name__)

@admin_bp.route('/users', methods=['GET'])
def get_all_users():
    try:
        db = get_db()
        # Buscamos directamente en la colección 'Usuarios'
        cursor = list(db.Usuarios.find().sort("fechaRegistro", -1))
        
        print(f"\n🔍 [DEBUG ADMIN] Usuarios encontrados en MongoDB Atlas: {len(cursor)}")

        usuarios = []
        for u in cursor:
            fecha_reg = u.get("fechaRegistro")
            if isinstance(fecha_reg, datetime.datetime):
                fmt_reg = fecha_reg.strftime("%d/%m/%Y")
            elif fecha_reg:
                fmt_reg = str(fecha_reg)
            else:
                fmt_reg = "—"

            usuarios.append({
                "id": str(u["_id"]),
                "nombres": u.get("nombres", ""),
                "apellidos": u.get("apellidos", ""),
                "correo": u.get("correo", ""),
                "rol": u.get("rol", "Estudiante"),
                "estadoCuenta": u.get("estadoCuenta", "Activo"),
                "fechaRegistro": fmt_reg
            })

        return jsonify({"usuarios": usuarios}), 200

    except Exception as e:
        print("\n❌ ERROR AL OBTENER LISTA DE USUARIOS:")
        traceback.print_exc()
        return jsonify({"error": f"Error al consultar la base de datos: {str(e)}"}), 500


@admin_bp.route('/users', methods=['POST'])
def create_user_by_admin():
    try:
        db = get_db()
        data = request.get_json()

        if not data or not data.get('correo') or not data.get('password') or not data.get('nombres'):
            return jsonify({"error": "Nombres, correo y contraseña son obligatorios"}), 400

        correo_clean = data['correo'].strip().lower()

        if db.Usuarios.find_one({"correo": correo_clean}):
            return jsonify({"error": "El correo ya está registrado en el sistema"}), 400

        password_bytes = data['password'].encode('utf-8')
        salt = bcrypt.gensalt()
        password_hash = bcrypt.hashpw(password_bytes, salt).decode('utf-8')

        rol_usuario = data.get('rol', 'Estudiante')
        ahora = datetime.datetime.utcnow()

        nuevo_usuario = {
            "nombres": data.get('nombres', '').strip(),
            "apellidos": data.get('apellidos', '').strip(),
            "correo": correo_clean,
            "passwordHash": password_hash,
            "rol": rol_usuario,
            "estadoCuenta": data.get('estadoCuenta', 'Activo'),
            "fechaRegistro": ahora,
            "ultimoAcceso": ahora,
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

        result = db.Usuarios.insert_one(nuevo_usuario)

        return jsonify({
            "message": "Usuario creado exitosamente",
            "user_id": str(result.inserted_id)
        }), 201

    except Exception as e:
        print("\n❌ ERROR AL CREAR USUARIO DESDE ADMIN:")
        traceback.print_exc()
        return jsonify({"error": f"Error al crear usuario: {str(e)}"}), 500


@admin_bp.route('/users/<user_id>', methods=['GET'])
def get_user_by_id(user_id):
    try:
        db = get_db()
        user = db.Usuarios.find_one({"_id": ObjectId(user_id)})

        if not user:
            return jsonify({"error": "Usuario no encontrado"}), 404

        fecha_reg = user.get("fechaRegistro")
        fmt_reg = fecha_reg.strftime("%d/%m/%Y") if isinstance(fecha_reg, datetime.datetime) else str(fecha_reg)

        return jsonify({
            "usuario": {
                "id": str(user["_id"]),
                "nombres": user.get("nombres", ""),
                "apellidos": user.get("apellidos", ""),
                "correo": user.get("correo", ""),
                "rol": user.get("rol", "Estudiante"),
                "estadoCuenta": user.get("estadoCuenta", "Activo"),
                "fechaRegistro": fmt_reg
            }
        }), 200

    except Exception as e:
        return jsonify({"error": f"ID inválido o error de servidor: {str(e)}"}), 500


@admin_bp.route('/users/<user_id>', methods=['PUT'])
def update_user_by_admin(user_id):
    try:
        db = get_db()
        data = request.get_json()

        update_data = {}
        if 'rol' in data:
            update_data['rol'] = data['rol']
        if 'estadoCuenta' in data:
            update_data['estadoCuenta'] = data['estadoCuenta']

        db.Usuarios.update_one(
            {"_id": ObjectId(user_id)},
            {"$set": update_data}
        )

        return jsonify({"message": "Usuario actualizado con éxito"}), 200

    except Exception as e:
        return jsonify({"error": f"Error al actualizar usuario: {str(e)}"}), 500