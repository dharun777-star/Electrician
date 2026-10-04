import React, { useState, useEffect } from 'react';
import {
  Settings,
  Building,
  Clock,
  Shield,
  Zap,
  Save,
  CheckCircle,
  Database,
  User,
  Phone,
  Mail,
  MapPin
} from 'lucide-react';
import { useBusinessProfile } from '../hooks/useBusinessProfile';
import { useToast } from '../hooks/useToast';

export default function SettingsPage() {
  const { profile, updateProfile, loading } = useBusinessProfile();
  
  const [businessName, setBusinessName] = useState(profile?.businessName || 'R. NIPEKSHA');
  const [ownerName, setOwnerName] = useState(profile?.ownerName || 'J. RAJAMANICKAM');
  const [phone, setPhone] = useState(profile?.phone || '+91 98422 12345');
  const [email, setEmail] = useState(profile?.email || 'contact@rnipeksha.com');
  const [address, setAddress] = useState(profile?.address || '104 Electrical Works Street, Coimbatore, Tamil Nadu - 641012');
  const [saving, setSaving] = useState(false);

  const toast = useToast();

  useEffect(() => {
    if (profile) {
      setBusinessName(profile.businessName || 'R. NIPEKSHA');
      setOwnerName(profile.ownerName || 'J. RAJAMANICKAM');
      setPhone(profile.phone || '+91 98422 12345');
      setEmail(profile.email || 'contact@rnipeksha.com');
      setAddress(profile.address || '104 Electrical Works Street, Coimbatore, Tamil Nadu - 641012');
    }
  }, [profile]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!businessName.trim() || !ownerName.trim()) {
      toast.error('Business Name and Owner Name are required.');
      return;
    }

    setSaving(true);
    try {
      await updateProfile({
        businessName: businessName.trim(),
        ownerName: ownerName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        address: address.trim()
      });
      toast.success('Business profile updated successfully! Changes reflected across the system.');
    } catch (err) {
      toast.error(err.message || 'Failed to update business profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ maxWidth: 800 }}>
      {/* Title */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ fontSize: '0.78rem', color: 'var(--primary)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 2 }}>
          {profile?.businessName || 'R. NIPEKSHA'} • Owner: {profile?.ownerName || 'J. RAJAMANICKAM'}
        </div>
        <h1 style={{ fontSize: '1.75rem', marginBottom: 4 }}>Business Profile & System Settings</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
          Configurable business details, owner identity, contact info, and timezones
        </p>
      </div>

      <form onSubmit={handleSave}>
        {/* Business Information Panel */}
        <div className="panel" style={{ marginBottom: 20 }}>
          <div className="panel-header">
            <div className="panel-title">
              <Building size={19} color="var(--primary)" />
              <span>Business & Owner Profile</span>
            </div>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-dim)' }}>
              Configurable database settings
            </span>
          </div>
          <div className="panel-body">
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Company / Business Title *</label>
                <input
                  type="text"
                  className="form-input"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="e.g. R. NIPEKSHA"
                  required
                />
                <span style={{ fontSize: '0.74rem', color: 'var(--text-dim)', marginTop: 4 }}>
                  Displayed on login, header, reports, and payslips.
                </span>
              </div>

              <div className="form-group">
                <label className="form-label">Owner Name *</label>
                <input
                  type="text"
                  className="form-input"
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  placeholder="e.g. J. RAJAMANICKAM"
                  required
                />
                <span style={{ fontSize: '0.74rem', color: 'var(--text-dim)', marginTop: 4 }}>
                  Proprietor / contractor managing the business.
                </span>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Official Contact Phone</label>
                <input
                  type="tel"
                  className="form-input"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. +91 98422 12345"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Official Email Address</label>
                <input
                  type="email"
                  className="form-input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. contact@rnipeksha.com"
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Business Office Address</label>
              <textarea
                className="form-textarea"
                rows={2}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="e.g. 104 Electrical Works Street, Coimbatore, Tamil Nadu - 641012"
              />
            </div>
          </div>
        </div>

        {/* System & Localization Panel */}
        <div className="panel" style={{ marginBottom: 20 }}>
          <div className="panel-header">
            <div className="panel-title">
              <Clock size={19} color="var(--accent-blue)" />
              <span>Timezone & Currency Localization</span>
            </div>
          </div>
          <div className="panel-body">
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">System Timezone</label>
                <input
                  type="text"
                  className="form-input"
                  value="Asia/Kolkata (IST)"
                  disabled
                  style={{ background: 'var(--bg-main)', opacity: 0.8 }}
                />
                <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)', marginTop: 4 }}>
                  Locked to Indian Standard Time (Asia/Kolkata) as specified.
                </span>
              </div>

              <div className="form-group">
                <label className="form-label">Currency Symbol</label>
                <input
                  type="text"
                  className="form-input"
                  value="INR (₹)"
                  disabled
                  style={{ background: 'var(--bg-main)', opacity: 0.8 }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Technical Architecture Info */}
        <div className="panel" style={{ marginBottom: 24 }}>
          <div className="panel-header">
            <div className="panel-title">
              <Database size={19} color="var(--success)" />
              <span>Backend & Database Infrastructure</span>
            </div>
          </div>
          <div className="panel-body">
            <div style={{ fontSize: '0.86rem', color: 'var(--text-muted)', lineHeight: 1.8 }}>
              <div>• <strong>Business Name:</strong> {businessName}</div>
              <div>• <strong>Business Owner:</strong> {ownerName}</div>
              <div>• <strong>Backend:</strong> Java 21+ / Spring Boot 3.3.4 (REST API + Spring Security + JWT)</div>
              <div>• <strong>Database:</strong> MySQL 8.0 on localhost:3306 (electrician_db)</div>
              <div>• <strong>Location Services:</strong> HTML5 Geolocation API with OpenStreetMap Leaflet tiles</div>
              <div>• <strong>Security:</strong> BCrypt Password Encryption, Stateless JWT Bearer Authorization</div>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
          <button
            type="submit"
            className="btn btn-primary btn-lg"
            disabled={saving}
          >
            <Save size={18} />
            <span>{saving ? 'Saving...' : 'Save Profile Changes'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
