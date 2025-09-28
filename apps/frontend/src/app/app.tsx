// Uncomment this line to use CSS modules
// import styles from './app.module.css';
// import NxWelcome from './nx-welcome';
import LoginForm from './login-form';

import { Route, Routes, Link } from 'react-router-dom';
import { useState } from 'react';
import { LoginResponse } from '../../../../libs/shared-types/src/index';

export function App() {
  const [user, setUser] = useState<LoginResponse['user'] | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const handleLoginSuccess = (response: LoginResponse) => {
    setUser(response.user || null);
    setIsLoggedIn(true);
    console.log('Login successful:', response);
  };

  const handleLoginError = (error: string) => {
    console.error('Login error:', error);
  };

  const handleLogout = () => {
    localStorage.removeItem('authToken');
    setUser(null);
    setIsLoggedIn(false);
  };

  return (
    <div>

      {/* START: routes */}
      {/* These routes and navigation have been generated for you */}
      {/* Feel free to move and update them to fit your needs */}
      <br />
      <hr />
      <br />
      <div role="navigation" className="navigation">
        <ul>
          <li>
            <Link to="/">Home</Link>
          </li>
          <li>
            <Link to="/login">Login</Link>
          </li>
        </ul>
      </div>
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
                </div>
              ) : (
                <div>
                  <div className="welcome-container">
                    <h1 className="welcome-title">Welcome to Our App</h1>
                    <p className="welcome-subtitle">
                      Please log in to access your account
                    </p>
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
          path="/login"
          element={
            <div>
              {isLoggedIn ? (
                <div>
                  <h2>Already logged in as {user?.name || user?.email}</h2>
                  <Link to="/">Go to Home</Link>
                </div>
              ) : (
                <LoginForm 
                  onLoginSuccess={handleLoginSuccess}
                  onLoginError={handleLoginError}
                />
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
