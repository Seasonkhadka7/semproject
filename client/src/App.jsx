import LandingPage from "./components/LandingPage";
import LoginForm from "./login/LoginForm";
import SignupForm from "./login/SignupForm";
import { Route, Routes } from "react-router-dom";
import './App.css';
import RoomHomePage from "./pages/RoomHomePage";
import Admin from "./pages/Admin";
import EditUser from "./pages/EditUser";
import AddUser from "./pages/AddUser";
function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/signup" element={<SignupForm />} />
      <Route path="/login" element={<LoginForm />} />
      <Route path="/room-main" element={<RoomHomePage/>}/>
      <Route path="/admin" element={<Admin/>} />
      <Route path="/admin/edit/:userId" element={<EditUser/>} />
      <Route path="/admin/add" element={<AddUser/>} />
    </Routes>
  )
}

export default App