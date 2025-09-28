'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../contexts/AuthContext';

export default function AdminDashboard() {
  const { currentUser, logout } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!currentUser) {
      router.push('/admin/login');
      return;
    }

    if (currentUser.role !== 'admin') {
      router.push('/');
      return;
    }
  }, [currentUser, router]);

  const handleLogout = () => {
    logout();
    router.push('/admin/login');
  };

  if (!currentUser) {
    return <div>Loading...</div>;
  }

  return (
    <div style={{ padding: '20px' }}>
      <h1>Admin Dashboard</h1>
      <p>Welcome, {currentUser.email}!</p>
      <p>Role: {currentUser.role}</p>
      <button onClick={handleLogout}>Logout</button>

      {/* Placeholder for admin features */}
      <div style={{ marginTop: '20px' }}>
        <h2>Admin Features</h2>
        <p>Manage users, view all loads, etc.</p>
      </div>
    </div>
  );
}
