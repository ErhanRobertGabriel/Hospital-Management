function Spinner() {
    return (
        <div style={styles.container}>
            <div style={styles.spinner}></div>
            <p style={styles.text}>Se încarcă...</p>
        </div>
    );
}

const styles = {
    container: { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '60px' },
    spinner: {
        width: '48px',
        height: '48px',
        border: '4px solid rgba(255,255,255,0.3)',
        borderTop: '4px solid #1a73e8',
        borderRadius: '50%',
        animation: 'spin 0.8s linear infinite',
    },
    text: { color: 'white', marginTop: '16px', fontSize: '14px' },
};

export default Spinner;