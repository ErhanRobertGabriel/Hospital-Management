import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';
import Toast from '../components/Toast';
import { getUserRol } from '../api/auth';

function AdaugaPacient() {
    const navigate = useNavigate();
    const [toast, setToast] = useState(null);
    useEffect(() => {
        if (getUserRol() === 'admin' || getUserRol() === 'medical') {
            navigate('/pacienti');
        }
    }, []);
    const [formData, setFormData] = useState({
        CNP: '',
        nume: '',
        prenume: '',
        data_nasterii: '',
        sex: 'M',
        telefon: '',
        email: '',
        adresa: '',
    });
    const [error, setError] = useState('');

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await API.post('/pacienti/', formData);
            setToast({ mesaj: 'Pacientul a fost adăugat cu succes!', tip: 'succes' });
            setTimeout(() => navigate('/pacienti'), 2000);
        } catch (err) {
            setError('Eroare la salvare. Verificați datele introduse.');
        }
    };

    return (
        <div style={styles.container}>
            {toast && <Toast mesaj={toast.mesaj} tip={toast.tip} onClose={() => setToast(null)} />}
            <div style={styles.card}>
                <div style={styles.header}>
                    <button style={styles.backButton} onClick={() => navigate('/pacienti')}>
                        Înapoi
                    </button>
                    <h2 style={styles.title}>Adaugă Pacient</h2>
                </div>
                {error && <p style={styles.error}>{error}</p>}
                <form onSubmit={handleSubmit}>
                    <div style={styles.grid}>
                        <div style={styles.inputGroup}>
                            <label style={styles.label}>CNP *</label>
                            <input style={styles.input} name="CNP" value={formData.CNP} onChange={handleChange} required maxLength={13} />
                        </div>
                        <div style={styles.inputGroup}>
                            <label style={styles.label}>Sex *</label>
                            <select style={styles.input} name="sex" value={formData.sex} onChange={handleChange}>
                                <option value="M">Masculin</option>
                                <option value="F">Feminin</option>
                            </select>
                        </div>
                        <div style={styles.inputGroup}>
                            <label style={styles.label}>Nume *</label>
                            <input style={styles.input} name="nume" value={formData.nume} onChange={handleChange} required />
                        </div>
                        <div style={styles.inputGroup}>
                            <label style={styles.label}>Prenume *</label>
                            <input style={styles.input} name="prenume" value={formData.prenume} onChange={handleChange} required />
                        </div>
                        <div style={styles.inputGroup}>
                            <label style={styles.label}>Data nașterii *</label>
                            <input style={styles.input} type="date" name="data_nasterii" value={formData.data_nasterii} onChange={handleChange} required />
                        </div>
                        <div style={styles.inputGroup}>
                            <label style={styles.label}>Telefon</label>
                            <input style={styles.input} name="telefon" value={formData.telefon} onChange={handleChange} />
                        </div>
                        <div style={styles.inputGroup}>
                            <label style={styles.label}>Email</label>
                            <input style={styles.input} type="email" name="email" value={formData.email} onChange={handleChange} />
                        </div>
                        <div style={styles.inputGroup}>
                            <label style={styles.label}>Adresă</label>
                            <input style={styles.input} name="adresa" value={formData.adresa} onChange={handleChange} />
                        </div>
                    </div>
                    <button style={styles.button} type="submit">Salvează pacient</button>
                </form>
            </div>
        </div>
    );
}

const styles = {
    container: { padding: '24px', maxWidth: '800px', margin: '0 auto' },
    card: { backgroundColor: 'rgba(255,255,255,0.92)', borderRadius: '10px', padding: '24px', boxShadow: '0 4px 16px rgba(0,0,0,0.3)' },
    header: { display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' },
    title: { color: '#1a73e8', margin: 0 },
    backButton: { padding: '8px 16px', backgroundColor: 'white', color: '#333', border: '1px solid #ddd', borderRadius: '6px', cursor: 'pointer', fontSize: '14px' },
    grid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' },
    inputGroup: { display: 'flex', flexDirection: 'column', gap: '6px' },
    label: { fontSize: '14px', color: '#333', fontWeight: '500' },
    input: { padding: '10px', borderRadius: '6px', border: '1px solid #ddd', fontSize: '14px', backgroundColor: 'white' },
    button: { width: '100%', padding: '12px', backgroundColor: '#1a73e8', color: 'white', border: 'none', borderRadius: '6px', fontSize: '16px', cursor: 'pointer' },
    error: { color: '#c5221f', marginBottom: '16px' },
};

export default AdaugaPacient;