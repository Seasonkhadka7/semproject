import React, { useState } from 'react';
import axiosInstance from '../http/axiosInstance';
import { useNavigate } from 'react-router-dom';

const AddUser = () => {
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axiosInstance.post('/user/signup', { username: form.username, email: form.email, password: form.password });
      if (res?.data?.success) {
        navigate('/admin');
      } else {
        alert('Failed to create user');
      }
    } catch (err) {
      console.error(err);
      alert(err?.response?.data?.message || 'Create user failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Add User</h1>
      <form onSubmit={onSubmit} className="auth-card max-w-md">
        <div className="mb-4">
          <label className="block mb-1">Full name</label>
          <input name="username" value={form.username} onChange={handleChange} className="w-full p-2 border rounded" />
        </div>
        <div className="mb-4">
          <label className="block mb-1">Email</label>
          <input name="email" value={form.email} onChange={handleChange} className="w-full p-2 border rounded" />
        </div>
        <div className="mb-4 relative">
          <label className="block mb-1">Password</label>
          <input name="password" type={showPassword ? 'text' : 'password'} value={form.password} onChange={handleChange} className="inputBox password-input mb-6" />
          <button
            type="button"
            onClick={() => setShowPassword((s) => !s)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className="password-toggle"
          >
            {showPassword ? (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z" stroke="#000" strokeWidth="1.5" fill="none"/>
                <circle cx="12" cy="12" r="3" stroke="#000" strokeWidth="1.5" fill="none"/>
              </svg>
            ) : (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M17.94 17A10.94 10.94 0 0 1 12 19c-7 0-11-7-11-7 .9-1.6 2.24-3.3 3.94-4.6" stroke="#000" strokeWidth="1.5" fill="none"/>
                <path d="M1 1l22 22" stroke="#000" strokeWidth="1.5"/>
              </svg>
            )}
          </button>
        </div>
        <div className="flex gap-2">
          <button className="auth-button px-3 py-2 rounded" disabled={loading}>{loading? 'Creating...':'Create'}</button>
          <button type="button" className="px-3 py-2 border rounded" onClick={()=>navigate('/admin')}>Cancel</button>
        </div>
      </form>
    </div>
  )
}

export default AddUser;
