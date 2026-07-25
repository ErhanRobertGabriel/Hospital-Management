import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import Login from './pages/Login';
import Pacienti from './pages/Pacienti';
import AdaugaPacient from './pages/AdaugaPacient';
import DetaliiPacient from './pages/DetaliiPacient';
import Resurse from './pages/Resurse';
import AdaugaInternare from './pages/AdaugaInternare';
import Navbar from './components/Navbar';
import Rapoarte from './pages/Rapoarte';
import Utilizatori from './pages/Utilizatori';
import Internari from './pages/Internari';
import AdaugaResurse from './pages/AdaugaResurse';
import EditeazaPacient from './pages/EditeazaPacient';
import IstoricModificari from './pages/IstoricModificari';
import TriajUrgente from './pages/TriajUrgente';

function PrivateRoute({ children }) {
    return localStorage.getItem('access_token') ? children : <Navigate to="/login" />;
}

const pageVariants = {
    initial: { opacity: 0, scale: 0.98 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.98 },
};

const pageTransition = {
    duration: 0.4,
    ease: 'easeInOut',
};

function AnimatedPage({ children }) {
    return (
        <motion.div
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={pageTransition}
            style={{ minHeight: '100vh' }}
        >
            {children}
        </motion.div>
    );
}

function Layout() {
    const location = useLocation();
    const showNavbar = location.pathname !== '/login';

    return (
        <>
            {showNavbar && localStorage.getItem('access_token') && <Navbar />}
            <AnimatePresence mode="wait">
                <Routes location={location} key={location.pathname}>
                    <Route path="/login" element={<AnimatedPage><Login /></AnimatedPage>} />
                    <Route path="/pacienti" element={<PrivateRoute><AnimatedPage><Pacienti /></AnimatedPage></PrivateRoute>} />
                    <Route path="/pacienti/adauga" element={<PrivateRoute><AnimatedPage><AdaugaPacient /></AnimatedPage></PrivateRoute>} />
                    <Route path="/pacienti/:id" element={<PrivateRoute><AnimatedPage><DetaliiPacient /></AnimatedPage></PrivateRoute>} />
                    <Route path="/pacienti/:id/editeaza" element={<PrivateRoute><AnimatedPage><EditeazaPacient /></AnimatedPage></PrivateRoute>} />
                    <Route path="/resurse" element={<PrivateRoute><AnimatedPage><Resurse /></AnimatedPage></PrivateRoute>} />
                    <Route path="/resurse/adauga" element={<PrivateRoute><AnimatedPage><AdaugaResurse /></AnimatedPage></PrivateRoute>} />
                    <Route path="/internari" element={<PrivateRoute><AnimatedPage><Internari /></AnimatedPage></PrivateRoute>} />
                    <Route path="/internari/adauga" element={<PrivateRoute><AnimatedPage><AdaugaInternare /></AnimatedPage></PrivateRoute>} />
                    <Route path="/rapoarte" element={<PrivateRoute><AnimatedPage><Rapoarte /></AnimatedPage></PrivateRoute>} />
                    <Route path="/utilizatori" element={<PrivateRoute><AnimatedPage><Utilizatori /></AnimatedPage></PrivateRoute>} />
                    <Route path="/istoric" element={<PrivateRoute><AnimatedPage><IstoricModificari /></AnimatedPage></PrivateRoute>} />
                    <Route path="/urgente" element={<PrivateRoute><AnimatedPage><TriajUrgente /></AnimatedPage></PrivateRoute>} />
                    <Route path="/" element={<Navigate to="/pacienti" />} />
                </Routes>
            </AnimatePresence>
        </>
    );
}

function App() {
    return (
        <BrowserRouter>
            <Layout />
        </BrowserRouter>
    );
}

export default App;