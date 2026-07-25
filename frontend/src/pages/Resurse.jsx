import { useState, useEffect } from 'react';
import API from '../api/axios';
import { useNavigate } from 'react-router-dom';
import { isAdmin } from '../api/auth';
import Spinner from '../components/Spinner';
import Toast from '../components/Toast';

function Resurse() {
    const [sectii, setSectii] = useState([]);
    const [paturi, setPaturi] = useState([]);
    const [internari, setInternari] = useState([]);
    const [loading, setLoading] = useState(true);
    const [tooltip, setTooltip] = useState({ visible: false, text: '', x: 0, y: 0 });
    const [toast, setToast] = useState(null);
    const [confirmSectie, setConfirmSectie] = useState(null);
    const [confirmPat, setConfirmPat] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        fetchDate();
    }, []);

    const fetchDate = async () => {
        try {
            const [sectiiRes, paturiRes, internariRes] = await Promise.all([
                API.get('/sectii/'),
                API.get('/paturi/'),
                API.get('/internari/')
            ]);
            setSectii(sectiiRes.data);
            setPaturi(paturiRes.data);
            setInternari(internariRes.data.filter(i => i.status === 'activa'));
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const getPaturiSectie = (sectieId) => {
        return paturi
            .filter(p => p.sectie === sectieId)
            .sort((a, b) => {
                const numA = parseInt(a.numar) || a.numar;
                const numB = parseInt(b.numar) || b.numar;
                if (typeof numA === 'number' && typeof numB === 'number') return numA - numB;
                return a.numar.localeCompare(b.numar);
            });
    };

    const getPacientPat = (patId) => {
        const internare = internari.find(i => i.pat === patId);
        return internare ? internare.pacient_nume : null;
    };

    const handleStergeSectie = async () => {
        const paturiSectie = getPaturiSectie(confirmSectie);
        console.log('paturi sectie:', paturiSectie);
        console.log('confirm sectie id:', confirmSectie);
        const arePaturiOcupate = paturiSectie.some(p => p.status === 'ocupat');
        console.log('are paturi ocupate:', arePaturiOcupate);
        if (arePaturiOcupate) {
            setToast({ message: 'Nu poți șterge o secție cu paturi ocupate!', type: 'error' });
            setConfirmSectie(null);
            return;
        }
        try {
            await API.delete(`/sectii/${confirmSectie}/`);
            setToast({ message: 'Secție ștearsă cu succes!', type: 'success' });
            setConfirmSectie(null);
            fetchDate();
        } catch (err) {
            setToast({ message: 'Eroare la ștergerea secției!', type: 'error' });
            setConfirmSectie(null);
        }
    };

    const handleStergePat = async () => {
        const pat = paturi.find(p => p.id === confirmPat);
        if (pat && pat.status === 'ocupat') {
            setToast({ message: 'Nu poți șterge un pat ocupat!', type: 'error' });
            setConfirmPat(null);
            return;
        }
        try {
            await API.delete(`/paturi/${confirmPat}/`);
            setToast({ message: 'Pat șters cu succes!', type: 'success' });
            setConfirmPat(null);
            fetchDate();
        } catch (err) {
            setToast({ message: 'Eroare la ștergerea patului!', type: 'error' });
            setConfirmPat(null);
        }
    };

    const handleMouseEnter = (e, pat) => {
        if (pat.status === 'ocupat') {
            const pacient = getPacientPat(pat.id);
            setTooltip({
                visible: true,
                text: pacient ? `Pacient: ${pacient}` : 'Ocupat',
                x: e.clientX,
                y: e.clientY,
            });
        }
    };

    const handleMouseMove = (e) => {
        if (tooltip.visible) {
            setTooltip(prev => ({ ...prev, x: e.clientX, y: e.clientY }));
        }
    };

    const handleMouseLeave = () => {
        setTooltip({ visible: false, text: '', x: 0, y: 0 });
    };

    if (loading) return <Spinner />;

    return (
        <div style={styles.container} onMouseMove={handleMouseMove}>
            {toast && <Toast mesaj={toast.message} tip={toast.type === 'success' ? 'succes' : 'eroare'} onClose={() => setToast(null)} />}

            {tooltip.visible && (
                <div style={{position: 'fixed', top: tooltip.y - 40, left: tooltip.x + 10, backgroundColor: 'rgba(0,0,0,0.8)', color: 'white', padding: '6px 12px', borderRadius: '6px', fontSize: '13px', zIndex: 9999, pointerEvents: 'none'}}>
                    {tooltip.text}
                </div>
            )}

            {confirmSectie && (
                <div style={styles.overlay}>
                    <div style={styles.modal}>
                        <h3 style={styles.modalTitle}>Confirmare ștergere</h3>
                        <p style={styles.modalText}>Ești sigur că vrei să ștergi această secție? Toate paturile asociate vor fi șterse!</p>
                        <div style={styles.modalButtons}>
                            <button style={styles.cancelBtn} onClick={() => setConfirmSectie(null)}>Anulează</button>
                            <button style={styles.confirmBtn} onClick={handleStergeSectie}>Da, șterge</button>
                        </div>
                    </div>
                </div>
            )}

            {confirmPat && (
                <div style={styles.overlay}>
                    <div style={styles.modal}>
                        <h3 style={styles.modalTitle}>Confirmare ștergere</h3>
                        <p style={styles.modalText}>Ești sigur că vrei să ștergi acest pat?</p>
                        <div style={styles.modalButtons}>
                            <button style={styles.cancelBtn} onClick={() => setConfirmPat(null)}>Anulează</button>
                            <button style={styles.confirmBtn} onClick={handleStergePat}>Da, șterge</button>
                        </div>
                    </div>
                </div>
            )}

            <div style={styles.header}>
                <h2 style={styles.title}>Secții și Paturi</h2>
                {isAdmin() && (
                    <button style={styles.addButton} onClick={() => navigate('/resurse/adauga')}>
                        + Adaugă secție/pat
                    </button>
                )}
            </div>

            {sectii.length === 0 ? (
                <p style={styles.noData}>Nu există secții.</p>
            ) : (
                sectii.map((sectie) => (
                    <div key={sectie.id} style={styles.card}>
                        <div style={styles.sectieHeader}>
                            <h3 style={styles.sectieTitle}>{sectie.nume}</h3>
                            <div style={styles.sectieRight}>
                                <div style={styles.stats}>
                                    <span style={styles.statItem}>
                                        Total paturi: <strong>{getPaturiSectie(sectie.id).length}</strong>
                                    </span>
                                    <span style={styles.statItem}>
                                        Libere: <strong style={{color: '#137333'}}>
                                            {getPaturiSectie(sectie.id).filter(p => p.status === 'liber').length}
                                        </strong>
                                    </span>
                                    <span style={styles.statItem}>
                                        Ocupate: <strong style={{color: '#c5221f'}}>
                                            {getPaturiSectie(sectie.id).filter(p => p.status === 'ocupat').length}
                                        </strong>
                                    </span>
                                </div>
                                {isAdmin() && (
                                    <button style={styles.deleteSecBtn} onClick={() => setConfirmSectie(sectie.id)}>
                                        Șterge secție
                                    </button>
                                )}
                            </div>
                        </div>

                        <div style={styles.paturiGrid}>
                            {getPaturiSectie(sectie.id).map((pat) => (
                                <div
                                    key={pat.id}
                                    style={{...styles.patCard, backgroundColor: pat.status === 'liber' ? '#e6f4ea' : '#fce8e6', borderColor: pat.status === 'liber' ? '#137333' : '#c5221f', cursor: pat.status === 'ocupat' ? 'pointer' : 'default'}}
                                    onMouseEnter={(e) => handleMouseEnter(e, pat)}
                                    onMouseLeave={handleMouseLeave}
                                >
                                    <span style={styles.patNumar}>Pat {pat.numar}</span>
                                    <span style={{...styles.patStatus, color: pat.status === 'liber' ? '#137333' : '#c5221f'}}>
                                        {pat.status === 'liber' ? 'Liber' : 'Ocupat'}
                                    </span>
                                    {isAdmin() && (
                                        <button
                                            style={{...styles.deletePatBtn, opacity: pat.status === 'ocupat' ? 0.4 : 1, cursor: pat.status === 'ocupat' ? 'not-allowed' : 'pointer'}}
                                            onClick={() => pat.status !== 'ocupat' && setConfirmPat(pat.id)}
                                        >
                                            ✕
                                        </button>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                ))
            )}
        </div>
    );
}

const styles = {
    container: { padding: '24px', maxWidth: '1100px', margin: '0 auto' },
    header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' },
    title: { color: 'white', margin: 0 },
    card: { backgroundColor: 'rgba(255,255,255,0.85)', borderRadius: '10px', padding: '24px', boxShadow: '0 4px 16px rgba(0,0,0,0.3)', marginBottom: '16px' },
    sectieHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' },
    sectieRight: { display: 'flex', alignItems: 'center', gap: '16px' },
    sectieTitle: { color: '#333', margin: 0 },
    stats: { display: 'flex', gap: '16px' },
    statItem: { fontSize: '14px', color: '#666' },
    paturiGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: '10px' },
    patCard: { padding: '12px', borderRadius: '8px', border: '1px solid', textAlign: 'center', position: 'relative' },
    patNumar: { display: 'block', fontSize: '14px', fontWeight: '500', color: '#333' },
    patStatus: { display: 'block', fontSize: '12px', marginTop: '4px' },
    noData: { textAlign: 'center', color: 'white', padding: '24px' },
    addButton: { padding: '8px 16px', backgroundColor: '#1a73e8', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '14px' },
    deleteSecBtn: { padding: '6px 12px', backgroundColor: '#fce8e6', color: '#c5221f', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '13px' },
    deletePatBtn: { position: 'absolute', top: '4px', right: '4px', width: '18px', height: '18px', backgroundColor: '#fce8e6', color: '#c5221f', border: 'none', borderRadius: '50%', cursor: 'pointer', fontSize: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0 },
    overlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 },
    modal: { backgroundColor: 'white', borderRadius: '12px', padding: '32px', maxWidth: '400px', width: '90%', boxShadow: '0 4px 20px rgba(0,0,0,0.3)' },
    modalTitle: { color: '#333', marginBottom: '12px', fontSize: '18px' },
    modalText: { color: '#666', marginBottom: '24px', fontSize: '14px' },
    modalButtons: { display: 'flex', gap: '12px', justifyContent: 'flex-end' },
    cancelBtn: { padding: '10px 20px', backgroundColor: 'white', color: '#333', border: '1px solid #ddd', borderRadius: '6px', cursor: 'pointer', fontSize: '14px' },
    confirmBtn: { padding: '10px 20px', backgroundColor: '#c5221f', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '14px' },
};

export default Resurse;