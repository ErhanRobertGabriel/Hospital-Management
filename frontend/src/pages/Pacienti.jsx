import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';
import { isRegistratura, isRegistraturaOnly, isUrgenteOnly, isMedicalOnly, getUserRol } from '../api/auth';
import Spinner from '../components/Spinner';
import Toast from '../components/Toast';

function Pacienti() {
    const [pacienti, setPacienti] = useState([]);
    const [internari, setInternari] = useState([]);
    const [search, setSearch] = useState('');
    const [filtruSex, setFiltruSex] = useState('');
    const [filtruStatus, setFiltruStatus] = useState('');
    const [loading, setLoading] = useState(true);
    const [confirmDelete, setConfirmDelete] = useState(null);
    const [toast, setToast] = useState(null);
    const [showCautare, setShowCautare] = useState(false);
    const [descriereCautare, setDescriereCautare] = useState('');
    const [rezultateCautare, setRezultateCautare] = useState(null);
    const [explicatieCautare, setExplicatieCautare] = useState('');
    const [loadingCautare, setLoadingCautare] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        fetchDate();
    }, []);

    const fetchDate = async (searchTerm = '') => {
        try {
            const [pacientiRes, internariRes] = await Promise.all([
                API.get(`/pacienti/?search=${searchTerm}`),
                API.get('/internari/')
            ]);
            setPacienti(pacientiRes.data);
            setInternari(internariRes.data.filter(i => i.status === 'activa'));
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (e) => {
        setSearch(e.target.value);
        fetchDate(e.target.value);
    };

    const handleExport = async () => {
        try {
            const token = localStorage.getItem('access_token');
            const response = await fetch('http://127.0.0.1:8000/api/export/pacienti/', {
                headers: { Authorization: `Bearer ${token}` }
            });
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'pacienti.csv';
            a.click();
            window.URL.revokeObjectURL(url);
        } catch (err) {
            console.error(err);
        }
    };

    const handleDelete = async () => {
        try {
            await API.delete(`/pacienti/${confirmDelete}/`);
            setConfirmDelete(null);
            setToast({ mesaj: 'Pacientul a fost șters cu succes!', tip: 'succes' });
            fetchDate();
        } catch (err) {
            setConfirmDelete(null);
            setToast({ mesaj: 'Eroare la ștergere! Pacientul poate avea internări active.', tip: 'eroare' });
        }
    };

    const handleCautareInteligenta = async () => {
        if (!descriereCautare.trim()) {
            setToast({ mesaj: 'Introduceți o descriere pentru căutare!', tip: 'eroare' });
            return;
        }
        setLoadingCautare(true);
        setRezultateCautare(null);
        try {
            const response = await API.post('/cautare-inteligenta/', { descriere: descriereCautare });
            setRezultateCautare(response.data.pacienti);
            setExplicatieCautare(response.data.explicatie);
        } catch (err) {
            setToast({ mesaj: 'Eroare la căutare!', tip: 'eroare' });
        } finally {
            setLoadingCautare(false);
        }
    };

    const esteInternat = (pacientId) => {
        return internari.some(i => i.pacient === pacientId);
    };

    const areCautareInteligenta = () => {
        const rol = getUserRol();
        return rol === 'registratura' || rol === 'medical';
    };

    const pacientiFiltrati = pacienti
        .filter(p => filtruSex ? p.sex === filtruSex : true)
        .filter(p => {
            if (filtruStatus === 'internat') return esteInternat(p.id);
            if (filtruStatus === 'neinternat') return !esteInternat(p.id);
            return true;
        });

    return (
        <div style={styles.container}>
            {toast && <Toast mesaj={toast.mesaj} tip={toast.tip} onClose={() => setToast(null)} />}

            {confirmDelete && (
                <div style={styles.overlay}>
                    <div style={styles.modal}>
                        <h3 style={styles.modalTitle}>Confirmare ștergere</h3>
                        <p style={styles.modalText}>Ești sigur că vrei să ștergi acest pacient? Acțiunea este ireversibilă.</p>
                        <div style={styles.modalButtons}>
                            <button style={styles.cancelBtn} onClick={() => setConfirmDelete(null)}>Anulează</button>
                            <button style={styles.confirmBtn} onClick={handleDelete}>Da, șterge</button>
                        </div>
                    </div>
                </div>
            )}

            {showCautare && (
                <div style={styles.overlay}>
                    <div style={{ ...styles.modal, maxWidth: '600px' }}>
                        <h3 style={styles.modalTitle}>Căutare inteligentă</h3>
                        <p style={{ color: '#666', fontSize: '14px', marginBottom: '16px' }}>
                            Descrieți pacientul în limbaj natural. Ex: "pacient bătrân internat săptămâna trecută cu probleme cardiace"
                        </p>
                        <textarea
                            style={styles.cautareTextarea}
                            placeholder="Descrieți pacientul..."
                            value={descriereCautare}
                            onChange={(e) => setDescriereCautare(e.target.value)}
                            rows={3}
                        />
                        <button
                            style={{ ...styles.cautareButton, opacity: loadingCautare ? 0.7 : 1 }}
                            onClick={handleCautareInteligenta}
                            disabled={loadingCautare}
                        >
                            {loadingCautare ? 'Se caută...' : 'Caută'}
                        </button>

                        {rezultateCautare && (
                            <div style={styles.rezultateCautare}>
                                <p style={styles.explicatie}>{explicatieCautare}</p>
                                {rezultateCautare.length === 0 ? (
                                    <p style={{ color: '#666', textAlign: 'center', padding: '16px' }}>Nu au fost găsiți pacienți potriviți.</p>
                                ) : (
                                    rezultateCautare.map(p => (
                                        <div key={p.id} style={styles.pacientCard}>
                                            <div>
                                                <strong style={{ color: '#333' }}>{p.nume} {p.prenume}</strong>
                                                <span style={{ color: '#666', fontSize: '13px', marginLeft: '8px' }}>{p.varsta} ani • {p.sex}</span>
                                            </div>
                                            {p.internat && (
                                                <div style={{ fontSize: '13px', color: '#666', marginTop: '4px' }}>
                                                    Internat în: <strong>{p.sectie}</strong>
                                                    {p.diagnostic && <span> • {p.diagnostic}</span>}
                                                </div>
                                            )}
                                            <button
                                                style={styles.detailButton}
                                                onClick={() => { navigate(`/pacienti/${p.id}`); setShowCautare(false); }}
                                            >
                                                Detalii
                                            </button>
                                        </div>
                                    ))
                                )}
                            </div>
                        )}

                        <div style={{ ...styles.modalButtons, marginTop: '16px' }}>
                            <button style={styles.cancelBtn} onClick={() => {
                                setShowCautare(false);
                                setDescriereCautare('');
                                setRezultateCautare(null);
                            }}>
                                Închide
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <div style={styles.header}>
                <h2 style={styles.title}>Pacienți</h2>
                <div style={{ display: 'flex', gap: '10px' }}>
                    {(isRegistraturaOnly() || isUrgenteOnly()) && (
                        <button style={styles.addButton} onClick={() => navigate('/pacienti/adauga')}>
                            + Adaugă pacient
                        </button>
                    )}
                    {areCautareInteligenta() && (
                        <button style={styles.cautareBtn} onClick={() => setShowCautare(true)}>
                            Căutare inteligentă
                        </button>
                    )}
                    {isRegistratura() && (
                        <button style={styles.exportButton} onClick={handleExport}>
                            Export CSV
                        </button>
                    )}
                </div>
            </div>

            <div style={styles.filtre}>
                <input
                    style={styles.search}
                    type="text"
                    placeholder="Caută după nume, prenume sau CNP..."
                    value={search}
                    onChange={handleSearch}
                />
                <select style={styles.select} value={filtruSex} onChange={(e) => setFiltruSex(e.target.value)}>
                    <option value="">Toate genurile</option>
                    <option value="M">Masculin</option>
                    <option value="F">Feminin</option>
                </select>
                <select style={styles.select} value={filtruStatus} onChange={(e) => setFiltruStatus(e.target.value)}>
                    <option value="">Toți pacienții</option>
                    <option value="internat">Internați</option>
                    <option value="neinternat">Neintеrnați</option>
                </select>
            </div>

            <p style={styles.rezultate}>
                {pacientiFiltrati.length} {pacientiFiltrati.length === 1 ? 'pacient găsit' : 'pacienți găsiți'}
            </p>

            {loading ? (
                <Spinner />
            ) : (
                <table style={styles.table}>
                    <thead>
                        <tr style={styles.tableHeader}>
                            <th style={styles.th}>CNP</th>
                            <th style={styles.th}>Nume</th>
                            <th style={styles.th}>Prenume</th>
                            <th style={styles.th}>Sex</th>
                            <th style={styles.th}>Telefon</th>
                            <th style={styles.th}>Status</th>
                            <th style={styles.th}>Acțiuni</th>
                        </tr>
                    </thead>
                    <tbody>
                        {pacientiFiltrati.length === 0 ? (
                            <tr>
                                <td colSpan="7" style={styles.noData}>Nu există pacienți.</td>
                            </tr>
                        ) : (
                            pacientiFiltrati.map((p) => (
                                <tr key={p.id} style={styles.row}>
                                    <td style={styles.td}>{p.CNP}</td>
                                    <td style={styles.td}>{p.nume}</td>
                                    <td style={styles.td}>{p.prenume}</td>
                                    <td style={styles.td}>{p.sex === 'M' ? 'Masculin' : 'Feminin'}</td>
                                    <td style={styles.td}>{p.telefon || '-'}</td>
                                    <td style={styles.td}>
                                        <span style={esteInternat(p.id) ? styles.badgeInternat : styles.badgeNeinternat}>
                                            {esteInternat(p.id)
                                                ? (p.sex === 'M' ? 'Internat' : 'Internată')
                                                : (p.sex === 'M' ? 'Neinternat' : 'Neinternată')
                                            }
                                        </span>
                                    </td>
                                    <td style={styles.td}>
                                        <button style={styles.detailButton} onClick={() => navigate(`/pacienti/${p.id}`)}>
                                            Detalii
                                        </button>
                                        {isRegistraturaOnly() && (
                                            <button style={styles.deleteButton} onClick={() => setConfirmDelete(p.id)}>
                                                Șterge
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            )}
        </div>
    );
}

const styles = {
    container: { padding: '24px', maxWidth: '1100px', margin: '0 auto' },
    header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' },
    title: { color: 'white', margin: 0 },
    addButton: { padding: '8px 16px', backgroundColor: '#1a73e8', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '14px' },
    exportButton: { padding: '8px 16px', backgroundColor: '#34a853', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '14px' },
    cautareBtn: { padding: '8px 16px', backgroundColor: '#9c27b0', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '14px' },
    filtre: { display: 'flex', gap: '12px', marginBottom: '8px' },
    search: { flex: 2, padding: '10px', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.5)', fontSize: '14px', boxSizing: 'border-box', backgroundColor: 'rgba(255,255,255,0.85)' },
    select: { flex: 1, padding: '10px', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.5)', fontSize: '14px', boxSizing: 'border-box', backgroundColor: 'rgba(255,255,255,0.85)' },
    rezultate: { color: 'rgba(255,255,255,0.8)', fontSize: '13px', marginBottom: '12px' },
    table: { width: '100%', borderCollapse: 'collapse', backgroundColor: 'rgba(255,255,255,0.85)', borderRadius: '8px', overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.2)' },
    tableHeader: { backgroundColor: '#1a73e8' },
    th: { padding: '12px 16px', color: 'white', textAlign: 'left', fontSize: '14px' },
    row: { borderBottom: '1px solid #eee' },
    td: { padding: '12px 16px', fontSize: '14px', color: '#333' },
    noData: { textAlign: 'center', padding: '24px', color: '#666' },
    detailButton: { padding: '6px 12px', backgroundColor: '#e8f0fe', color: '#1a73e8', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '13px' },
    deleteButton: { padding: '6px 12px', backgroundColor: '#fce8e6', color: '#c5221f', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '13px', marginLeft: '8px' },
    badgeInternat: { backgroundColor: '#fce8e6', color: '#c5221f', padding: '4px 10px', borderRadius: '12px', fontSize: '12px' },
    badgeNeinternat: { backgroundColor: '#e6f4ea', color: '#137333', padding: '4px 10px', borderRadius: '12px', fontSize: '12px' },
    overlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 },
    modal: { backgroundColor: 'white', borderRadius: '12px', padding: '32px', maxWidth: '400px', width: '90%', boxShadow: '0 4px 20px rgba(0,0,0,0.3)', maxHeight: '80vh', overflowY: 'auto' },
    modalTitle: { color: '#333', marginBottom: '12px', fontSize: '18px' },
    modalText: { color: '#666', marginBottom: '24px', fontSize: '14px' },
    modalButtons: { display: 'flex', gap: '12px', justifyContent: 'flex-end' },
    cancelBtn: { padding: '10px 20px', backgroundColor: 'white', color: '#333', border: '1px solid #ddd', borderRadius: '6px', cursor: 'pointer', fontSize: '14px' },
    confirmBtn: { padding: '10px 20px', backgroundColor: '#c5221f', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '14px' },
    cautareTextarea: { width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ddd', fontSize: '14px', boxSizing: 'border-box', resize: 'vertical', marginBottom: '12px', fontFamily: 'inherit' },
    cautareButton: { width: '100%', padding: '10px', backgroundColor: '#9c27b0', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '14px', marginBottom: '16px' },
    rezultateCautare: { borderTop: '1px solid #eee', paddingTop: '16px' },
    explicatie: { backgroundColor: '#f3e5f5', color: '#6a1b9a', padding: '10px 14px', borderRadius: '6px', fontSize: '13px', marginBottom: '12px' },
    pacientCard: { backgroundColor: '#f8f9fa', borderRadius: '8px', padding: '12px', marginBottom: '8px', border: '1px solid #eee' },
};

export default Pacienti;