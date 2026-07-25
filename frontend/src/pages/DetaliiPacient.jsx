import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import API from '../api/axios';
import { isRegistratura, isMedicalOnly, isRegistraturaOnly, getUserRol } from '../api/auth';
import Spinner from '../components/Spinner';

function DetaliiPacient() {
    const { id } = useParams();
    const [pacient, setPacient] = useState(null);
    const [internari, setInternari] = useState([]);
    const [loading, setLoading] = useState(true);
    const [confirmId, setConfirmId] = useState(null);
    const [editDiagnostic, setEditDiagnostic] = useState(null);
    const [diagnostic, setDiagnostic] = useState('');
    const [observatii, setObservatii] = useState('');
    const [showRezumat, setShowRezumat] = useState(false);
    const [rezumat, setRezumat] = useState('');
    const [loadingRezumat, setLoadingRezumat] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        fetchDate();
    }, []);

    const fetchDate = async () => {
        try {
            const [pacientRes, internariRes] = await Promise.all([
                API.get(`/pacienti/${id}/`),
                API.get(`/internari/`)
            ]);
            setPacient(pacientRes.data);
            setInternari(internariRes.data.filter(i => i.pacient === parseInt(id)));
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleExternare = async () => {
        try {
            await API.post(`/internari/${confirmId}/externeaza/`);
            setConfirmId(null);
            fetchDate();
        } catch (err) {
            alert('Eroare la externare!');
        }
    };

    const handleSalvDiagnostic = async () => {
        try {
            await API.patch(`/internari/${editDiagnostic}/`, { diagnostic, observatii });
            setEditDiagnostic(null);
            fetchDate();
        } catch (err) {
            alert('Eroare la salvare!');
        }
    };

    const handleRezumat = async () => {
        setShowRezumat(true);
        setLoadingRezumat(true);
        setRezumat('');
        try {
            const response = await API.post('/rezumat-medical/', { pacient_id: id });
            setRezumat(response.data.rezumat);
        } catch (err) {
            setRezumat('Eroare la generarea rezumatului.');
        } finally {
            setLoadingRezumat(false);
        }
    };

    const areRezumat = () => {
        const rol = getUserRol();
        return rol === 'registratura' || rol === 'medical';
    };

    if (loading) return <Spinner />;
    if (!pacient) return <p style={{ textAlign: 'center', padding: '24px' }}>Pacient negăsit.</p>;

    return (
        <div style={styles.container}>
            {confirmId && (
                <div style={styles.overlay}>
                    <div style={styles.modal}>
                        <h3 style={styles.modalTitle}>Confirmare externare</h3>
                        <p style={styles.modalText}>Ești sigur că vrei să externezi acest pacient?</p>
                        <div style={styles.modalButtons}>
                            <button style={styles.cancelBtn} onClick={() => setConfirmId(null)}>Anulează</button>
                            <button style={styles.confirmBtn} onClick={handleExternare}>Da, externează</button>
                        </div>
                    </div>
                </div>
            )}

            {editDiagnostic && (
                <div style={styles.overlay}>
                    <div style={styles.modal}>
                        <h3 style={styles.modalTitle}>Editează diagnostic</h3>
                        <div style={{ marginBottom: '16px' }}>
                            <label style={{ display: 'block', marginBottom: '6px', fontSize: '14px', color: '#333' }}>Diagnostic</label>
                            <textarea
                                style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ddd', fontSize: '14px', boxSizing: 'border-box', resize: 'vertical' }}
                                rows={3}
                                value={diagnostic}
                                onChange={(e) => setDiagnostic(e.target.value)}
                            />
                        </div>
                        <div style={{ marginBottom: '16px' }}>
                            <label style={{ display: 'block', marginBottom: '6px', fontSize: '14px', color: '#333' }}>Observații</label>
                            <textarea
                                style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ddd', fontSize: '14px', boxSizing: 'border-box', resize: 'vertical' }}
                                rows={3}
                                value={observatii}
                                onChange={(e) => setObservatii(e.target.value)}
                            />
                        </div>
                        <div style={styles.modalButtons}>
                            <button style={styles.cancelBtn} onClick={() => setEditDiagnostic(null)}>Anulează</button>
                            <button style={{ ...styles.cancelBtn, color: '#c5221f' }} onClick={() => { setDiagnostic(''); setObservatii(''); }}>Șterge tot</button>
                            <button style={{ ...styles.confirmBtn, backgroundColor: '#1a73e8' }} onClick={handleSalvDiagnostic}>Salvează</button>
                        </div>
                    </div>
                </div>
            )}

            {showRezumat && (
                <div style={styles.overlay}>
                    <div style={{ ...styles.modal, maxWidth: '600px' }}>
                        <h3 style={styles.modalTitle}>Rezumat medical</h3>
                        {loadingRezumat ? (
                            <div style={{ textAlign: 'center', padding: '24px' }}>
                                <Spinner />
                                <p style={{ color: '#666', marginTop: '8px' }}>Se generează rezumatul...</p>
                            </div>
                        ) : (
                            <div style={styles.rezumatBox}>
                                <p style={styles.rezumatText}>{rezumat}</p>
                            </div>
                        )}
                        <div style={{ ...styles.modalButtons, marginTop: '16px' }}>
                            <button style={styles.cancelBtn} onClick={() => { setShowRezumat(false); setRezumat(''); }}>
                                Închide
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <div style={styles.card}>
                <h2 style={styles.title}>{pacient.nume} {pacient.prenume}</h2>
                <div style={{ display: 'flex', gap: '10px', marginBottom: '16px' }}>
                    {isRegistraturaOnly() && (
                        <button style={styles.editPacientButton} onClick={() => navigate(`/pacienti/${id}/editeaza`)}>
                            Editează date pacient
                        </button>
                    )}
                    {areRezumat() && internari.length > 0 && (
                        <button style={styles.rezumatButton} onClick={handleRezumat}>
                            Generează rezumat medical
                        </button>
                    )}
                </div>
                <div style={styles.grid}>
                    <div style={styles.field}><span style={styles.label}>CNP</span><span>{pacient.CNP}</span></div>
                    <div style={styles.field}><span style={styles.label}>Sex</span><span>{pacient.sex === 'M' ? 'Masculin' : 'Feminin'}</span></div>
                    <div style={styles.field}><span style={styles.label}>Data nașterii</span><span>{pacient.data_nasterii}</span></div>
                    <div style={styles.field}><span style={styles.label}>Telefon</span><span>{pacient.telefon || '-'}</span></div>
                    <div style={styles.field}><span style={styles.label}>Email</span><span>{pacient.email || '-'}</span></div>
                    <div style={styles.field}><span style={styles.label}>Adresă</span><span>{pacient.adresa || '-'}</span></div>
                </div>
            </div>

            <div style={styles.card}>
                <h3 style={styles.sectionTitle}>Istoric internări</h3>
                {internari.length === 0 ? (
                    <p style={styles.noData}>Nu există internări pentru acest pacient.</p>
                ) : (
                    <table style={styles.table}>
                        <thead>
                            <tr style={styles.tableHeader}>
                                <th style={styles.th}>Secție</th>
                                <th style={styles.th}>Pat</th>
                                <th style={styles.th}>Dată internare</th>
                                <th style={styles.th}>Dată externare</th>
                                <th style={styles.th}>Diagnostic</th>
                                <th style={styles.th}>Observații</th>
                                <th style={styles.th}>Status</th>
                                <th style={styles.th}>Acțiuni</th>
                            </tr>
                        </thead>
                        <tbody>
                            {internari.map((i) => (
                                <tr key={i.id} style={styles.row}>
                                    <td style={styles.td}>{i.sectie_nume}</td>
                                    <td style={styles.td}>{i.pat_numar}</td>
                                    <td style={styles.td}>{new Date(i.data_internare).toLocaleDateString('ro-RO')}</td>
                                    <td style={styles.td}>{i.data_externare ? new Date(i.data_externare).toLocaleDateString('ro-RO') : '-'}</td>
                                    <td style={styles.td}>{i.diagnostic || '-'}</td>
                                    <td style={styles.td}>{i.observatii || '-'}</td>
                                    <td style={styles.td}>
                                        <span style={i.status === 'activa' ? styles.badgeActiv : styles.badgeExternat}>
                                            {i.status === 'activa' ? 'Activă' : pacient.sex === 'M' ? 'Externat' : 'Externată'}
                                        </span>
                                    </td>
                                    <td style={styles.td}>
                                        {i.status === 'activa' && isRegistraturaOnly() && (
                                            <button style={styles.externareButton} onClick={() => setConfirmId(i.id)}>
                                                Externează
                                            </button>
                                        )}
                                        {i.status === 'activa' && isMedicalOnly() && (
                                            <button style={styles.editButton} onClick={() => {
                                                setEditDiagnostic(i.id);
                                                setDiagnostic(i.diagnostic || '');
                                                setObservatii(i.observatii || '');
                                            }}>
                                                Editează diagnostic
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}

const styles = {
    container: { padding: '24px', maxWidth: '1100px', margin: '0 auto' },
    card: { backgroundColor: 'rgba(255,255,255,0.92)', borderRadius: '10px', padding: '24px', boxShadow: '0 4px 16px rgba(0,0,0,0.3)', marginBottom: '16px' },
    title: { color: '#1a73e8', marginBottom: '8px' },
    sectionTitle: { color: '#333', marginBottom: '16px' },
    grid: { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' },
    field: { display: 'flex', flexDirection: 'column', gap: '4px' },
    label: { fontSize: '12px', color: '#666', fontWeight: '500', textTransform: 'uppercase' },
    table: { width: '100%', borderCollapse: 'collapse' },
    tableHeader: { backgroundColor: '#1a73e8' },
    th: { padding: '12px 16px', color: 'white', textAlign: 'left', fontSize: '14px' },
    row: { borderBottom: '1px solid #eee' },
    td: { padding: '12px 16px', fontSize: '14px', color: '#333' },
    noData: { color: '#666', textAlign: 'center', padding: '16px' },
    badgeActiv: { backgroundColor: '#e6f4ea', color: '#137333', padding: '4px 10px', borderRadius: '12px', fontSize: '12px' },
    badgeExternat: { backgroundColor: '#fce8e6', color: '#c5221f', padding: '4px 10px', borderRadius: '12px', fontSize: '12px' },
    externareButton: { padding: '6px 12px', backgroundColor: '#fce8e6', color: '#c5221f', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '13px' },
    editButton: { padding: '6px 12px', backgroundColor: '#e8f0fe', color: '#1a73e8', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '13px', marginLeft: '8px' },
    overlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 },
    modal: { backgroundColor: 'white', borderRadius: '12px', padding: '32px', maxWidth: '400px', width: '90%', boxShadow: '0 4px 20px rgba(0,0,0,0.3)', maxHeight: '80vh', overflowY: 'auto' },
    modalTitle: { color: '#333', marginBottom: '12px', fontSize: '18px' },
    modalText: { color: '#666', marginBottom: '24px', fontSize: '14px' },
    modalButtons: { display: 'flex', gap: '12px', justifyContent: 'flex-end' },
    cancelBtn: { padding: '10px 20px', backgroundColor: 'white', color: '#333', border: '1px solid #ddd', borderRadius: '6px', cursor: 'pointer', fontSize: '14px' },
    confirmBtn: { padding: '10px 20px', backgroundColor: '#c5221f', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '14px' },
    editPacientButton: { padding: '8px 16px', backgroundColor: '#e8f0fe', color: '#1a73e8', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '14px' },
    rezumatButton: { padding: '8px 16px', backgroundColor: '#9c27b0', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '14px' },
    rezumatBox: { backgroundColor: '#f8f9fa', borderRadius: '8px', padding: '16px', border: '1px solid #eee' },
    rezumatText: { fontSize: '14px', color: '#333', lineHeight: '1.7', margin: 0 },
};

export default DetaliiPacient;