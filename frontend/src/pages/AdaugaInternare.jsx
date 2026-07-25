import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';
import Toast from '../components/Toast';
import { getUserRol } from '../api/auth';

function AdaugaInternare() {
    const navigate = useNavigate();
    const [toast, setToast] = useState(null);
    const [pacienti, setPacienti] = useState([]);
    const [sectii, setSectii] = useState([]);
    const [paturi, setPaturi] = useState([]);
    const [paturiLibere, setPaturiLibere] = useState([]);
    const [formData, setFormData] = useState({
        pacient: '',
        sectie: '',
        pat: '',
        diagnostic: '',
        observatii: '',
    });
    const [error, setError] = useState('');

    useEffect(() => {
        if (getUserRol() === 'admin' || getUserRol() === 'medical') {
            navigate('/internari');
        }
    }, []);

    useEffect(() => {
        fetchDate();
    }, []);

    const fetchDate = async () => {
        try {
            const [pacientiRes, sectiiRes, paturiRes] = await Promise.all([
                API.get('/pacienti/'),
                API.get('/sectii/'),
                API.get('/paturi/'),
            ]);
            setPacienti(pacientiRes.data);
            setSectii(sectiiRes.data);
            setPaturi(paturiRes.data);
        } catch (err) {
            console.error(err);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });

        if (name === 'sectie') {
            const libere = paturi
                .filter(p => p.sectie === parseInt(value) && p.status === 'liber')
                .sort((a, b) => {
                    const numA = parseInt(a.numar) || a.numar;
                    const numB = parseInt(b.numar) || b.numar;
                    if (typeof numA === 'number' && typeof numB === 'number') return numA - numB;
                    return a.numar.localeCompare(b.numar);
                });
            setPaturiLibere(libere);
            setFormData(prev => ({ ...prev, sectie: value, pat: '' }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await API.post('/internari/', formData);
            setToast({ mesaj: 'Internarea a fost salvată cu succes!', tip: 'succes' });
            setTimeout(() => navigate('/internari'), 2000);
        } catch (err) {
            setError(
                err.response?.data?.pacient?.[0] ||
                err.response?.data?.pat?.[0] ||
                'Eroare la salvare. Verificați datele.'
            );
        }
    };

    return (
        <div style={styles.container}>
            {toast && <Toast mesaj={toast.mesaj} tip={toast.tip} onClose={() => setToast(null)} />}
            <div style={styles.card}>
                <h2 style={styles.title}>Adaugă Internare</h2>
                {error && <p style={styles.error}>{error}</p>}
                <form onSubmit={handleSubmit}>
                    <div style={styles.inputGroup}>
                        <label style={styles.label}>Pacient *</label>
                        <select style={styles.input} name="pacient" value={formData.pacient} onChange={handleChange} required>
                            <option value="">-- Selectează pacient --</option>
                            {pacienti.map(p => (
                                <option key={p.id} value={p.id}>{p.nume} {p.prenume} ({p.CNP})</option>
                            ))}
                        </select>
                    </div>
                    <div style={styles.inputGroup}>
                        <label style={styles.label}>Secție *</label>
                        <select style={styles.input} name="sectie" value={formData.sectie} onChange={handleChange} required>
                            <option value="">-- Selectează secție --</option>
                            {sectii.map(s => (
                                <option key={s.id} value={s.id}>{s.nume}</option>
                            ))}
                        </select>
                    </div>
                    <div style={styles.inputGroup}>
                        <label style={styles.label}>Pat *</label>
                        <select style={styles.input} name="pat" value={formData.pat} onChange={handleChange} required disabled={!formData.sectie}>
                            <option value="">-- Selectează pat liber --</option>
                            {paturiLibere.map(p => (
                                <option key={p.id} value={p.id}>Pat {p.numar}</option>
                            ))}
                        </select>
                    </div>
                    <div style={styles.inputGroup}>
                        <label style={styles.label}>Diagnostic</label>
                        <textarea style={styles.textarea} name="diagnostic" value={formData.diagnostic} onChange={handleChange} rows={3} />
                    </div>
                    <div style={styles.inputGroup}>
                        <label style={styles.label}>Observații</label>
                        <textarea style={styles.textarea} name="observatii" value={formData.observatii} onChange={handleChange} rows={3} />
                    </div>
                    <div style={styles.buttons}>
                        <button type="button" style={styles.cancelButton} onClick={() => navigate('/pacienti')}>Anulează</button>
                        <button type="submit" style={styles.submitButton}>Salvează internare</button>
                    </div>
                </form>
            </div>
        </div>
    );
}

const styles = {
    container: { padding: '24px', maxWidth: '600px', margin: '0 auto' },
    card: { backgroundColor: 'rgba(255,255,255,0.92)', borderRadius: '10px', padding: '24px', boxShadow: '0 4px 16px rgba(0,0,0,0.3)' },
    title: { color: '#1a73e8', marginBottom: '24px' },
    inputGroup: { marginBottom: '16px' },
    label: { display: 'block', marginBottom: '6px', fontSize: '14px', color: '#333', fontWeight: '500' },
    input: { width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ddd', fontSize: '14px', boxSizing: 'border-box', backgroundColor: 'white' },
    textarea: { width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ddd', fontSize: '14px', boxSizing: 'border-box', resize: 'vertical', backgroundColor: 'white' },
    buttons: { display: 'flex', gap: '12px', marginTop: '24px' },
    cancelButton: { flex: 1, padding: '12px', backgroundColor: 'white', color: '#333', border: '1px solid #ddd', borderRadius: '6px', fontSize: '14px', cursor: 'pointer' },
    submitButton: { flex: 1, padding: '12px', backgroundColor: '#1a73e8', color: 'white', border: 'none', borderRadius: '6px', fontSize: '14px', cursor: 'pointer' },
    error: { color: '#c5221f', marginBottom: '16px' },
};

export default AdaugaInternare;