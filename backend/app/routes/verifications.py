from flask import Blueprint, request, jsonify
from app.db import get_db
from bson.objectid import ObjectId
import datetime
import random
import jwt
import traceback
from app.config import Config

verifications_bp = Blueprint('verifications', __name__)

def get_user_from_token(req):
    auth_header = req.headers.get('Authorization')
    if not auth_header or not auth_header.startswith('Bearer '):
        return None
    token = auth_header.split(' ')[1]
    try:
        payload = jwt.decode(token, Config.SECRET_KEY, algorithms=['HS256'])
        return payload
    except Exception:
        return None


# 1. GET / OPTIONS: Obtener verificaciones
@verifications_bp.route('', methods=['GET', 'OPTIONS'])
def get_verifications():
    # Responder con éxito (200) al precotejo CORS (preflight OPTIONS)
    if request.method == 'OPTIONS':
        return jsonify({"status": "ok"}), 200

    try:
        user = get_user_from_token(request)
        db = get_db()

        if user:
            query = {} if user.get('rol') in ['Docente', 'Administrador'] else {"usuario_id": user['user_id']}
        else:
            query = {}

        cursor = list(db.verificaciones.find(query).sort("fecha_creacion", -1))
        verificaciones = []

        for v in cursor:
            fecha_c = v.get("fecha_creacion", datetime.datetime.utcnow())
            fmt_fecha = fecha_c.strftime("%d/%m/%Y %H:%M") if isinstance(fecha_c, datetime.datetime) else str(fecha_c)

            verificaciones.append({
                "id": str(v["_id"]),
                "codigo_caso": v.get("codigo_caso", "VER-2026-000"),
                "afirmacion_principal": v.get("paso1_afirmacion", {}).get("texto_afirmacion", ""),
                "tipo_verificacion": v.get("paso2_clasificacion", {}).get("categoria_seleccionada", "Numérica"),
                "paso_actual": v.get("paso_actual", 1),
                "estado": v.get("estado", "En proceso"),
                "veredicto_humano": v.get("paso5_veredicto", {}).get("veredicto_final", "Pendiente"),
                "fecha_creacion": fmt_fecha,
                "usuario_correo": v.get("usuario_correo", "Estudiante"),
                "evidencias": v.get("paso3_evidencias", [])
            })

        return jsonify({"verificaciones": verificaciones}), 200

    except Exception as e:
        print("\n❌ ERROR AL CONSULTAR VERIFICACIONES:")
        traceback.print_exc()
        return jsonify({"error": f"Error al consultar verificaciones: {str(e)}"}), 500


# 2. POST / OPTIONS: Iniciar nueva verificación
@verifications_bp.route('', methods=['POST', 'OPTIONS'])
def create_verification():
    if request.method == 'OPTIONS':
        return jsonify({"status": "ok"}), 200

    try:
        user = get_user_from_token(request)
        db = get_db()
        data = request.get_json() or {}

        texto_afirmacion = data.get("afirmacion") or data.get("afirmacionTexto") or ""
        texto_clean = str(texto_afirmacion).strip()

        if not texto_clean:
            return jsonify({"error": "Debe ingresar una afirmación válida"}), 400

        user_id = user['user_id'] if user else "anonimo"
        user_correo = user['correo'] if user else "usuario@ug.edu.ec"

        count = db.verificaciones.count_documents({}) + 1
        codigo_caso = f"VER-2026-{count:06d}"
        ahora = datetime.datetime.utcnow()

        nueva_verificacion = {
            "codigo_caso": codigo_caso,
            "usuario_id": user_id,
            "usuario_correo": user_correo,
            "estado": "En proceso",
            "paso_actual": 2,
            "fecha_creacion": ahora,
            "paso1_afirmacion": {
                "texto_original": texto_clean,
                "texto_afirmacion": texto_clean
            },
            "paso2_clasificacion": {
                "categoria_propuesta_ia": "Numérica",
                "categoria_seleccionada": "Numérica"
            },
            "paso3_evidencias": [],
            "paso4_nli": {
                "resultado_contraste": "Pendiente",
                "confianza": 0.0
            },
            "paso5_veredicto": {
                "veredicto_final": "Pendiente",
                "justificacion": ""
            },
            "retroalimentacion_docente": {
                "comentario": "",
                "docente_correo": "",
                "docente_nombre": "",
                "fecha": ""
            }
        }

        result = db.verificaciones.insert_one(nueva_verificacion)

        print(f"\n✅ VERIFICACION GUARDADA EN MONGODB ATLAS: {codigo_caso}")

        return jsonify({
            "message": "Caso registrado en MongoDB Atlas",
            "verification_id": str(result.inserted_id),
            "codigo_caso": codigo_caso
        }), 201

    except Exception as e:
        print("\n❌ ERROR AL CREAR VERIFICACION:")
        traceback.print_exc()
        return jsonify({"error": f"Error interno al crear verificación: {str(e)}"}), 500


