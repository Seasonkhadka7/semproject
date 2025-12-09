// src/components/SignupForm.jsx
import React, { useState } from 'react';
import LoginImage from "../assets/signup.png"
import SignupLayout from '../components/layout/SignupLayout';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { register } from '../redux/slices/authSlice';

const SignupForm = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: ''
  });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const validate = () => {
    const errors = {};
    if (!formData.username) errors.username = 'Username is required';
    if (!formData.email) {
      errors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errors.email = 'Email address is invalid';
    }
    if (!formData.password) {
      errors.password = 'Password is required';
    } else if (formData.password.length < 8) {
      errors.password = 'Password must be at least 8 characters';
    } else if (!/(?=.*[a-z])/.test(formData.password)) {
      errors.password = 'Password must contain at least one lowercase letter';
    } else if (!/(?=.*[A-Z])/.test(formData.password)) {
      errors.password = 'Password must contain at least one uppercase letter';
    } else if (!/(?=.*\d)/.test(formData.password)) {
      errors.password = 'Password must contain at least one digit';
    } else if (!/(?=.*[@$#!%*?&])/.test(formData.password)) {
      errors.password = 'Password must contain at least one special character (@#$!%*?&)';
    }
    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length === 0) {
      const res = await dispatch(register(formData));
      if (res?.payload?.success) {
        setFormData({
          username: '',
          email: '',
          password: ''
        })
        setErrors({})
        navigate('/login');
      }
    }
  };

  return (
    <SignupLayout>
      <div className="auth-page">
        <div className="flex justify-evenly py-12 max-w-screen-lg mx-auto">
          <form onSubmit={handleSubmit} className="auth-card mt-6 w-80">
            <div className="mb-4 text-center">
              <h1 className="auth-title text-2xl">Create an account</h1>
              <h4 className="auth-subtitle text-sm">Connect with your friends today!</h4>
              <input
                type="text"
                name="username"
                placeholder='Enter Your Username'
                value={formData.username}
                onChange={handleChange}
                className="w-full p-2 shadow-sm rounded mt-6"
              />
              {errors.username && <p className="text-red-500 text-sm">{errors.username}</p>}
            </div>
            <div className="mb-4">
              <input
                type="email"
                name="email"
                placeholder='Enter Your Email'
                value={formData.email}
                onChange={handleChange}
                className="w-full shadow-sm p-2 mt-2 rounded"
              />
              {errors.email && <p className="text-red-500 text-sm">{errors.email}</p>}
            </div>
            <div className="mb-4 relative">
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                placeholder='Enter Your Password'
                value={formData.password}
                onChange={handleChange}
                className="inputBox password-input mb-1"
              />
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
              {errors.password && <p className="text-red-500 text-sm">{errors.password}</p>}
            </div>
            <button type="submit" className="w-full auth-button px-2 py-2 mt-4 rounded transition">
              Sign Up
            </button>
            <div className='flex justify-center'>
              <h1 className='auth-subtitle text-sm mt-4'>
                Already have an account?
                <Link to='/login' >
                  <span className='text-emerald-600 font-medium'> Login</span>
                </Link>

              </h1>
            </div>
          </form>

          <div>
            <img width={500} src={LoginImage} alt="" />
          </div>
        </div>
      </div>
    </SignupLayout>
  );
};

export default SignupForm;
