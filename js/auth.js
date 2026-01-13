// auth.js - Gestione autenticazione con ruoli (admin + employee)

// Login con Firebase
async function loginUser(email, password) {
    try {
        console.log('🔐 Tentativo login per:', email);
        showNotification('Accesso in corso...', 'info');
        
        // Verifica che Firebase sia inizializzato
        if (!firebase.apps.length) {
            throw new Error('Firebase non inizializzato');
        }
        
        // Login con Firebase Authentication
        const userCredential = await firebase.auth().signInWithEmailAndPassword(email, password);
        const user = userCredential.user;
        
        console.log('✅ Login Firebase riuscito:', user.email);
        
        // Prova a ottenere dati aggiuntivi da Firestore
        let userData = {};
        try {
            const userDoc = await firebase.firestore()
                .collection('users')
                .doc(user.uid)
                .get();
            
            if (userDoc.exists) {
                userData = userDoc.data();
                console.log('📋 Dati Firestore:', userData);
            } else {
                console.log('⚠ Nessun documento utente in Firestore');
            }
        } catch (firestoreError) {
            console.warn('Errore Firestore:', firestoreError);
        }
        
        // ⭐ IMPORTANTE: Ottieni il ruolo dal database
        const userRole = userData.role || 'employee';
        
        // Salva dati utente in localStorage
        localStorage.setItem('user', JSON.stringify({
            uid: user.uid,
            email: user.email,
            displayName: userData.displayName || user.displayName || user.email.split('@')[0],
            role: userRole, // ⭐ Ruolo dal database
            createdAt: userData.createdAt || new Date().toISOString(),
            lastLogin: new Date().toISOString()
        }));
        
        showNotification(`Benvenuto ${userData.displayName || user.email}!`, 'success');
        
        // Reindirizza alla dashboard
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 1500);
        
    } catch (error) {
        console.error('❌ ERRORE LOGIN:', error);
        
        let errorMessage = 'Errore durante l\'accesso';
        
        switch (error.code) {
            case 'auth/user-not-found':
                errorMessage = 'Utente non trovato. Usa setup.html per crearlo.';
                break;
            case 'auth/wrong-password':
                errorMessage = 'Password errata.';
                break;
            case 'auth/invalid-email':
                errorMessage = 'Email non valida.';
                break;
            case 'auth/too-many-requests':
                errorMessage = 'Troppi tentativi. Riprova più tardi.';
                break;
            case 'auth/network-request-failed':
                errorMessage = 'Errore di rete. Verifica la connessione.';
                break;
            default:
                errorMessage = `Errore: ${error.message}`;
        }
        
        showNotification(errorMessage, 'error');
    }
}

// Logout
function logoutUser() {
    firebase.auth().signOut().then(() => {
        localStorage.removeItem('user');
        showNotification('Logout effettuato.', 'info');
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1000);
    }).catch((error) => {
        console.error('Errore logout:', error);
        showNotification('Errore durante il logout.', 'error');
    });
}

// ⭐ Controlla autenticazione CON controllo ruolo
function checkAuth(requiredRole = null) {
    return new Promise((resolve, reject) => {
        firebase.auth().onAuthStateChanged(async (user) => {
            if (!user) {
                console.log('❌ Utente non autenticato');
                showNotification('Devi effettuare il login', 'error');
                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 1500);
                reject('Non autenticato');
                return;
            }
            
            try {
                // Ottieni dati utente da Firestore
                const userDoc = await firebase.firestore()
                    .collection('users')
                    .doc(user.uid)
                    .get();
                
                const userData = userDoc.exists ? userDoc.data() : {};
                const role = userData.role || 'employee';
                
                console.log(`👤 Utente: ${user.email}, Ruolo: ${role}`);
                
                // ⭐ Controlla ruolo se specificato (per pagine admin)
                if (requiredRole && role !== requiredRole) {
                    console.log(`🚫 Accesso negato: ruolo ${role} non è ${requiredRole}`);
                    showNotification('Accesso non autorizzato per questa pagina.', 'error');
                    setTimeout(() => {
                        window.location.href = 'dashboard.html';
                    }, 2000);
                    reject('Ruolo non autorizzato');
                    return;
                }
                
                // Aggiorna localStorage
                localStorage.setItem('user', JSON.stringify({
                    uid: user.uid,
                    email: user.email,
                    displayName: userData.displayName || user.displayName || user.email.split('@')[0],
                    role: role,
                    lastLogin: new Date().toISOString()
                }));
                
                resolve({ 
                    user: user, 
                    role: role,
                    userData: userData 
                });
                
            } catch (error) {
                console.error('Errore controllo auth:', error);
                reject(error);
            }
        });
    });
}

// Funzione helper per ottenere utente corrente
function getCurrentUser() {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    return user.uid ? user : null;
}

// Verifica se l'utente è loggato
function isLoggedIn() {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    return !!(user.uid && user.email);
}

// Verifica se l'utente è admin
function isAdmin() {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    return user.role === 'admin';
}