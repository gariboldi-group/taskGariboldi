// Mock Authentication System per testing
let isInitialized = false;

// Mock degli utenti
const mockUsers = [
    {
        uid: '1',
        email: 'andrea@gariboldi.com',
        password: 'andrea.gariboldi!',
        displayName: 'Andrea',
        role: 'employee',
        createdAt: new Date()
    },
    {
        uid: '2',
        email: 'leonardo@gariboldi.com',
        password: 'leonardo.gariboldi!',
        displayName: 'Leonardo',
        role: 'employee',
        createdAt: new Date()
    },
    {
        uid: '3',
        email: 'domenico@gariboldi.com',
        password: 'domenico.gariboldi!',
        displayName: 'Domenico',
        role: 'employee',
        createdAt: new Date()
    },
    {
        uid: '4',
        email: 'stefano@gariboldi.com',
        password: 'stefano.gariboldi!',
        displayName: 'Stefano',
        role: 'employee',
        createdAt: new Date()
    }
];

// Mock delle task
const mockTasks = [
    {
        id: 'task1',
        title: 'Aggiornamento software interno',
        description: 'Aggiornare tutti i computer aziendali alla versione più recente del software gestionale.',
        assignedTo: 'leonardo@gariboldi.com',
        createdBy: 'andrea@gariboldi.com',
        createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        priority: 'high',
        status: 'pending',
        isDeleted: false
    },
    {
        id: 'task2',
        title: 'Preparazione report trimestrale',
        description: 'Raccogliere dati e preparare il report delle performance del trimestre scorso.',
        assignedTo: 'domenico@gariboldi.com',
        createdBy: 'andrea@gariboldi.com',
        createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
        priority: 'critical',
        status: 'in-progress',
        isDeleted: false
    },
    {
        id: 'task3',
        title: 'Manutenzione server',
        description: 'Controllo e manutenzione periodica dei server aziendali.',
        assignedTo: 'stefano@gariboldi.com',
        createdBy: 'andrea@gariboldi.com',
        createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
        priority: 'medium',
        status: 'pending',
        isDeleted: false
    },
    {
        id: 'task4',
        title: 'Formazione nuovo personale',
        description: 'Organizzare sessione di formazione per i nuovi assunti.',
        assignedTo: 'andrea@gariboldi.com',
        createdBy: 'stefano@gariboldi.com',
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
        priority: 'high',
        status: 'pending',
        isDeleted: false
    }
];

// Mock Firebase Auth
const mockAuth = {
    currentUser: null,
    onAuthStateChanged: null,
    
    signInWithEmailAndPassword: function(email, password) {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                const user = mockUsers.find(u => 
                    u.email === email && u.password === password
                );
                
                if (user) {
                    this.currentUser = {
                        uid: user.uid,
                        email: user.email,
                        displayName: user.displayName
                    };
                    
                    // Salva nel localStorage
                    localStorage.setItem('user', JSON.stringify({
                        uid: user.uid,
                        email: user.email,
                        displayName: user.displayName,
                        role: user.role
                    }));
                    
                    resolve({
                        user: this.currentUser
                    });
                    
                    // Trigger auth state change
                    if (this.onAuthStateChanged) {
                        this.onAuthStateChanged(this.currentUser);
                    }
                } else {
                    reject({
                        code: 'auth/user-not-found',
                        message: 'Credenziali errate'
                    });
                }
            }, 500);
        });
    },
    
    signOut: function() {
        return new Promise((resolve) => {
            setTimeout(() => {
                this.currentUser = null;
                localStorage.removeItem('user');
                
                // Trigger auth state change
                if (this.onAuthStateChanged) {
                    this.onAuthStateChanged(null);
                }
                
                resolve();
            }, 300);
        });
    },
    
    setCustomUserClaims: function() {
        return Promise.resolve();
    },
    
    createUserWithEmailAndPassword: function(email, password) {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                const existingUser = mockUsers.find(u => u.email === email);
                if (existingUser) {
                    reject({
                        code: 'auth/email-already-in-use',
                        message: 'Email già registrata'
                    });
                    return;
                }
                
                const newUser = {
                    uid: `mock_${Date.now()}`,
                    email: email,
                    password: password,
                    displayName: email.split('@')[0],
                    role: 'employee',
                    createdAt: new Date()
                };
                
                mockUsers.push(newUser);
                this.currentUser = {
                    uid: newUser.uid,
                    email: newUser.email,
                    displayName: newUser.displayName
                };
                
                resolve({
                    user: this.currentUser
                });
            }, 500);
        });
    }
};

