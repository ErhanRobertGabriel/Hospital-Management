import { useState, useEffect } from 'react';
import API from '../api/axios';
import Toast from '../components/Toast';

function AdaugaResurse() {
    const [sectii, setSectii] = useState([]);
    const [formSectie, setFormSectie] = useState({ nume: '', descriere: '', numar_paturi: '' });
    const [formPat, setFormPat] = useState({ sectie: '', numar: '' });
    const [errorSectie, setErrorSectie] = useState('');
    const [errorPat, setErrorPat] = useState('');
    const [toast, setToast] = useState(null);

    useEffect(() => {
        fetchSectii();
    }, []);

    const fetchSectii = async () => {
        try {
            const response = await API.get('/sectii/');
            setSectii(response.data);
        } catch (err) {
            console.error(err);
        }
    };

    const handleSectieSubmit = async (e) => {
        e.preventDefault();
        try {
            await API.post('/sectii/', formSectie);
            setFormSectie({ nume: '', descriere: '', numar_paturi: '' });
            setErrorSectie('');
            setToast({ mesaj: 'Secția a fost adăugată cu succes!', tip: 'succes' });
            fetchSectii();
        } catch (err) {
            setErrorSectie('Eroare la salvare. Verificați datele.');
        }
    };

    const handlePatSubmit = async (e) => {
        e.preventDefault();
        try {
            await API.post('/paturi/', { ...formPat, status: 'liber' });
            setFormPat({ sectie: '', numar: '' });
            setErrorPat('');
            setToast({ mesaj: 'Patul a fost adăugat cu succes!', tip: 'succes' });
        } catch (err) {
            setErrorPat('Eroare la salvare. Verificați datele.');
        }
    };

    return (
        <div style={styles.container}>
            {toast && <Toast mesaj={toast.mesaj} tip={toast.tip} onClose={() => setToast(null)} />}
            <h2 style={styles.title}>Adaugă Secții și Paturi</h2>

            <div style={styles.grid}>
                <div style={styles.card}>
                    <h3 style={styles.cardTitle}>Adaugă Secție nouă</h3>
                    {errorSectie && <p style={styles.error}>{errorSectie}</p>}
                    <form onSubmit={handleSectieSubmit}>
                        <div style={styles.inputGroup}>
                            <label style={styles.label}>Nume secție *</label>
                            <input
                                style={styles.input}
                                value={formSectie.nume}
                                onChange={(e) => setFormSectie({ ...formSectie, nume: e.target.value })}
                                required
                            />
                        </div>
                        <div style={styles.inputGroup}>
                            <label style={styles.label}>Descriere</label>
                            <textarea
                                style={styles.textarea}
                                value={formSectie.descriere}
                                onChange={(e) => setFormSectie({ ...formSectie, descriere: e.target.value })}
                                rows={3}
                            />
                        </div>
                        <div style={styles.inputGroup}>
                            <label style={styles.label}>Număr paturi</label>
                            <input
                                style={styles.input}
                                type="number"
                                value={formSectie.numar_paturi}
                                onChange={(e) => setFormSectie({ ...formSectie, numar_paturi: e.target.value })}
                            />
                        </div>
                        <button style={styles.button} type="submit">Salvează secție</button>
                    </form>
                </div>

                <div style={styles.card}>
                    <h3 style={styles.cardTitle}>Adaugă Pat nou</h3>
                    {errorPat && <p style={styles.error}>{errorPat}</p>}
                    <form onSubmit={handlePatSubmit}>
                        <div style={styles.inputGroup}>
                            <label style={styles.label}>Secție *</label>
                            <select
                                style={styles.input}
                                value={formPat.sectie}
                                onChange={(e) => setFormPat({ ...formPat, sectie: e.target.value })}
                                required
                            >
                                <option value="">-- Selectează secție --</option>
                                {sectii.map(s => (
                                    <option key={s.id} value={s.id}>{s.nume}</option>
                                ))}
                            </select>
                        </div>
                        <div style={styles.inputGroup}>
                            <label style={styles.label}>Număr pat *</label>
                            <input
                                style={styles.input}
                                value={formPat.numar}
                                onChange={(e) => setFormPat({ ...formPat, numar: e.target.value })}
                                placeholder="ex: 1, 2A, 3B"
                                required
                            />
                        </div>
                        <button style={styles.button} type="submit">Salvează pat</button>
                    </form>
                </div>
            </div>
        </div>
    );
}

const styles = {
    container: { padding: '24px', maxWidth: '1100px', margin: '0 auto' },
    title: { color: 'white', marginBottom: '24px' },
    grid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' },
    card: { backgroundColor: 'rgba(255,255,255,0.92)', borderRadius: '10px', padding: '24px', boxShadow: '0 4px 16px rgba(0,0,0,0.3)' },
    cardTitle: { color: '#333', marginBottom: '20px' },
    inputGroup: { marginBottom: '16px' },
    label: { display: 'block', marginBottom: '6px', fontSize: '14px', color: '#333', fontWeight: '500' },
    input: { width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ddd', fontSize: '14px', boxSizing: 'border-box', backgroundColor: 'white' },
    textarea: { width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ddd', fontSize: '14px', boxSizing: 'border-box', resize: 'vertical', backgroundColor: 'white' },
    button: { width: '100%', padding: '12px', backgroundColor: '#1a73e8', color: 'white', border: 'none', borderRadius: '6px', fontSize: '14px', cursor: 'pointer', marginTop: '8px' },
    error: { color: '#c5221f', marginBottom: '12px', fontSize: '14px' },
};

export default AdaugaResurse;