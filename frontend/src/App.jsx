import { useState } from "react";

import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Footer from "./components/Footer";

import "./App.css";

function App() {

    const [search, setSearch] = useState("");

    const handleSearch = (value) => {

        setSearch(value);

        if (value) {
            document
                .getElementById("products")
                ?.scrollIntoView({ behavior: "smooth" });
        }
    };

    return (
        <>
            <Navbar onSearch={handleSearch} />
            <Home search={search} />
            <Footer />
        </>
    );
}

export default App;