# 3. GET / OPTIONS: Detalle completo de una verificación por ID
@verifications_bp.route('/<verif_id>', methods=['GET', 'OPTIONS'])
def get_verification_detail(verif_id):
    if request.method == 'OPTIONS':
        return jsonify({"status": "ok"}), 200

    try:
        db = get_db()
        v = db.verificaciones.find_one({"_id": ObjectId(verif_id)})

        if not v:
            return jsonify({"error": "Verificación no encontrada"}), 404

        v["_id"] = str(v["_id"])
        return jsonify({"verificacion": v}), 200

    except Exception as e:
        return jsonify({"error": f"Error al obtener detalle: {str(e)}"}), 500


# 4. PUT / OPTIONS: Actualizar paso
@verifications_bp.route('/<verif_id>/paso', methods=['PUT', 'OPTIONS'])
def update_verification_step(verif_id):
    if request.method == 'OPTIONS':
        return jsonify({"status": "ok"}), 200

    try:
        db = get_db()
        data = request.get_json() or {}
        paso = data.get("paso_actual")

        update_fields = {"paso_actual": paso}

        if paso == 2:
            update_fields["paso2_clasificacion.categoria_seleccionada"] = data.get("categoria", "Numérica")
        elif paso == 3:
            update_fields["paso3_evidencias"] = data.get("evidencias", [])
        elif paso == 4:
            update_fields["paso4_nli"] = {
                "resultado_contraste": "REFUTA (92%)",
                "confianza": 0.92,
                "modelo_usado": "NLI-AulaCheck"
            }
        elif paso == 5 or paso == 6:
            update_fields["paso5_veredicto"] = {
                "veredicto_final": data.get("veredicto_final", "Falso"),
                "justificacion": data.get("justificacion", "")
            }
            update_fields["estado"] = "Completada"

        db.verificaciones.update_one(
            {"_id": ObjectId(verif_id)},
            {"$set": update_fields}
        )

        return jsonify({"message": f"Paso {paso} actualizado correctamente"}), 200

    except Exception as e:
        return jsonify({"error": f"Error al actualizar paso: {str(e)}"}), 500


# 5. POST / OPTIONS: Guardar retroalimentación docente sobre el caso
@verifications_bp.route('/<verif_id>/feedback', methods=['POST', 'OPTIONS'])
def add_teacher_feedback(verif_id):
    if request.method == 'OPTIONS':
        return jsonify({"status": "ok"}), 200

    try:
        user = get_user_from_token(request)
        db = get_db()
        data = request.get_json() or {}
        comentario = data.get("comentario", "").strip()

        if not comentario:
            return jsonify({"error": "El comentario no puede estar vacío."}), 400

        docente_correo = user.get('correo', 'docente@ug.edu.ec') if user else 'docente@ug.edu.ec'
        docente_nombre = f"{user.get('nombres', '')} {user.get('apellidos', '')}".strip() if user else 'Docente AulaCheck'
        ahora = datetime.datetime.utcnow()

        db.verificaciones.update_one(
            {"_id": ObjectId(verif_id)},
            {"$set": {
                "retroalimentacion_docente": {
                    "comentario": comentario,
                    "docente_correo": docente_correo,
                    "docente_nombre": docente_nombre,
                    "fecha": ahora.strftime("%d/%m/%Y %H:%M")
                }
            }}
        )

        print(f"\n✅ RETROALIMENTACION GUARDADA EN MONGO DE CASO {verif_id}")

        return jsonify({"message": "Retroalimentación guardada con éxito en MongoDB Atlas"}), 200

    except Exception as e:
        print("\n❌ ERROR AL GUARDAR RETROALIMENTACION:")
        traceback.print_exc()
        return jsonify({"error": f"Error al guardar retroalimentación: {str(e)}"}), 500