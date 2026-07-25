import { useEffect } from 'react';

function Toast({ mesaj, tip = 'succes', onClose }) {
    useEffect(() => {
        const timer = setTimeout(() => {
            onClose();
        }, 3000);
        return () => clearTimeout(timer);
    }, []);

    const culoare = tip === 'succes' ? '#137333' : '#c5221f';
    const fundal = tip === 'succes' ? 'rgba(230,244,234,0.95)' : 'rgba(252,232,230,0.95)';

    return (
        <div style={{
            position: 'fixed',
            top: '80px',
            right: '24px',
            backgroundColor: fundal,
            color: culoare,
            padding: '14px 20px',
            borderRadius: '8px',
            boxShadow: '0 4px 16px rgba(0,0,0,0.2)',
            fontSize: '14px',
            fontWeight: '500',
            zIndex: 9999,
            border: `1px solid ${culoare}`,
            animation: 'slideIn 0.3s ease',
        }}>
            {mesaj}
        </div>
    );
}

export default Toast;