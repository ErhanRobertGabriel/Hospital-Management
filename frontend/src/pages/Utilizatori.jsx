import { useState, useEffect } from 'react';
import API from '../api/axios';
import Spinner from '../components/Spinner';

function Utilizatori() {
    const [utilizatori, setUtilizatori] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editUser, setEditUser] = useState(null);
    const [formData, setFormData] = useState({
        username: '',
        password: '',
        email: '',
        first_name: '',
        last_name: '',
        rol: 'medical',
    });
    const [editData, setEditData] = useState({});
    const [error, setError] = useState('');

    useEffect(() => {
        fetchUtilizatori();
    }, []);

    const fetchUtilizatori = async () => {
        try {
            const response = await API.get('/utilizatori/');
            setUtilizatori(response.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleEditChange = (e) => {
        setEditData({ ...editData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await API.post('/utilizatori/', formData);
            setShowForm(false);
            setFormData({ username: '', password: '', email: '', first_name: '', last_name: '', rol: 'medical' });
            setError('');
            fetchUtilizatori();
        } catch (err) {
            setError('Eroare la salvare. Verificați datele.');
        }
    };

    const handleEditSubmit = async (e) => {
        e.preventDefault();
        try {
            await API.patch(`/utilizatori/${editUser.id}/`, editData);
            setEditUser(null);
            fetchUtilizatori();
        } catch (err) {
            setError('Eroare la salvare.');
        }
    };

    const rolLabel = (rol) => {
        if (rol === 'admin') return 'Administrator';
        if (rol === 'registratura') return 'Registratură';
        if (rol === 'urgente') return 'Urgențe';
        return 'Personal medical';
    };

    if (loading) return <Spinner />;

    return (
        <div style={styles.container}>

            {editUser && (
                <div style={styles.overlay}>
                    <div style={styles.modal}>
                        <h3 style={styles.modalTitle}>Editează utilizator</h3>
                        <form onSubmit={handleEditSubmit}>
                            <div style={styles.inputGroup}>
                                <label style={styles.label}>Username</label>
                                <input style={styles.input} name="username" value={editData.username || ''} onChange={handleEditChange} />
                            </div>
                            <div style={styles.inputGroup}>
                                <label style={styles.label}>Nume</label>
                                <input style={styles.input} name="last_name" value={editData.last_name || ''} onChange={handleEditChange} />
                            </div>
                            <div style={styles.inputGroup}>
                                <label style={styles.label}>Prenume</label>
                                <input style={styles.input} name="first_name" value={editData.first_name || ''} onChange={handleEditChange} />
                            </div>
                            <div style={styles.inputGroup}>
                                <label style={styles.label}>Email</label>
                                <input style={styles.input} type="email" name="email" value={editData.email || ''} onChange={handleEditChange} />
                            </div>
                            <div style={styles.inputGroup}>
                                <label style={styles.label}>Rol</label>
                                <select style={styles.input} name="rol" value={editData.rol || ''} onChange={handleEditChange}>
                                    <option value="admin">Administrator</option>
                                    <option value="registratura">Registratură</option>
                                    <option value="medical">Personal medical</option>
                                    <option value="urgente">Urgențe</option>
                                </select>
                            </div>
                            <div style={styles.inputGroup}>
                                <label style={styles.label}>Status</label>
                                <select style={styles.input} name="is_active" value={editData.is_active} onChange={(e) => setEditData({ ...editData, is_active: e.target.value === 'true' })}>
                                    <option value="true">Activ</option>
                                    <option value="false">Inactiv</option>
                                </select>
                            </div>
                            <div style={styles.inputGroup}>
                                <label style={styles.label}>Parolă nouă (opțional)</label>
                                <input style={styles.input} type="password" name="password" placeholder="Lasă gol pentru a nu modifica" onChange={handleEditChange} />
                            </div>
                            <div style={styles.modalButtons}>
                                <button type="button" style={styles.cancelBtn} onClick={() => setEditUser(null)}>Anulează</button>
                                <button type="submit" style={styles.confirmBtn}>Salvează</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <div style={styles.header}>
                <h2 style={styles.title}>Gestionare Utilizatori</h2>
                <button style={styles.addButton} onClick={() => setShowForm(!showForm)}>
                    {showForm ? 'Anulează' : '+ Utilizator nou'}
                </button>
            </div>

            {showForm && (
                <div style={styles.card}>
                    <h3 style={styles.cardTitle}>Adaugă utilizator nou</h3>
                    {error && <p style={styles.error}>{error}</p>}
                    <form onSubmit={handleSubmit}>
                        <div style={styles.grid}>
                            <div style={styles.inputGroup}>
                                <label style={styles.label}>Username *</label>
                                <input style={styles.input} name="username" value={formData.username} onChange={handleChange} required />
                            </div>
                            <div style={styles.inputGroup}>
                                <label style={styles.label}>Parolă *</label>
                                <input style={styles.input} type="password" name="password" value={formData.password} onChange={handleChange} required />
                            </div>
                            <div style={styles.inputGroup}>
                                <label style={styles.label}>Nume</label>
                                <input style={styles.input} name="last_name" value={formData.last_name} onChange={handleChange} />
                            </div>
                            <div style={styles.inputGroup}>
                                <label style={styles.label}>Prenume</label>
                                <input style={styles.input} name="first_name" value={formData.first_name} onChange={handleChange} />
                            </div>
                            <div style={styles.inputGroup}>
                                <label style={styles.label}>Email</label>
                                <input style={styles.input} type="email" name="email" value={formData.email} onChange={handleChange} />
                            </div>
                            <div style={styles.inputGroup}>
                                <label style={styles.label}>Rol *</label>
                                <select style={styles.input} name="rol" value={formData.rol} onChange={handleChange}>
                                    <option value="admin">Administrator</option>
                                    <option value="registratura">Registratură</option>
                                    <option value="medical">Personal medical</option>
                                    <option value="urgente">Urgențe</option>
                                </select>
                            </div>
                        </div>
                        <button style={styles.submitButton} type="submit">Salvează utilizator</button>
                    </form>
                </div>
            )}

            <div style={styles.card}>
                <table style={styles.table}>
                    <thead>
                        <tr style={styles.tableHeader}>
                            <th style={styles.th}>Username</th>
                            <th style={styles.th}>Nume complet</th>
                            <th style={styles.th}>Email</th>
                            <th style={styles.th}>Rol</th>
                            <th style={styles.th}>Status</th>
                            <th style={styles.th}>Acțiuni</th>
                        </tr>
                    </thead>
                    <tbody>
                        {utilizatori.map((u) => (
                            <tr key={u.id} style={styles.row}>
                                <td style={styles.td}>{u.username}</td>
                                <td style={styles.td}>{u.first_name} {u.last_name}</td>
                                <td style={styles.td}>{u.email || '-'}</td>
                                <td style={styles.td}>
                                    <span style={
                                        u.rol === 'admin' ? styles.badgeAdmin :
                                        u.rol === 'registratura' ? styles.badgeReg :
                                        u.rol === 'urgente' ? styles.badgeUrgente :
                                        styles.badgeMed
                                    }>
                                        {rolLabel(u.rol)}
                                    </span>
                                </td>
                                <td style={styles.td}>
                                    <span style={u.is_active ? styles.badgeActiv : styles.badgeInactiv}>
                                        {u.is_active ? 'Activ' : 'Inactiv'}
                                    </span>
                                </td>
                                <td style={styles.td}>
                                    <button style={styles.editButton} onClick={() => {
                                        setEditUser(u);
                                        setEditData({ ...u });
                                    }}>
                                        Editează
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

const styles = {
    container: { padding: '24px', maxWidth: '1100px', margin: '0 auto' },
    header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' },
    title: { color: 'white', margin: 0 },
    addButton: { padding: '8px 16px', backgroundColor: '#1a73e8', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '14px' },
    card: { backgroundColor: 'rgba(255,255,255,0.85)', borderRadius: '10px', padding: '24px', boxShadow: '0 4px 16px rgba(0,0,0,0.3)', marginBottom: '16px' },
    cardTitle: { color: '#333', marginBottom: '16px' },
    grid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' },
    inputGroup: { marginBottom: '12px' },
    label: { display: 'block', marginBottom: '6px', fontSize: '14px', color: '#333', fontWeight: '500' },
    input: { width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ddd', fontSize: '14px', boxSizing: 'border-box', backgroundColor: 'white' },
    submitButton: { padding: '10px 24px', backgroundColor: '#1a73e8', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '14px' },
    table: { width: '100%', borderCollapse: 'collapse' },
    tableHeader: { backgroundColor: '#1a73e8' },
    th: { padding: '12px 16px', color: 'white', textAlign: 'left', fontSize: '14px' },
    row: { borderBottom: '1px solid #eee' },
    td: { padding: '12px 16px', fontSize: '14px', color: '#333' },
    error: { color: '#c5221f', marginBottom: '16px' },
    editButton: { padding: '6px 12px', backgroundColor: '#e8f0fe', color: '#1a73e8', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '13px' },
    badgeAdmin: { backgroundColor: '#e8f0fe', color: '#1a73e8', padding: '4px 10px', borderRadius: '12px', fontSize: '12px' },
    badgeReg: { backgroundColor: '#fef7e0', color: '#b06000', padding: '4px 10px', borderRadius: '12px', fontSize: '12px' },
    badgeMed: { backgroundColor: '#e6f4ea', color: '#137333', padding: '4px 10px', borderRadius: '12px', fontSize: '12px' },
    badgeUrgente: { backgroundColor: '#fce8e6', color: '#c5221f', padding: '4px 10px', borderRadius: '12px', fontSize: '12px' },
    badgeActiv: { backgroundColor: '#e6f4ea', color: '#137333', padding: '4px 10px', borderRadius: '12px', fontSize: '12px' },
    badgeInactiv: { backgroundColor: '#fce8e6', color: '#c5221f', padding: '4px 10px', borderRadius: '12px', fontSize: '12px' },
    overlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 },
    modal: { backgroundColor: 'white', borderRadius: '12px', padding: '32px', maxWidth: '450px', width: '90%', boxShadow: '0 4px 20px rgba(0,0,0,0.3)' },
    modalTitle: { color: '#333', marginBottom: '16px', fontSize: '18px' },
    modalButtons: { display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '16px' },
    cancelBtn: { padding: '10px 20px', backgroundColor: 'white', color: '#333', border: '1px solid #ddd', borderRadius: '6px', cursor: 'pointer', fontSize: '14px' },
    confirmBtn: { padding: '10px 20px', backgroundColor: '#1a73e8', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '14px' },
};

export default Utilizatori;