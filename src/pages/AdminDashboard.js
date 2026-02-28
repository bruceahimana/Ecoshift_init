import React from 'react';
import { useUser } from '../contexts/UserContext';
import '../styles/global.css';
import '../styles/reset.css';
import '../styles/admin.css';

const AdminDashboard = () => {
  const { user, isAuthenticated } = useUser();

  if (!isAuthenticated || user?.role !== 'admin') {
    return (
      <div className="admin-dashboard">
        <div className="container">
          <div className="restricted-access">
            <h1>Access Denied</h1>
            <p>You must be an administrator to access this page.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-dashboard">
      <div className="container">
        <div className="dashboard-container">
          <div className="dashboard-header">
            <h1>Admin Dashboard</h1>
            <p>Welcome back, {user?.name}</p>
          </div>

          <div className="dashboard-grid">
            <div className="dashboard-card">
              <h3>Manage Users</h3>
              <p>View, edit, and manage user accounts</p>
              <button className="btn btn-secondary">Go to Users</button>
            </div>

            <div className="dashboard-card">
              <h3>Manage Projects</h3>
              <p>Create, edit, and monitor projects</p>
              <button className="btn btn-secondary">Go to Projects</button>
            </div>

            <div className="dashboard-card">
              <h3>Donation Analytics</h3>
              <p>Track donations and financial metrics</p>
              <button className="btn btn-secondary">View Analytics</button>
            </div>

            <div className="dashboard-card">
              <h3>Reports</h3>
              <p>Generate and view system reports</p>
              <button className="btn btn-secondary">Generate Report</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;