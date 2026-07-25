import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';
import { isRegistraturaOnly, isUrgenteOnly } from '../api/auth';
import Spinner from '../components/Spinner';

function Internari() {
    const navigate = useNavigate();
    const [internari, setInternari] = useState([]);
    const [sectii, setSectii] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [filtruSectie, setFiltruSectie] = useState('');
    const [filtruStatus, setFiltruStatus] = useState('');

    useEffect(() => {
        fetchDate();
    }, []);

    const fetchDate = async (searchTerm = '') => {
        try {
            const [internariRes, sectiiRes] = await Promise.all([
                API.get(`/internari/?search=${searchTerm}`),
                API.get('/sectii/')
            ]);
            const sortate = [...internariRes.data].sort((a, b) => {
                if (a.status === 'activa' && b.status !== 'activa') return -1;
                if (a.status !== 'activa' && b.status === 'activa') return 1;
                return new Date(b.data_internare) - new Date(a.data_internare);
            });
            setInternari(sortate);
            setSectii(sectiiRes.data);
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

    const internariFiltered = internari
        .filter(i => filtruSectie ? i.sectie_nume === filtruSectie : true)
        .filter(i => filtruStatus ? i.status === filtruStatus : true);

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <h2 style={styles.title}>Internări</h2>
                {(isRegistraturaOnly() || isUrgenteOnly()) && (
                    <button style={styles.addButton} onClick={() => navigate('/internari/adauga')}>
                        + Internare nouă
                    </button>
                )}
            </div>

            <div style={styles.filtre}>
                <input
                    style={styles.search}
                    type="text"
                    placeholder="Caută după nume pacient sau CNP..."
                    value={search}
                    onChange={handleSearch}
                />
                <select style={styles.select} value={filtruSectie} onChange={(e) => setFiltruSectie(e.target.value)}>
                    <option value="">Toate secțiile</option>
                    {sectii.map(s => (
                        <option key={s.id} value={s.nume}>{s.nume}</option>
                    ))}
                </select>
                <select style={styles.select} value={filtruStatus} onChange={(e) => setFiltruStatus(e.target.value)}>
                    <option value="">Toate statusurile</option>
                    <option value="activa">Active</option>
                    <option value="externata">Externate</option>
                </select>
            </div>

            {loading ? (
                <Spinner />
            ) : (
                <table style={styles.table}>
                    <thead>
                        <tr style={styles.tableHeader}>
                            <th style={styles.th}>Pacient</th>
                            <th style={styles.th}>Secție</th>
                            <th style={styles.th}>Pat</th>
                            <th style={styles.th}>Dată internare</th>
                            <th style={styles.th}>Dată externare</th>
                            <th style={styles.th}>Status internare</th>
                            <th style={styles.th}>Acțiuni</th>
                        </tr>
                    </thead>
                    <tbody>
                        {internariFiltered.length === 0 ? (
                            <tr>
                                <td colSpan="7" style={styles.noData}>Nu există internări.</td>
                            </tr>
                        ) : (
                            internariFiltered.map((i) => (
                                <tr key={i.id} style={styles.row}>
                                    <td style={styles.td}>{i.pacient_nume}</td>
                                    <td style={styles.td}>{i.sectie_nume}</td>
                                    <td style={styles.td}>Pat {i.pat_numar}</td>
                                    <td style={styles.td}>{new Date(i.data_internare).toLocaleDateString('ro-RO')}</td>
                                    <td style={styles.td}>{i.data_externare ? new Date(i.data_externare).toLocaleDateString('ro-RO') : '-'}</td>
                                    <td style={styles.td}>
                                        <span style={i.status === 'activa' ? styles.badgeActiv : styles.badgeExternat}>
                                            {i.status === 'activa' ? 'Activă' : i.pacient_sex === 'M' ? 'Externat' : 'Externată'}
                                        </span>
                                    </td>
                                    <td style={styles.td}>
                                        <button style={styles.detailButton} onClick={() => navigate(`/pacienti/${i.pacient}`)}>
                                            Vezi pacient
                                        </button>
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
    filtre: { display: 'flex', gap: '12px', marginBottom: '20px' },
    search: { flex: 2, padding: '10px', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.5)', fontSize: '14px', boxSizing: 'border-box', backgroundColor: 'rgba(255,255,255,0.85)' },
    select: { flex: 1, padding: '10px', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.5)', fontSize: '14px', boxSizing: 'border-box', backgroundColor: 'rgba(255,255,255,0.85)' },
    table: { width: '100%', borderCollapse: 'collapse', backgroundColor: 'rgba(255,255,255,0.85)', borderRadius: '8px', overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.2)' },
    tableHeader: { backgroundColor: '#1a73e8' },
    th: { padding: '12px 16px', color: 'white', textAlign: 'left', fontSize: '14px' },
    row: { borderBottom: '1px solid #eee' },
    td: { padding: '12px 16px', fontSize: '14px', color: '#333' },
    noData: { textAlign: 'center', padding: '24px', color: '#666' },
    badgeActiv: { backgroundColor: '#e6f4ea', color: '#137333', padding: '4px 10px', borderRadius: '12px', fontSize: '12px' },
    badgeExternat: { backgroundColor: '#fce8e6', color: '#c5221f', padding: '4px 10px', borderRadius: '12px', fontSize: '12px' },
    detailButton: { padding: '6px 12px', backgroundColor: '#e8f0fe', color: '#1a73e8', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '13px' },
};

export default Internari;