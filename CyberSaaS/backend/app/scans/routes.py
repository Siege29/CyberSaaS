from flask import Blueprint, request, jsonify
from app import db
from app.models import Scan, Target, Finding
from flask_jwt_extended import jwt_required, get_jwt_identity
import nmap
import json

scans_bp = Blueprint('scans', __name__)

@scans_bp.route('/', methods=['GET'])
@jwt_required()
def get_scans():
    user_id = get_jwt_identity()
    scans = Scan.query.filter_by(user_id=user_id).all()
    return jsonify([{
        'id': s.id,
        'target_id': s.target_id,
        'status': s.status,
        'initiated_at': s.initiated_at.isoformat()
    } for s in scans]), 200

@scans_bp.route('/', methods=['POST'])
@jwt_required()
def run_scan():
    user_id = get_jwt_identity()
    data = request.get_json()
    target_id = data.get('target_id')

    target = Target.query.filter_by(id=target_id, user_id=user_id).first()
    if not target:
        return jsonify({'error': 'Target not found'}), 404

    scan = Scan(user_id=user_id, target_id=target_id, status='Running')
    db.session.add(scan)
    db.session.commit()

    try:
        nm = nmap.PortScanner()
        nm.scan(target.address, '1-1024')

        for host in nm.all_hosts():
            for proto in nm[host].all_protocols():
                for port in nm[host][proto].keys():
                    service_info = nm[host][proto][port]
                    service_name = service_info.get('name', 'unknown')
                    state = service_info.get('state', 'unknown')

                    if port < 1024:
                        severity = 'High'
                    elif port < 500:
                        severity = 'Medium'
                    else:
                        severity = 'Low'

                    finding = Finding(
                        scan_id=scan.id,
                        port=port,
                        service=service_name,
                        severity=severity,
                        raw_json=json.dumps(service_info)
                    )
                    db.session.add(finding)

        scan.status = 'Done'
    except Exception as e:
        scan.status = 'Error'

    db.session.commit()

    findings = Finding.query.filter_by(scan_id=scan.id).all()
    return jsonify({
        'scan_id': scan.id,
        'status': scan.status,
        'findings': [{
            'port': f.port,
            'service': f.service,
            'severity': f.severity
        } for f in findings]
    }), 200

@scans_bp.route('/<scan_id>', methods=['GET'])
@jwt_required()
def get_scan(scan_id):
    user_id = get_jwt_identity()
    scan = Scan.query.filter_by(id=scan_id, user_id=user_id).first()
    if not scan:
        return jsonify({'error': 'Scan not found'}), 404

    findings = Finding.query.filter_by(scan_id=scan.id).all()
    return jsonify({
        'scan_id': scan.id,
        'status': scan.status,
        'initiated_at': scan.initiated_at.isoformat(),
        'findings': [{
            'port': f.port,
            'service': f.service,
            'severity': f.severity
        } for f in findings]
    }), 200