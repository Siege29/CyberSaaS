from app import db
import uuid
from datetime import datetime

class User(db.Model):
    __tablename__ = 'users'
    id = db.Column(db.String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    targets = db.relationship('Target', backref='owner', lazy=True)
    scans = db.relationship('Scan', backref='owner', lazy=True)

class Target(db.Model):
    __tablename__ = 'targets'
    id = db.Column(db.String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = db.Column(db.String(36), db.ForeignKey('users.id'), nullable=False)
    address = db.Column(db.String(255), nullable=False)
    added_at = db.Column(db.DateTime, default=datetime.utcnow)
    scans = db.relationship('Scan', backref='target', lazy=True)

class Scan(db.Model):
    __tablename__ = 'scans'
    id = db.Column(db.String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = db.Column(db.String(36), db.ForeignKey('users.id'), nullable=False)
    target_id = db.Column(db.String(36), db.ForeignKey('targets.id'), nullable=False)
    status = db.Column(db.String(20), default='Pending')
    initiated_at = db.Column(db.DateTime, default=datetime.utcnow)
    findings = db.relationship('Finding', backref='scan', lazy=True)

class Finding(db.Model):
    __tablename__ = 'findings'
    id = db.Column(db.String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    scan_id = db.Column(db.String(36), db.ForeignKey('scans.id'), nullable=False)
    port = db.Column(db.Integer)
    service = db.Column(db.String(100))
    severity = db.Column(db.String(20))
    raw_json = db.Column(db.Text)