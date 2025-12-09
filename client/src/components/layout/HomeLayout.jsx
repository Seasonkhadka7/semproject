import Footer from "../Footer";
import Nav from "../Header";


function HomeLayout({ children }) {
    return (
        <>
            <div className="bg-customeWhite">
            <Nav />
            {children}
            <Footer />
            </div>
        </>
    )

}

export default HomeLayout;