import { useState } from 'react';
import '../styles/components.css';

const ImageCountSelector = ({ onNext }) => {
    const [count, setCount] = useState('');
    const [error, setError] = useState('');

    const handleChange = (e) => {
        const value = e.target.value;
        setCount(value);

        // Immediate validation
        if (value === '') {
            setError('');
        } else {
            const num = parseInt(value, 10);
            if (isNaN(num) || num < 1 || num > 50) {
                setError('Please enter a number between 1 and 50');
            } else {
                setError('');
            }
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const num = parseInt(count, 10);
        if (!isNaN(num) && num >= 1 && num <= 50) {
            onNext(num);
        } else {
            setError('Please enter a valid number between 1 and 50');
        }
    };

    return (
        <div className="card">
            <div className="header">
                <h1>PNG to PDF Converter</h1>
                <p>Convert your PNG images into a single PDF document instantly.</p>
            </div>

            <form onSubmit={handleSubmit} className="input-group">
                <label htmlFor="image-count" className="input-label">
                    How many images do you want to upload?
                </label>

                <input
                    id="image-count"
                    type="number"
                    min="1"
                    max="50"
                    value={count}
                    onChange={handleChange}
                    className="input-field"
                    placeholder="Enter number (1-50)"
                    autoFocus
                />

                {error && <div className="error-msg">{error}</div>}

                <button
                    type="submit"
                    className="btn btn-primary"
                    style={{ marginTop: '1rem' }}
                    disabled={!!error || !count}
                >
                    Next Step
                </button>
            </form>

            <div style={{ marginTop: '2rem', textAlign: 'center', color: 'var(--secondary-color)', fontSize: '0.9rem' }}>
                <p>✓ No Sign-up Required &nbsp; ✓ 100% Free &nbsp; ✓ Private & Secure</p>
                <p style={{ fontSize: '0.7rem', opacity: 0.5, marginTop: '0.5rem' }}>v1.1 - Dynamic Sizing</p>
            </div>
        </div>
    );
};

export default ImageCountSelector;
