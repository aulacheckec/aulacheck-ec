import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  useEffect(() => {
    // Cargar datos del usuario guardados en LocalStorage al iniciar sesión
    const savedUser = localStorage.getItem('aulacheck_user');
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (e) {
        console.error("Error al parsear usuario de localStorage", e);
      }
    }
  }, []);

  const loginUser = (userData, token) => {
    localStorage.setItem('aulacheck_token', token);
    localStorage.setItem('aulacheck_user', JSON.stringify(userData));
    setUser(userData);
  };

  const logoutUser = () => {
    localStorage.removeItem('aulacheck_token');
    localStorage.removeItem('aulacheck_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, setUser, loginUser, logoutUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);