import React, { useEffect, useState } from 'react';
import axiosInstance from '../http/axiosInstance';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { logout } from '../redux/slices/authSlice';
import 'bootstrap/dist/css/bootstrap.min.css';

const Admin = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await axiosInstance.get('/user/users');
      setUsers(res.data.users || []);
    } catch (err) {
      console.error(err);
      alert('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const onLogout = async () => {
    try {
      await dispatch(logout());
      // clear localStorage and navigate to login
      localStorage.clear();
      navigate('/login');
    } catch (err) {
      console.error('Logout failed', err);
    }
  };

  const onDelete = async (userId) => {
    if (!window.confirm('Delete this user?')) return;
    try {
      await axiosInstance.delete(`/user/${userId}`);
      setUsers((u) => u.filter((x) => x._id !== userId));
    } catch (err) {
      console.error(err);
      alert('Delete failed');
    }
  };

  const onEdit = (user) => {
    // navigate to a dedicated edit page with the user data
    navigate(`/admin/edit/${user._id}`, { state: { user } });
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold">Admin - Manage Users</h1>
        <div className="flex gap-2">
          <button onClick={()=>navigate('/admin/add')} className="px-3 py-1 border rounded auth-button">Add User</button>
          <button onClick={onLogout} className="btn-logout">Logout</button>
        </div>
      </div>
      {loading ? (
        <div>Loading users…</div>
      ) : (
        <div className='w-full overflow-x-auto'>

        
        <table className="min-w-full table table-hover">
          <thead>
            <tr>
              <th className="border px-2">Name</th>
              <th className="border px-2">Email</th>
              <th className="border px-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id}>
                <td className="border px-2">{u.fullName}</td>
                <td className="border px-2">{u.email}</td>
                        <td className="border px-2">
                          <button className="mr-2 btn-edit" onClick={() => onEdit(u)}>Edit</button>
                          <button className="btn-delete" onClick={() => onDelete(u._id)}>Delete</button>
                        </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      )}
     
    </div>
  );
};

export default Admin;
