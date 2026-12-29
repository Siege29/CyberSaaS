from flask import Blueprint, request, jsonify
from app import db
from app.models import Target
from flask_jwt_extended import jwt_required, get_jwt_identity

targets_bp = Blueprint('targets', __name__)

ALLOWED_TARGETS = ['localhost', '127.0.0.1']

@targets_bp.route('/', methods=['GET'])
@jwt_required()
def get_targets():
    user_id = get_jwt_identity()
    targets = Target.query.filter_by(user_id=user_id).all()
    return jsonify([{
        'id': t.id,
        'address': t.address,
        'added_at': t.added_at.isoformat()
    } for t in targets]), 200

@targets_bp.route('/', methods=['POST'])
@jwt_required()
def add_target():
    user_id = get_jwt_identity()
    data = request.get_json()
    address = data.get('address')

    if not address:
        return jsonify({'error': 'Address required'}), 400

    if address not in ALLOWED_TARGETS:
        return jsonify({'error': 'Only localhost or 127.0.0.1 are permitted'}), 403

    target = Target(user_id=user_id, address=address)
    db.session.add(target)
    db.session.commit()

    return jsonify({'message': 'Target added', 'id': target.id}), 201

@targets_bp.route('/<target_id>', methods=['DELETE'])
@jwt_required()
def delete_target(target_id):
    user_id = get_jwt_identity()
    target = Target.query.filter_by(id=target_id, user_id=user_id).first()

    if not target:
        return jsonify({'error': 'Target not found'}), 404

    db.session.delete(target)
    db.session.commit()
    return jsonify({'message': 'Target deleted'}), 200