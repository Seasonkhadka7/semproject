import React from "react";
import logo from '../assets/logo.jpeg'
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";


function Nav() {
    const { isLoggedIn, data } = useSelector((state) => state?.auth)
    return (
        <div className="flex justify-between px-4 items-center bg-customeWhite">
            <Link to="/">
                <div className="logo cursor-pointer">
                    <img width={100} src={logo} alt="Logo" />
                </div>
            </Link>
                <div className="flex gap-1">
                    <Link to='/signup'>
                        <button
                            className="bg-emerald-600 hover:bg-emerald-700 text-white px-2 py-0.5 rounded transition">
                            Signup
                        </button>
                    </Link>
                    <Link to='/login'>
                        <button
                            className="bg-emerald-600 hover:bg-emerald-700 text-white px-2 py-0.5 rounded transition">
                            Login
                        </button>
                    </Link>
                </div>
            
        </div>
    )
}

export default Nav;