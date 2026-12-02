import React, { useState, useEffect } from 'react';
import {
  Users,
  Search,
  Plus,
  Eye,
  Edit2,
  UserX,
  Trash2,
  Phone,
  Mail,
  MapPin,
  Calendar,
  AlertCircle
} from 'lucide-react';
import { employeeService } from '../services/employeeService';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import { formatINR } from '../utils/currencyUtils';
import { formatDateIndian, getTodayDateString } from '../utils/dateUtils';
import { useToast } from '../hooks/useToast';

export default function EmployeesPage({ onNavigate, onSelectEmployee }) {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  
  // Modal states
  const [modalOpen, setModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    joiningDate: getTodayDateString(),
    salaryPerShift: 700,
    emergencyContact: '',
    username: '',
    password: '',
    status: 'ACTIVE'
  });
  const [submitting, setSubmitting] = useState(false);

  const toast = useToast();

  const fetchEmployees = async () => {
    setLoading(true);
    try {
      const data = await employeeService.getAll({ search, status: statusFilter || undefined });
      setEmployees(data);
    } catch (err) {
      toast.error('Failed to load employees.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, [statusFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchEmployees();
  };

  const handleOpenAddModal = () => {
    setEditingEmployee(null);
    setFormData({
      employeeCode: '',
      name: '',
      phone: '',
      email: '',
      address: '',
      joiningDate: getTodayDateString(),
      salaryPerShift: 700,
      emergencyContact: '',
      username: '',
      password: '',
      status: 'ACTIVE'
    });
    setModalOpen(true);
  };

  const handleOpenEditModal = (emp) => {
    setEditingEmployee(emp);
    setFormData({
      employeeCode: emp.employeeCode || '',
      name: emp.name,
      phone: emp.phone,
      email: emp.email || '',
      address: emp.address || '',
      joiningDate: emp.joiningDate || getTodayDateString(),
      salaryPerShift: emp.salaryPerShift,
      emergencyContact: emp.emergencyContact || '',
      username: emp.username || '',
      password: '',
      status: emp.status || 'ACTIVE'
    });
    setModalOpen(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      toast.error('Employee name is required.');
      return;
    }
    if (!formData.phone.trim()) {
      toast.error('Phone number is required.');
      return;
    }
    if (Number(formData.salaryPerShift) < 0) {
      toast.error('Salary per shift cannot be negative.');
      return;
    }

    setSubmitting(true);
    try {
      if (editingEmployee) {
        await employeeService.update(editingEmployee.id, formData);
        toast.success(`Employee ${formData.name} updated successfully!`);
      } else {
        await employeeService.create(formData);
        toast.success(`Employee ${formData.name} created successfully!`);
      }
      setModalOpen(false);
      fetchEmployees();
    } catch (err) {
      toast.error(err.message || 'Operation failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeactivate = async (emp) => {
    if (window.confirm(`Are you sure you want to deactivate ${emp.name}? Their login will also be disabled.`)) {
      try {
        await employeeService.deactivate(emp.id);
        toast.success(`Employee ${emp.name} deactivated.`);
        fetchEmployees();
      } catch (err) {
        toast.error('Failed to deactivate employee.');
      }
    }
  };

  const handleDeletePermanent = async (emp) => {
    if (window.confirm(`Permanently remove ${emp.name} (${emp.employeeCode}) and all their records? This cannot be undone.`)) {
      try {
        await employeeService.remove(emp.id);
        toast.success(`Employee ${emp.name} permanently removed.`);
        fetchEmployees();
      } catch (err) {
        toast.error(err.message || 'Failed to delete employee.');
      }
    }
  };

  return (
    <div>
      {/* Page Title & Add Button */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 16,
        marginBottom: 24
      }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', marginBottom: 4 }}>Employee Management</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
            View, add, edit, and manage electrician profiles and wage rates
          </p>
        </div>

        <button onClick={handleOpenAddModal} className="btn btn-primary">
          <Plus size={18} />
          <span>Add Employee</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="panel" style={{ padding: '16px 20px', marginBottom: 20 }}>
        <form onSubmit={handleSearchSubmit} className="filter-bar" style={{ margin: 0 }}>
          <div className="search-input-wrapper">
            <Search size={18} className="search-icon" />
            <input
              type="text"
              className="form-input search-input"
              placeholder="Search by name, ID (e.g. EMP001), or phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div style={{ width: 180 }}>
            <select
              className="form-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">All Statuses</option>
              <option value="ACTIVE">Active Only</option>
              <option value="INACTIVE">Inactive Only</option>
            </select>
          </div>

          <button type="submit" className="btn btn-secondary">
            Search
          </button>
        </form>
      </div>

      {/* Employees Table */}
      <div className="panel">
        <div className="panel-header">
          <div className="panel-title">
            <Users size={19} color="var(--primary)" />
            <span>All Electricians ({employees.length})</span>
          </div>
        </div>

        <div className="table-responsive">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Emp Code</th>
                <th>Name</th>
                <th>Phone</th>
                <th>Salary / Shift</th>
                <th>Joining Date</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>
                    Loading employees...
                  </td>
                </tr>
              ) : employees.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '40px 16px', color: 'var(--text-muted)' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
                      <AlertCircle size={32} color="var(--primary)" />
                      <div style={{ fontWeight: 700, fontSize: '0.98rem', color: 'var(--text-main)' }}>
                        No Electricians Added Yet
                      </div>
                      <p style={{ maxWidth: 420, fontSize: '0.84rem', margin: '0 0 6px 0', color: 'var(--text-dim)' }}>
                        All employee records are added and managed by the Admin. Click below to add your first electrician crew member.
                      </p>
                      <button onClick={handleOpenAddModal} className="btn btn-primary btn-sm">
                        <Plus size={15} />
                        <span>Add Electrician</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                employees.map(emp => (
                  <tr key={emp.id}>
                    <td>
                      <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
                        {emp.employeeCode}
                      </span>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{emp.name}</div>
                      {emp.email && <div style={{ fontSize: '0.78rem', color: 'var(--text-dim)' }}>{emp.email}</div>}
                    </td>
                    <td>{emp.phone}</td>
                    <td>
                      <span style={{ fontWeight: 700, color: 'var(--text-main)' }}>
                        {formatINR(emp.salaryPerShift)}
                      </span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)', marginLeft: 4 }}>/ shift</span>
                    </td>
                    <td>{formatDateIndian(emp.joiningDate)}</td>
                    <td>
                      <StatusBadge status={emp.status} />
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: 6 }}>
                        <button
                          onClick={() => {
                            if (onSelectEmployee) onSelectEmployee(emp.id);
                            onNavigate('employee-detail');
                          }}
                          className="btn btn-secondary btn-sm"
                          title="View Employee Full Details"
                        >
                          <Eye size={15} />
                          <span>View</span>
                        </button>
                        <button
                          onClick={() => handleOpenEditModal(emp)}
                          className="btn btn-secondary btn-sm"
                          title="Edit Employee"
                        >
                          <Edit2 size={15} />
                          <span>Edit</span>
                        </button>
                        {emp.status === 'ACTIVE' && (
                          <button
                            onClick={() => handleDeactivate(emp)}
                            className="btn btn-secondary btn-sm"
                            title="Deactivate"
                          >
                            <UserX size={15} />
                          </button>
                        )}
                        <button
                          onClick={() => handleDeletePermanent(emp)}
                          className="btn btn-danger btn-sm"
                          title="Delete Permanently"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Employee Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingEmployee ? `Edit Employee - ${editingEmployee.name}` : 'Add New Electrician Employee'}
        maxWidth="640px"
      >
        <form onSubmit={handleFormSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Employee Code</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. EMP001 (auto if blank)"
                value={formData.employeeCode}
                onChange={(e) => setFormData({ ...formData, employeeCode: e.target.value.toUpperCase() })}
              />
              <span style={{ fontSize: '0.72rem', color: 'var(--text-dim)' }}>
                {editingEmployee ? 'Admin can change code anytime.' : 'Leave blank to auto-assign.'}
              </span>
            </div>
            <div className="form-group">
              <label className="form-label">Full Name *</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. Kumar S"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Phone Number (Mobile) *</label>
              <input
                type="tel"
                className="form-input"
                placeholder="e.g. +91 98765 43210"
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
                placeholder="e.g. kumar@example.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Assigned Salary Per Shift (₹) *</label>
              <input
                type="number"
                step="50"
                min="0"
                className="form-input"
                placeholder="700"
                value={formData.salaryPerShift}
                onChange={(e) => setFormData({ ...formData, salaryPerShift: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Joining Date *</label>
              <input
                type="date"
                className="form-input"
                value={formData.joiningDate}
                onChange={(e) => setFormData({ ...formData, joiningDate: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Emergency Contact Phone</label>
              <input
                type="tel"
                className="form-input"
                placeholder="e.g. +91 98765 00001"
                value={formData.emergencyContact}
                onChange={(e) => setFormData({ ...formData, emergencyContact: e.target.value })}
              />
            </div>
            {editingEmployee && (
              <div className="form-group">
                <label className="form-label">Account Status</label>
                <select
                  className="form-select"
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                >
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="INACTIVE">INACTIVE</option>
                </select>
              </div>
            )}
          </div>

          <div className="form-group">
            <label className="form-label">Home Address</label>
            <textarea
              className="form-textarea"
              rows={2}
              placeholder="e.g. 12 Cross Street, Gandhipuram, Coimbatore"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
            />
          </div>

          {/* User Account Section */}
          <div style={{
            background: 'rgba(15, 23, 42, 0.6)',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-md)',
            padding: 16,
            marginTop: 8,
            marginBottom: 20
          }}>
            <div style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--text-primary)', marginBottom: 8 }}>
              {editingEmployee ? 'Update Login Account (Optional)' : 'Create Employee Login Account'}
            </div>
            <div className="form-row">
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Username</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. kumar"
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  disabled={!!editingEmployee}
                />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">{editingEmployee ? 'New Password' : 'Password'}</label>
                <input
                  type="password"
                  className="form-input"
                  placeholder={editingEmployee ? 'Leave empty to keep current' : 'Min 6 characters'}
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                />
              </div>
            </div>
          </div>

          <div className="modal-footer" style={{ margin: '0 -24px -24px', padding: '16px 24px' }}>
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="btn btn-secondary"
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
            >
              {submitting ? 'Saving...' : (editingEmployee ? 'Save Changes' : 'Create Employee')}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
