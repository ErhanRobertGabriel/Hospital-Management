import { useNavigate, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { isAdmin, isUrgenteOnly } from '../api/auth';
import { getUserFromToken } from '../api/auth';
import API from '../api/axios';

function Navbar() {
    const navigate = useNavigate();
    const location = useLocation();
    const user = getUserFromToken();
    const [internariActive, setInternariActive] = useState(0);

    useEffect(() => {
        fetchInternariActive();
    }, [location]);

    const fetchInternariActive = async () => {
        try {
            const response = await API.get('/internari/');
            const active = response.data.filter(i => i.status === 'activa').length;
            setInternariActive(active);
        } catch (err) {
            console.error(err);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        navigate('/login');
    };

    const isActive = (path) => location.pathname.startsWith(path);

    const labelRol = () => {
        if (user?.rol === 'admin') return 'Admin';
        if (user?.rol === 'registratura') return 'Registratura';
        if (user?.rol === 'urgente') return 'Urgente';
        return 'Medical';
    };

    return (
        <div style={styles.navbar}>
            <div style={styles.logo} onClick={() => navigate(user?.rol === 'urgente' ? '/urgente' : '/pacienti')}>
                Hospital Management
            </div>
            <div style={styles.links}>
                <button
                    style={{ ...styles.link, ...(isActive('/pacienti') ? styles.linkActive : {}) }}
                    onClick={() => navigate('/pacienti')}
                >
                    Pacienți
                </button>
                <button
                    style={{ ...styles.link, ...(isActive('/resurse') ? styles.linkActive : {}) }}
                    onClick={() => navigate('/resurse')}
                >
                    Secții și Paturi
                </button>
                <button
                    style={{ ...styles.link, ...(isActive('/internari') ? styles.linkActive : {}) }}
                    onClick={() => navigate('/internari')}
                >
                    Internări
                    {internariActive > 0 && (
                        <span style={styles.badge}>{internariActive}</span>
                    )}
                </button>
                <button
                    style={{ ...styles.link, ...(isActive('/rapoarte') ? styles.linkActive : {}) }}
                    onClick={() => navigate('/rapoarte')}
                >
                    Rapoarte
                </button>
                {isUrgenteOnly() && (
                    <button
                        style={{ ...styles.link, ...(isActive('/urgente') ? styles.linkActive : {}) }}
                        onClick={() => navigate('/urgente')}
                    >
                        Triaj Urgențe
                    </button>
                )}
                {isAdmin() && (
                    <button
                        style={{ ...styles.link, ...(isActive('/utilizatori') ? styles.linkActive : {}) }}
                        onClick={() => navigate('/utilizatori')}
                    >
                        Utilizatori
                    </button>
                )}
                {isAdmin() && (
                    <button
                        style={{ ...styles.link, ...(isActive('/istoric') ? styles.linkActive : {}) }}
                        onClick={() => navigate('/istoric')}
                    >
                        Istoric
                    </button>
                )}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span style={styles.username}>
                    {user?.username}
                </span>
                <button style={styles.logoutButton} onClick={handleLogout}>
                    Deconectare
                </button>
            </div>
        </div>
    );
}

const styles = {
    navbar: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 24px', height: '64px', background: 'linear-gradient(to bottom, #2196f3, #1a73e8)', boxShadow: '0 2px 8px rgba(0,0,0,0.2)' },
    logo: { color: 'white', fontWeight: '600', fontSize: '18px', cursor: 'pointer' },
    links: { display: 'flex', gap: '4px' },
    link: { position: 'relative', padding: '8px 16px', backgroundColor: 'transparent', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '14px' },
    linkActive: { backgroundColor: 'rgba(255,255,255,0.2)' },
    username: { color: 'white', fontSize: '14px', marginRight: '8px' },
    logoutButton: { padding: '8px 16px', backgroundColor: 'rgba(255,255,255,0.15)', color: 'white', border: '1px solid rgba(255,255,255,0.3)', borderRadius: '6px', cursor: 'pointer', fontSize: '14px' },
    badge: { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#ea4335', color: 'white', borderRadius: '50%', width: '18px', height: '18px', fontSize: '11px', fontWeight: '600', marginLeft: '6px' },
};

export default Navbar;