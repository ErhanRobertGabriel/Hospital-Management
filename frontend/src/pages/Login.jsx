import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function Login() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        try {
            const response = await axios.post('http://127.0.0.1:8000/api/token/', {
                username,
                password,
            });
            localStorage.setItem('access_token', response.data.access);
            localStorage.setItem('refresh_token', response.data.refresh);
            navigate('/pacienti');
        } catch (err) {
            setError('Username sau parolă incorecte!');
        }
    };

    return (
        <div style={styles.container}>
            <div style={styles.card}>
                <h2 style={styles.title}>Hospital Management</h2>
                <p style={styles.subtitle}>Autentificare</p>
                {error && <p style={styles.error}>{error}</p>}
                <form onSubmit={handleLogin}>
                    <div style={styles.inputGroup}>
                        <label style={styles.label}>Username</label>
                        <input
                            style={styles.input}
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            placeholder="Introduceți username"
                            required
                        />
                    </div>
                    <div style={styles.inputGroup}>
                        <label style={styles.label}>Parolă</label>
                        <input
                            style={styles.input}
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Introduceți parola"
                            required
                        />
                    </div>
                    <button style={styles.button} type="submit">
                        Autentificare
                    </button>
                </form>
            </div>
        </div>
    );
}

const styles = {
    container: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        width: '100%',
        margin: 0,
        padding: 0,
        backgroundImage: 'linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.5)), url(/hospital.jpg)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        paddingBottom: '80px',
    },
    card: {
        backgroundColor: 'rgba(10, 40, 80, 0.75)',
        padding: '40px',
        borderRadius: '10px',
        boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
        width: '380px',
        backdropFilter: 'blur(8px)',
    },
    title: {
        textAlign: 'center',
        color: 'white',
        marginBottom: '8px',
        fontSize: '24px',
        fontWeight: '600',
    },
    subtitle: {
        textAlign: 'center',
        color: 'rgba(255,255,255,0.7)',
        marginBottom: '24px',
    },
    inputGroup: {
        marginBottom: '16px',
    },
    label: {
        display: 'block',
        marginBottom: '6px',
        color: 'rgba(255,255,255,0.85)',
        fontSize: '14px',
    },
    input: {
        width: '100%',
        padding: '10px',
        borderRadius: '6px',
        border: '1px solid rgba(255,255,255,0.3)',
        fontSize: '14px',
        boxSizing: 'border-box',
        backgroundColor: 'rgba(255,255,255,0.15)',
        color: 'white',
        outline: 'none',
    },
    button: {
        width: '100%',
        padding: '12px',
        backgroundColor: '#1a73e8',
        color: 'white',
        border: 'none',
        borderRadius: '6px',
        fontSize: '16px',
        cursor: 'pointer',
        marginTop: '8px',
    },
    error: {
        color: 'red',
        textAlign: 'center',
        marginBottom: '16px',
    },
};

export default Login;