// Mock Firebase Firestore
const mockDb = {
    collection: function(name) {
        return {
            doc: function(id) {
                return {
                    get: function() {
                        return new Promise((resolve) => {
                            setTimeout(() => {
                                let data = null;
                                
                                if (name === 'users') {
                                    data = mockUsers.find(u => u.email === id || u.uid === id);
                                } else if (name === 'tasks') {
                                    data = mockTasks.find(t => t.id === id);
                                }
                                
                                resolve({
                                    exists: !!data,
                                    data: () => data,
                                    id: id
                                });
                            }, 300);
                        });
                    },
                    
                    set: function(data) {
                        return new Promise((resolve) => {
                            setTimeout(() => {
                                if (name === 'users') {
                                    const index = mockUsers.findIndex(u => u.email === id || u.uid === id);
                                    if (index !== -1) {
                                        mockUsers[index] = { ...mockUsers[index], ...data };
                                    } else {
                                        mockUsers.push({ uid: id, ...data });
                                    }
                                }
                                resolve();
                            }, 300);
                        });
                    },
                    
                    update: function(data) {
                        return new Promise((resolve) => {
                            setTimeout(() => {
                                if (name === 'users') {
                                    const user = mockUsers.find(u => u.email === id || u.uid === id);
                                    if (user) {
                                        Object.assign(user, data);
                                    }
                                } else if (name === 'tasks') {
                                    const task = mockTasks.find(t => t.id === id);
                                    if (task) {
                                        Object.assign(task, data);
                                    }
                                }
                                resolve();
                            }, 300);
                        });
                    },
                    
                    delete: function() {
                        return new Promise((resolve) => {
                            setTimeout(() => {
                                if (name === 'tasks') {
                                    const index = mockTasks.findIndex(t => t.id === id);
                                    if (index !== -1) {
                                        mockTasks.splice(index, 1);
                                    }
                                }
                                resolve();
                            }, 300);
                        });
                    }
                };
            },
            
            where: function() {
                return this;
            },
            
            orderBy: function() {
                return this;
            },
            
            limit: function() {
                return this;
            },
            
            get: function() {
                return new Promise((resolve) => {
                    setTimeout(() => {
                        let data = [];
                        
                        if (name === 'users') {
                            data = mockUsers.map(u => ({
                                id: u.uid,
                                data: () => u
                            }));
                        } else if (name === 'tasks') {
                            data = mockTasks.map(t => ({
                                id: t.id,
                                data: () => t
                            }));
                        }
                        
                        resolve({
                            forEach: function(callback) {
                                data.forEach(item => callback(item));
                            },
                            empty: data.length === 0,
                            docs: data
                        });
                    }, 300);
                });
            },
            
            add: function(data) {
                return new Promise((resolve) => {
                    setTimeout(() => {
                        const newTask = {
                            id: `task_${Date.now()}`,
                            ...data
                        };
                        mockTasks.push(newTask);
                        resolve({
                            id: newTask.id
                        });
                    }, 300);
                });
            }
        };
    }
};

// Sostituisci Firebase con i mock se non è configurato
if (!window.firebaseInitialized) {
    window.firebase = {
        auth: () => mockAuth,
        firestore: () => mockDb,
        initializeApp: function() {
            isInitialized = true;
            console.log('Mock Firebase inizializzato');
        }
    };
    
    window.firebaseInitialized = true;
}