import { useState, useEffect } from 'react';
import API from '../api/axios';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import Spinner from '../components/Spinner';

function Rapoarte() {
    const [ocupare, setOcupare] = useState([]);
    const [internariPerioda, setInternariPerioda] = useState(null);
    const [zile, setZile] = useState(30);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDate();
    }, [zile]);

    const fetchDate = async () => {
        try {
            const [ocupareRes, internariRes] = await Promise.all([
                API.get('/rapoarte/ocupare-paturi/'),
                API.get(`/rapoarte/internari-perioada/?zile=${zile}`)
            ]);
            setOcupare(ocupareRes.data);
            setInternariPerioda(internariRes.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const COLORS = ['#1a73e8', '#34a853', '#ea4335', '#fbbc04'];

    if (loading) return <Spinner />;

    return (
        <div style={styles.container}>
            <h2 style={styles.title}>Rapoarte și Statistici</h2>

            {internariPerioda && (
                <div style={styles.statsGrid}>
                    <div style={styles.statCard}>
                        <span style={styles.statNum}>{internariPerioda.internari_noi}</span>
                        <span style={styles.statLabel}>Internări noi ({zile} zile)</span>
                    </div>
                    <div style={styles.statCard}>
                        <span style={styles.statNum}>{internariPerioda.externari}</span>
                        <span style={styles.statLabel}>Externări ({zile} zile)</span>
                    </div>
                    <div style={styles.statCard}>
                        <span style={{ ...styles.statNum, color: '#1a73e8' }}>{internariPerioda.internari_active}</span>
                        <span style={styles.statLabel}>Internări active acum</span>
                    </div>
                </div>
            )}

            <div style={styles.periodSelector}>
                <span style={styles.periodLabel}>Perioada:</span>
                {[7, 30, 90].map(z => (
                    <button
                        key={z}
                        style={{ ...styles.periodButton, ...(zile === z ? styles.periodActive : {}) }}
                        onClick={() => setZile(z)}
                    >
                        {z} zile
                    </button>
                ))}
            </div>

            <div style={styles.card}>
                <h3 style={styles.cardTitle}>Ocupare paturi pe secții</h3>
                {ocupare.length === 0 ? (
                    <p style={styles.noData}>Nu există date.</p>
                ) : (
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={ocupare}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="sectie" />
                            <YAxis />
                            <Tooltip />
                            <Legend />
                            <Bar dataKey="paturi_libere" name="Paturi libere" fill="#34a853" />
                            <Bar dataKey="paturi_ocupate" name="Paturi ocupate" fill="#ea4335" />
                        </BarChart>
                    </ResponsiveContainer>
                )}
            </div>

            <div style={styles.card}>
                <h3 style={styles.cardTitle}>Procent ocupare pe secții</h3>
                {ocupare.length === 0 ? (
                    <p style={styles.noData}>Nu există date.</p>
                ) : (
                    <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                            <Pie
                                data={ocupare.filter(s => s.paturi_ocupate > 0)}
                                dataKey="paturi_ocupate"
                                nameKey="sectie"
                                cx="50%"
                                cy="50%"
                                outerRadius={100}
                                label={({ sectie, procent_ocupare }) => `${sectie}: ${procent_ocupare}%`}
                            >
                                {ocupare.map((entry, index) => (
                                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip />
                        </PieChart>
                    </ResponsiveContainer>
                )}
            </div>
        </div>
    );
}

const styles = {
    container: { padding: '24px', maxWidth: '1100px', margin: '0 auto' },
    title: { color: 'white', marginBottom: '24px' },
    statsGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', marginBottom: '24px' },
    statCard: { backgroundColor: 'rgba(255,255,255,0.85)', borderRadius: '10px', padding: '24px', boxShadow: '0 4px 16px rgba(0,0,0,0.3)', textAlign: 'center' },
    statNum: { display: 'block', fontSize: '36px', fontWeight: '600', color: '#333' },
    statLabel: { display: 'block', fontSize: '14px', color: '#666', marginTop: '8px' },
    periodSelector: { display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '24px' },
    periodLabel: { fontSize: '14px', color: 'white' },
    periodButton: { padding: '6px 16px', backgroundColor: 'rgba(255,255,255,0.2)', color: 'white', border: '1px solid rgba(255,255,255,0.3)', borderRadius: '6px', cursor: 'pointer', fontSize: '14px' },
    periodActive: { backgroundColor: '#1a73e8', color: 'white', border: '1px solid #1a73e8' },
    card: { backgroundColor: 'rgba(255,255,255,0.85)', borderRadius: '10px', padding: '24px', boxShadow: '0 4px 16px rgba(0,0,0,0.3)', marginBottom: '16px' },
    cardTitle: { color: '#333', marginBottom: '16px' },
    noData: { textAlign: 'center', color: '#666', padding: '24px' },
};

export default Rapoarte;