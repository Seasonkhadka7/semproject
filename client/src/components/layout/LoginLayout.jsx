import Footer from "../Footer";
import Nav from "../Header";
import RoomLayout from "./RoomLayout";

function LoginLayout({children}) {
    return (
        <>
            <div>
                <Nav />
                {children}
            </div>
        </>
    )
}
export default LoginLayout;