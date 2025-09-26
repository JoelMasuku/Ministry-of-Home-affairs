import  { useState } from 'react'
import axios from 'axios';
import 'bootstrap/dist/css/bootstrap.min.css';
import { useEffect } from 'react';

const Applications= () => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await axios.get('http://127.0.0.1:8000/customer/nation-ID/');
                setData(response.data);
                
                
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    if (loading) {
        return <div className="text-center">Loading...</div>;
    }

    if (error) {
        return <div className="alert alert-danger">Error: {error}</div>;
    }

    return (
        <div className="container mt-5">
            <div className="text-center mb-5">
                <h1 className="display-4 fw-bold text-primary">🆔 National ID Details</h1>
                <p className="text-muted">Track your application and collection status</p>
            </div>
            <div className="row">
                {data && data.map((item) => {
                    const qrUrl = item.qrUrl;
                    console.log(item.qr_code)
                    console.log(qrUrl);
                    
                    return (
                        <div className="col-md-6 col-lg-4 mb-4" key={item.id}>
                            <div className="card h-100 border-0 shadow-lg">
                                <div className="card-header bg-primary text-white text-center">
                                    <h5 className="mb-0">{item.first_name} {item.second_name}</h5>
                                </div>
                                <div className="card-body">
                                    <p><strong>Status:</strong> <span className="text-success">{item.status}</span></p>
                                    <p><strong>Collection Branch:</strong> <span className="text-dark">{item.collection_branch}</span></p>
                                    <p><strong>QR Code:</strong></p>
                                    <div className="text-center">
                                        <img
                                            src={qrUrl}
                                            alt="QR Code"
                                            className="img-fluid border rounded"
                                            style={{ maxHeight: '150px' }}
                                        />
                                    </div>
                                </div>
                                <div className="card-footer text-muted text-center small">
                                    ID: {item.id}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
    
    

};

export default Applications







