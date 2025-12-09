import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axiosInstance from '../http/axiosInstance';

const EditUser = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const user = location.state?.user || {};
  const [fullName, setFullName] = useState(user.fullName || '');
  const [email, setEmail] = useState(user.email || '');
  const [loading, setLoading] = useState(false);

  const onSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axiosInstance.put('/user/edit', { fullName, email, userId: user._id });
      navigate('/admin');
    } catch (err) {
      console.error(err);
      alert('Save failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Edit User</h1>
      <form onSubmit={onSave} className="auth-card max-w-md">
        <div className="mb-4">
          <label className="block mb-1">Full name</label>
          <input value={fullName} onChange={(e)=>setFullName(e.target.value)} className="w-full p-2 border rounded" />
        </div>
        <div className="mb-4">
          <label className="block mb-1">Email</label>
          <input value={email} onChange={(e)=>setEmail(e.target.value)} className="w-full p-2 border rounded" />
        </div>
        <div className="flex gap-2">
          <button className="auth-button px-3 py-2 rounded" disabled={loading}>{loading? 'Saving...':'Save'}</button>
          <button type="button" className="px-3 py-2 border rounded" onClick={()=>navigate('/admin')}>Cancel</button>
        </div>
      </form>
    </div>
  )
}

export default EditUser;
