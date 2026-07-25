export function getUserFromToken() {
    const token = localStorage.getItem('access_token');
    if (!token) return null;

    try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        return payload;
    } catch {
        return null;
    }
}

export function getUserRol() {
    const user = getUserFromToken();
    return user?.rol || null;
}

export function isAdmin() {
    return getUserRol() === 'admin';
}

export function isRegistratura() {
    return ['admin', 'registratura'].includes(getUserRol());
}

export function isRegistraturaOnly() {
    return getUserRol() === 'registratura';
}

export function isMedical() {
    return ['admin', 'registratura', 'medical', 'urgente'].includes(getUserRol());
}

export function isMedicalOnly() {
    return getUserRol() === 'medical';
}

export function isUrgente() {
    return ['admin', 'urgente'].includes(getUserRol());
}

export function isUrgenteOnly() {
    return getUserRol() === 'urgente';
}