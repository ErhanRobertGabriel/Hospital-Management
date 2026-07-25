import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import API from '../api/axios';
import Spinner from '../components/Spinner';

function EditeazaPacient() {
    const { id } = useParams();
    const navigate = useNavigate();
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
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchPacient();
    }, []);

    const fetchPacient = async () => {
        try {
            const response = await API.get(`/pacienti/${id}/`);
            setFormData(response.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await API.put(`/pacienti/${id}/`, formData);
            navigate(`/pacienti/${id}`);
        } catch (err) {
            setError('Eroare la salvare. Verificați datele introduse.');
        }
    };

    if (loading) return <Spinner />;

    return (
        <div style={styles.container}>
            <div style={styles.card}>
                <h2 style={styles.title}>Editează Pacient</h2>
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
                            <input style={styles.input} name="telefon" value={formData.telefon || ''} onChange={handleChange} />
                        </div>
                        <div style={styles.inputGroup}>
                            <label style={styles.label}>Email</label>
                            <input style={styles.input} type="email" name="email" value={formData.email || ''} onChange={handleChange} />
                        </div>
                        <div style={styles.inputGroup}>
                            <label style={styles.label}>Adresă</label>
                            <input style={styles.input} name="adresa" value={formData.adresa || ''} onChange={handleChange} />
                        </div>
                    </div>
                    <div style={styles.buttons}>
                        <button type="button" style={styles.cancelButton} onClick={() => navigate(`/pacienti/${id}`)}>Anulează</button>
                        <button type="submit" style={styles.submitButton}>Salvează modificările</button>
                    </div>
                </form>
            </div>
        </div>
    );
}

const styles = {
    container: { padding: '24px', maxWidth: '800px', margin: '0 auto' },
    card: { backgroundColor: 'rgba(255,255,255,0.92)', borderRadius: '10px', padding: '24px', boxShadow: '0 4px 16px rgba(0,0,0,0.3)' },
    title: { color: '#1a73e8', marginBottom: '24px' },
    grid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' },
    inputGroup: { display: 'flex', flexDirection: 'column', gap: '6px' },
    label: { fontSize: '14px', color: '#333', fontWeight: '500' },
    input: { padding: '10px', borderRadius: '6px', border: '1px solid #ddd', fontSize: '14px', backgroundColor: 'white' },
    buttons: { display: 'flex', gap: '12px' },
    cancelButton: { flex: 1, padding: '12px', backgroundColor: 'white', color: '#333', border: '1px solid #ddd', borderRadius: '6px', fontSize: '14px', cursor: 'pointer' },
    submitButton: { flex: 1, padding: '12px', backgroundColor: '#1a73e8', color: 'white', border: 'none', borderRadius: '6px', fontSize: '14px', cursor: 'pointer' },
    error: { color: '#c5221f', marginBottom: '16px' },
};

export default EditeazaPacient;