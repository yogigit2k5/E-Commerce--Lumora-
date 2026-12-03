import { useEffect, useState } from "react";

import {
    getAdminCustomers
} from "../../services/adminApi";

function AdminCustomers() {

    const [customers, setCustomers] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {

        let active = true;

        getAdminCustomers()
            .then(data => {
                if (active) {
                    setCustomers(data.customers);
                }
            })
            .catch(() => {
                if (active) {
                    setError("Unable to load customers");
                }
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };

    }, []);

    const filtered = customers.filter(customer =>

        `${customer.name} ${customer.email}`
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    return (
        <>
            <div className="admin-heading">

                <h1>Customers</h1>

                <p>
                    {customers.length} registered customers.
                </p>

            </div>

            {error && <div className="auth-error">{error}</div>}

            <section className="admin-panel">

                <input
                    className="admin-search"
                    placeholder="Search by name or email..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                />

                <div className="admin-table-wrap">

                    <table className="admin-table">

                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Phone</th>
                                <th>City</th>
                                <th>Registered</th>
                            </tr>
                        </thead>

                        <tbody>

                            {filtered.map(customer => (

                                <tr key={customer._id}>

                                    <td>{customer.name}</td>
                                    <td>{customer.email}</td>
                                    <td>{customer.phone || "Not provided"}</td>
                                    <td>
                                        {customer.address?.city || "Not provided"}
                                    </td>
                                    <td>
                                        {new Date(customer.createdAt)
                                            .toLocaleDateString("en-IN")}
                                    </td>

                                </tr>

                            ))}

                        </tbody>

                    </table>

                </div>

                {loading && <p>Loading customers...</p>}

                {!loading && filtered.length === 0 && (
                    <p>No customers found.</p>
                )}

            </section>
        </>
    );
}

export default AdminCustomers;