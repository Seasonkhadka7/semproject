import React from "react";
import front from '../assets/front.png'
import HomeLayout from "./layout/HomeLayout";
import { Link } from "react-router-dom";


export default function LandingPage() {
    return (
        <HomeLayout>
            <div className="grid grid-cols-2 bg-customeWhite pb-20 gap-2">
                <div className="mt-12 px-6">
                    <h1 className="text-customBlue text-3xl font-bold">Welcome To Real-Time Collaborative LiveSketch
                        Workspace</h1>
                    <h4 className="mt-6">LiveSketch helps in Collaborative project and different users collaborate in real-time.</h4>

                    <div className="flex gap-2 mt-6">
                        <Link to="/login"><button className="bg-emerald-600 hover:bg-emerald-700 text-white px-2 py-0.5 rounded transition">Create Meeting</button></Link>
                        <Link to="/login"><button className="bg-emerald-600 hover:bg-emerald-700 text-white px-2 py-0.5 rounded transition">Join Meeting</button></Link>
                       
                    </div>

                </div>
                <div className="ml-6">
                    <img width={400} src={front} alt="" className="rounded-lg shadow-lg" />
                </div>
            </div>
        </HomeLayout>
    )
}
