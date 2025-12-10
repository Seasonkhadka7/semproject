// src/components/LoginForm.jsx
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import LoginImage from '../assets/Login.png';
import LoginLayout from '../components/layout/LoginLayout';
import { useDispatch } from 'react-redux';
import { login } from '../redux/slices/authSlice';
import toast from 'react-hot-toast';

const LoginForm = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [loginData, setLoginData] = useState({
    email: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;
    setLoginData({
      ...loginData,
      [name]: value,
    });
  }

  async function onLogin(e) {
    e.preventDefault();
    if (!loginData.email || !loginData.password) {
      toast.error("All fields are required");
      return;
    }
    if (!loginData.email.match(/^([a-zA-Z0-9._%-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})$/)) {
      toast.error("Invalid email format");
      return;
    }
    if (loginData.password.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }
    if (!/(?=.*[a-z])/.test(loginData.password)) {
      toast.error("Password must contain at least one lowercase letter");
      return;
    }
    if (!/(?=.*[A-Z])/.test(loginData.password)) {
      toast.error("Password must contain at least one uppercase letter");
      return;
    }
    if (!/(?=.*\d)/.test(loginData.password)) {
      toast.error("Password must contain at least one digit");
      return;
    }
    if (!/(?=.*[@$!%*?&])/.test(loginData.password)) {
      toast.error("Password must contain at least one special character (@$!%*?&)");
      return;
    }

    try {
      const response = await dispatch(login(loginData));
      if (response?.payload?.success) {
        const user = response.payload.user;
        setLoginData({ email: "", password: "" });
        // Redirect admin users to admin panel, others to room-main
        if (user?.role === "ADMIN") {
          navigate("/admin");
        } else {
          navigate("/room-main");
        }
      } else {
        toast.error("Login failed");
      }
    } catch (error) {
      toast.error("An error occurred. Please try again.");
    }
  }

  return (
    <LoginLayout>
      <div className="auth-page">
        <div className="max-w-screen-lg mx-auto">
          <div className="flex justify-between items-center py-12">
            <div className="w-[500px] h-auto">
              <img src={LoginImage} alt="Login" />
            </div>

            <div className="form-div">
              <form onSubmit={onLogin} className="auth-card mt-6 w-[357px]">
                <div className="mb-4">
                  <div>
                    <h1 className="auth-title text-2xl">Hi, Welcome Back!</h1>
                  </div>
                  <input
                    type="email"
                    name="email"
                    value={loginData.email}
                    onChange={handleChange}
                    placeholder='Enter Your Email'
                    className="w-full p-2 shadow-sm rounded mt-5 placeholder:text-gray-400"
                  />
                </div>
                <div className="passwordwrapper">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={loginData.password}
                    onChange={handleChange}
                    placeholder='Enter Your Password'
                    className="inputBox password-input mt-2"
                  />
                
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="password-toggle"
                  >
                    {showPassword ? (
                      // eye icon
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z" stroke="#000" strokeWidth="1.5" fill="none"/>
                        <circle cx="12" cy="12" r="3" stroke="#000" strokeWidth="1.5" fill="none"/>
                      </svg>
                    ) : (
                      // eye-off (crossed) icon
                      <svg
  className="w-5 h-5 text-gray-700"
  viewBox="0 0 24 24"
  fill="none"
  xmlns="http://www.w3.org/2000/svg"
>
  <path
    d="M17.94 17A10.94 10.94 0 0 1 12 19c-7 0-11-7-11-7 1.04-1.85 2.62-3.69 4.56-5.01"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
  />
  <path
    d="M9.53 9.53A3 3 0 0 1 14.47 14.47"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
  />
  <path
    d="M1 1L23 23"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
  />
</svg>

                    )}
                  </button>
                 
                </div>

                <button
                  type="submit"
                  className="w-full auth-button px-2 py-2 mt-4 rounded transition">
                  Log In
                </button>

                <div className='flex justify-center'>
                  <h1 className='auth-subtitle text-sm mt-4'>
                    Don't have an account?
                    <Link to='/signup'>
                      <span className='text-emerald-600 font-medium'> Signup</span>
                    </Link>
                  </h1>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </LoginLayout>
  );
};

export default LoginForm;
