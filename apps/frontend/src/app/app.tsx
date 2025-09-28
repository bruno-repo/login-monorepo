// Uncomment this line to use CSS modules
// import styles from './app.module.css';
import NxWelcome from './nx-welcome';
import LoginForm from './login-form';
import RegisterForm from './register-form';

import { Route, Routes, Link } from 'react-router-dom';
import { useState } from 'react';
import { LoginResponse } from '../../../../libs/shared-types/src/index';

export function App() {
  const [user, setUser] = useState<LoginResponse['user'] | null>(() => {
    const storedUser = localStorage.getItem('userInfo');
    return storedUser ? JSON.parse(storedUser) : null;
  });
  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    return !!localStorage.getItem('authToken');
  });

  const handleLoginSuccess = (response: LoginResponse) => {
    const userInfo = response.user || null;
    setUser(userInfo);
    setIsLoggedIn(true);
    
    // Store user info in localStorage
    if (userInfo) {
      localStorage.setItem('userInfo', JSON.stringify(userInfo));
    }
    
    console.log('Login successful:', response);
  };

  const handleLoginError = (error: string) => {
    console.error('Login error:', error);
  };

  const handleLogout = () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('userInfo');
    setUser(null);
    setIsLoggedIn(false);
  };

  const handleRegisterSuccess = (data: any) => {
    console.log('Registration successful:', data);
    
    // Auto-login the user after successful registration
    if (data.user) {
      setUser(data.user);
      setIsLoggedIn(true);
      
      // Store user info and token in localStorage
      localStorage.setItem('userInfo', JSON.stringify(data.user));
      // Generate a simple token for the new user
      const token = `token_${data.user.id}_${Date.now()}`;
      localStorage.setItem('authToken', token);
    }
  };

  const handleRegisterError = (error: string) => {
    console.error('Registration error:', error);
  };

  return (
    <div>
      {/* START: routes */}
      {/* These routes and navigation have been generated for you */}
      {/* Feel free to move and update them to fit your needs */}
      <br />
      <hr />
      <br />

      <Routes>
        <Route
          path="/"
          element={
            <div>
              {isLoggedIn ? (
                <div className="logged-in-container">
                  <h2>Welcome, {user?.name || user?.email}!</h2>
                  <p>You are successfully logged in.</p>
                  <button onClick={handleLogout} className="logout-button">
                    Logout
                  </button>
                  <NxWelcome title="@org/frontend" />

                </div>
              ) : (
                <div>
                  <div className="auth-buttons">
                    <Link to="/login" className="auth-button">
                      Login
                    </Link>
                    <Link to="/register" className="auth-button">
                      Register
                    </Link>
                  </div>
                  <NxWelcome title="Bruno's Page" />
                </div>
              )}
            </div>
          }
        />
        <Route
          path="/login"
          element={
            <div>
              {isLoggedIn ? (
                <div className="already-logged-in">
                  <h2>Already logged in as {user?.name || user?.email}</h2>
                  <p>You are currently logged in and can access all features.</p>
                  <div className="user-actions">
                    <Link to="/" className="action-button">Go to Home</Link>
                    <button onClick={handleLogout} className="action-button logout">Logout</button>
                  </div>
                </div>
              ) : (
                <div>
                  <div className="welcome-container">
                    <h1 className="welcome-title">Login</h1>
                  </div>
                  <LoginForm 
                    onLoginSuccess={handleLoginSuccess}
                    onLoginError={handleLoginError}
                  />
                </div>
              )}
            </div>
          }
        />
        <Route
          path="/register"
          element={
            <div>
              {isLoggedIn ? (
                <div className="already-logged-in">
                  <h2>Already logged in as {user?.name || user?.email}</h2>
                  <p>You are currently logged in and can access all features.</p>
                  <div className="user-actions">
                    <Link to="/" className="action-button">Go to Home</Link>
                    <button onClick={handleLogout} className="action-button logout">Logout</button>
                  </div>
                </div>
              ) : (
                <div>
                  <div className="welcome-container">
                    <h1 className="welcome-title">Register</h1>
                  </div>
                  <RegisterForm 
                    onRegisterSuccess={handleRegisterSuccess}
                    onRegisterError={handleRegisterError}
                  />
                </div>
              )}
            </div>
          }
        />
      </Routes>
      {/* END: routes */}
    </div>
  );
}

export default App;
