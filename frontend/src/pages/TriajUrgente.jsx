import { useState, useEffect } from 'react';
import API from '../api/axios';
import Spinner from '../components/Spinner';
import Toast from '../components/Toast';
import { getUserRol } from '../api/auth';
import { useNavigate } from 'react-router-dom';

function TriajUrgente() {
    const [simptome, setSimptome] = useState('');
    const [sectii, setSectii] = useState([]);
    const [sugestie, setSugestie] = useState(null);
    const [loading, setLoading] = useState(false);
    const [loadingDate, setLoadingDate] = useState(true);
    const [toast, setToast] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        if (getUserRol() !== 'urgente') {
            navigate('/pacienti');
        }
    }, []);

    useEffect(() => {
        fetchSectii();
    }, []);

    const fetchSectii = async () => {
        try {
            const response = await API.get('/sectii/');
            setSectii(response.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoadingDate(false);
        }
    };

    const handleTriaj = async () => {
        if (!simptome.trim()) {
            setToast({ mesaj: 'Introduceți simptomele pacientului!', tip: 'eroare' });
            return;
        }
        setLoading(true);
        setSugestie(null);
        try {
            const response = await API.post('/triaj/', {
                simptome,
                sectii: sectii.map(s => s.nume)
            });
            setSugestie(response.data);
        } catch (err) {
            setToast({ mesaj: 'Eroare la procesarea triajului!', tip: 'eroare' });
        } finally {
            setLoading(false);
        }
    };

    const prioritateColor = (prioritate) => {
        if (prioritate === 'Urgent') return { bg: '#fce8e6', color: '#c5221f', border: '#c5221f' };
        if (prioritate === 'Normal') return { bg: '#fef7e0', color: '#b06000', border: '#b06000' };
        return { bg: '#e6f4ea', color: '#137333', border: '#137333' };
    };

    if (loadingDate) return <Spinner />;

    return (
        <div style={styles.container}>
            {toast && <Toast mesaj={toast.mesaj} tip={toast.tip} onClose={() => setToast(null)} />}

            <h2 style={styles.title}>Triaj Urgențe</h2>

            <div style={styles.card}>
                <h3 style={styles.cardTitle}>Descrieți simptomele pacientului</h3>
                <textarea
                    style={styles.textarea}
                    placeholder="Ex: Pacient în vârstă de 65 ani, durere puternică în piept, dificultăți de respirație, transpirații reci..."
                    value={simptome}
                    onChange={(e) => setSimptome(e.target.value)}
                    rows={5}
                />
                <button
                    style={styles.button}
                    onClick={handleTriaj}
                    disabled={loading}
                >
                    {loading ? 'Se analizează...' : ' Analizează și sugerează secție'}
                </button>
            </div>

            {loading && (
                <div style={styles.card}>
                    <Spinner />
                    <p style={{ textAlign: 'center', color: '#666', marginTop: '8px' }}>
                        AI-ul analizează simptomele...
                    </p>
                </div>
            )}

            {sugestie && !loading && (
                <div style={styles.card}>
                    <h3 style={styles.cardTitle}>Rezultat triaj</h3>

                    <div style={{
                        ...styles.prioritateBadge,
                        backgroundColor: prioritateColor(sugestie.prioritate).bg,
                        color: prioritateColor(sugestie.prioritate).color,
                        border: `2px solid ${prioritateColor(sugestie.prioritate).border}`,
                    }}>
                        Prioritate: <strong>{sugestie.prioritate}</strong>
                    </div>

                    <div style={styles.sugestieGrid}>
                        <div style={styles.sugestieCard}>
                            <span style={styles.sugestieLabel}>Secție recomandată</span>
                            <span style={styles.sugestieValoare}>{sugestie.sectie}</span>
                        </div>
                        <div style={styles.sugestieCard}>
                            <span style={styles.sugestieLabel}>Diagnostic preliminar</span>
                            <span style={styles.sugestieValoare}>{sugestie.diagnostic}</span>
                        </div>
                    </div>

                    <div style={styles.explicatie}>
                        <span style={styles.sugestieLabel}>Explicație</span>
                        <p style={styles.explicatieText}>{sugestie.explicatie}</p>
                    </div>

                    <p style={styles.disclaimer}>
                         Această sugestie este generată de AI și nu înlocuiește decizia medicului. Consultați personalul medical înainte de a lua orice decizie.
                    </p>
                </div>
            )}
        </div>
    );
}

const styles = {
    container: { padding: '24px', maxWidth: '800px', margin: '0 auto' },
    title: { color: 'white', marginBottom: '24px' },
    card: { backgroundColor: 'rgba(255,255,255,0.92)', borderRadius: '10px', padding: '24px', boxShadow: '0 4px 16px rgba(0,0,0,0.3)', marginBottom: '16px' },
    cardTitle: { color: '#333', marginBottom: '16px', fontSize: '16px', fontWeight: '500' },
    textarea: { width: '100%', padding: '12px', borderRadius: '6px', border: '1px solid #ddd', fontSize: '14px', boxSizing: 'border-box', resize: 'vertical', marginBottom: '16px', backgroundColor: 'white', fontFamily: 'inherit' },
    button: { width: '100%', padding: '12px', backgroundColor: '#ea4335', color: 'white', border: 'none', borderRadius: '6px', fontSize: '15px', cursor: 'pointer', fontWeight: '500' },
    prioritateBadge: { padding: '12px 20px', borderRadius: '8px', fontSize: '15px', marginBottom: '20px', textAlign: 'center' },
    sugestieGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' },
    sugestieCard: { backgroundColor: '#f8f9fa', borderRadius: '8px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '8px' },
    sugestieLabel: { fontSize: '12px', color: '#666', fontWeight: '500', textTransform: 'uppercase' },
    sugestieValoare: { fontSize: '16px', color: '#333', fontWeight: '500' },
    explicatie: { backgroundColor: '#f8f9fa', borderRadius: '8px', padding: '16px', marginBottom: '16px' },
    explicatieText: { fontSize: '14px', color: '#333', marginTop: '8px', lineHeight: '1.6' },
    disclaimer: { fontSize: '12px', color: '#666', backgroundColor: '#fef7e0', padding: '10px 14px', borderRadius: '6px', lineHeight: '1.5' },
};

export default TriajUrgente;