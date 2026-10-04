import React, { useState, useEffect } from 'react';
import { UserCheck, Phone, Mail, MapPin, Calendar, Save, AlertCircle } from 'lucide-react';
import { employeeService } from '../services/employeeService';
import { formatINR } from '../utils/currencyUtils';
import { formatDateIndian } from '../utils/dateUtils';
import { useToast } from '../hooks/useToast';

export default function EmployeeProfilePage() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    phone: '',
    email: '',
    address: '',
    emergencyContact: ''
  });

  const toast = useToast();

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const data = await employeeService.getMyProfile();
      setProfile(data);
      setFormData({
        phone: data.phone || '',
        email: data.email || '',
        address: data.address || '',
        emergencyContact: data.emergencyContact || ''
      });
    } catch (err) {
      toast.error('Failed to load profile details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.phone.trim()) {
      toast.error('Phone number cannot be empty.');
      return;
    }

    setSaving(true);
    try {
      await employeeService.updateMyProfile(formData);
      toast.success('Profile details updated successfully!');
      fetchProfile();
    } catch (err) {
      toast.error(err.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '50px 0', color: 'var(--text-muted)' }}>Loading your profile...</div>;
  }

  return (
    <div style={{ maxWidth: 640, margin: '0 auto' }}>
      <div style={{ marginBottom: 20 }}>
        <h1 style={{ fontSize: '1.65rem', marginBottom: 4 }}>My Profile</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
          View your employment details and keep your contact information up to date
        </p>
      </div>

      {/* Non-editable Company Employment Info */}
      <div className="panel" style={{ marginBottom: 20 }}>
        <div className="panel-header">
          <div className="panel-title">
            <UserCheck size={18} color="var(--primary)" />
            <span>Employment Record</span>
          </div>
        </div>
        <div className="panel-body">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 14 }}>
            <div>
              <div style={{ fontSize: '0.74rem', color: 'var(--text-dim)', textTransform: 'uppercase', fontWeight: 700 }}>Employee ID</div>
              <div style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--text-primary)', marginTop: 2 }}>
                {profile?.employeeCode}
              </div>
            </div>

            <div>
              <div style={{ fontSize: '0.74rem', color: 'var(--text-dim)', textTransform: 'uppercase', fontWeight: 700 }}>Official Name</div>
              <div style={{ fontSize: '1rem', fontWeight: 800, marginTop: 2 }}>
                {profile?.name}
              </div>
            </div>

            <div>
              <div style={{ fontSize: '0.74rem', color: 'var(--text-dim)', textTransform: 'uppercase', fontWeight: 700 }}>Salary Rate / Shift</div>
              <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--primary)', marginTop: 2 }}>
                {formatINR(profile?.salaryPerShift)}
              </div>
            </div>

            <div>
              <div style={{ fontSize: '0.74rem', color: 'var(--text-dim)', textTransform: 'uppercase', fontWeight: 700 }}>Joining Date</div>
              <div style={{ fontSize: '0.95rem', fontWeight: 600, marginTop: 2 }}>
                {formatDateIndian(profile?.joiningDate)}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Editable Contact Info Form */}
      <div className="panel">
        <div className="panel-header">
          <div className="panel-title">
            <Phone size={18} color="var(--accent-blue)" />
            <span>Update Contact Details</span>
          </div>
        </div>
        <div className="panel-body">
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Mobile Phone Number *</label>
              <input
                type="tel"
                className="form-input"
                placeholder="+91 98765 43210"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                type="email"
                className="form-input"
                placeholder="your.email@example.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Residential Address</label>
              <textarea
                className="form-textarea"
                rows={2}
                placeholder="Street address, city, pin code"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              />
            </div>

            <div className="form-group" style={{ marginBottom: 24 }}>
              <label className="form-label">Emergency Contact Phone</label>
              <input
                type="tel"
                className="form-input"
                placeholder="+91 98765 00000"
                value={formData.emergencyContact}
                onChange={(e) => setFormData({ ...formData, emergencyContact: e.target.value })}
              />
            </div>

            <button type="submit" className="btn btn-primary btn-full" disabled={saving}>
              <Save size={16} />
              <span>{saving ? 'Updating...' : 'Save Profile Changes'}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
