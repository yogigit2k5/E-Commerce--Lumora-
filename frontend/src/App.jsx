import { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";

function App() {
    const [status, setStatus] = useState(null);
    const [error, setError] = useState(false);

    useEffect(() => {
        axios
            .get(`$DIL3/api/health`)
            .then((response) => {
                setStatus(response.data);
            })
            .catch(() => {
                setError(true);
            });
    }, []);

    return (
        <main className="container">
            <div className="setup-card">
                <span className="tag">
                    MERN E-COMMERCE PLATFORM
                </span>

                <h1>LUMORA</h1>

                <p>Beauty. Confidence. You.</p>

                <div className="status-box">
                    <h2>System Status</h2>

                    <p>Frontend: Running</p>

                    {error ? (
                        <p className="error">
                            Unable to connect to the backend
                        </p>
                    ) : status ? (
                        <>
                            <p>Backend: Connected</p>
                            <p>MongoDB: {status.database}</p>

                            <div className="success">
                                Phase 1 Completed Successfully!
                            </div>
                        </>
                    ) : (
                        <p>Connecting to server...</p>
                    )}
                </div>
            </div>
        </main>
    );
}

export default App;