import Footer from "../Footer";
import Nav from "../Header";

function RoomLayout({ children }) {
    return (
        <>
            <div className="bg-customeWhite">
                <Nav />
                {children}
            </div>
        </>
    )

}
export default RoomLayout;