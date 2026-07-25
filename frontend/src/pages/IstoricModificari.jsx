import { useState, useEffect } from 'react';
import API from '../api/axios';
import Spinner from '../components/Spinner';

function IstoricModificari() {
    const [istoric, setIstoric] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchIstoric();
    }, []);

    const fetchIstoric = async () => {
        try {
            const response = await API.get('/istoric/');
            setIstoric(response.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const actiuneLabel = (actiune) => {
        if (actiune === 'creare') return { text: 'Creare', style: styles.badgeCreare };
        if (actiune === 'modificare') return { text: 'Modificare', style: styles.badgeModificare };
        if (actiune === 'externare') return { text: 'Externare', style: styles.badgeExternare };
        return { text: actiune, style: styles.badgeCreare };
    };

    if (loading) return <Spinner />;

    return (
        <div style={styles.container}>
            <h2 style={styles.title}>Istoric Modificări</h2>

            <div style={styles.card}>
                {istoric.length === 0 ? (
                    <p style={styles.noData}>Nu există modificări înregistrate.</p>
                ) : (
                    <table style={styles.table}>
                        <thead>
                            <tr style={styles.tableHeader}>
                                <th style={styles.th}>Utilizator</th>
                                <th style={styles.th}>Acțiune</th>
                                <th style={styles.th}>Model</th>
                                <th style={styles.th}>Detalii</th>
                                <th style={styles.th}>Dată și oră</th>
                            </tr>
                        </thead>
                        <tbody>
                            {istoric.map((i) => {
                                const badge = actiuneLabel(i.actiune);
                                return (
                                    <tr key={i.id} style={styles.row}>
                                        <td style={styles.td}>{i.utilizator_nume}</td>
                                        <td style={styles.td}>
                                            <span style={badge.style}>{badge.text}</span>
                                        </td>
                                        <td style={styles.td}>{i.model_modificat}</td>
                                        <td style={styles.td}>{i.detalii}</td>
                                        <td style={styles.td}>
                                            {new Date(i.created_at).toLocaleString('ro-RO')}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}

const styles = {
    container: { padding: '24px', maxWidth: '1100px', margin: '0 auto' },
    title: { color: 'white', marginBottom: '24px' },
    card: { backgroundColor: 'rgba(255,255,255,0.85)', borderRadius: '10px', padding: '24px', boxShadow: '0 4px 16px rgba(0,0,0,0.3)' },
    table: { width: '100%', borderCollapse: 'collapse' },
    tableHeader: { backgroundColor: '#1a73e8' },
    th: { padding: '12px 16px', color: 'white', textAlign: 'left', fontSize: '14px' },
    row: { borderBottom: '1px solid #eee' },
    td: { padding: '12px 16px', fontSize: '14px', color: '#333' },
    noData: { textAlign: 'center', color: '#666', padding: '24px' },
    badgeCreare: { backgroundColor: '#e6f4ea', color: '#137333', padding: '4px 10px', borderRadius: '12px', fontSize: '12px' },
    badgeModificare: { backgroundColor: '#e8f0fe', color: '#1a73e8', padding: '4px 10px', borderRadius: '12px', fontSize: '12px' },
    badgeExternare: { backgroundColor: '#fce8e6', color: '#c5221f', padding: '4px 10px', borderRadius: '12px', fontSize: '12px' },
};

export default IstoricModificari;