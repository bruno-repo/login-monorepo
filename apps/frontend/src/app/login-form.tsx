import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { LoginRequest, LoginResponse, validateLoginRequest } from '../../../../libs/shared-types/src/index';

interface LoginFormProps {
  onLoginSuccess?: (response: LoginResponse) => void;
  onLoginError?: (error: string) => void;
}

export function LoginForm({ onLoginSuccess, onLoginError }: LoginFormProps) {
  const [formData, setFormData] = useState<LoginRequest>({
    email: '',
    password: ''
  });
  const [errors, setErrors] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear errors when user starts typing
    if (errors.length > 0) {
      setErrors([]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrors([]);

    try {
      // Client-side validation
      const validation = validateLoginRequest(formData);
      if (!validation.isValid) {
        setErrors(validation.errors);
        setIsLoading(false);
        return;
      }

      // Send login request to backend
      const response = await fetch('http://localhost:3000/api/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const result: LoginResponse = await response.json();

      if (result.success) {
        // Store token in localStorage (in real app, use secure storage)
        if (result.token) {
          localStorage.setItem('authToken', result.token);
        }
        onLoginSuccess?.(result);
      } else {
        setErrors([result.message]);
        onLoginError?.(result.message);
      }
    } catch (error) {
      const errorMessage = 'Network error. Please check your connection.';
      setErrors([errorMessage]);
      onLoginError?.(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-form">
      <div className="form-header">
        <Link to="/" className="back-button">
          ← Back
        </Link>
        <h2>Login</h2>
      </div>
      
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="email">Email:</label>
          <input
            type="email"
            id="email"
            name="email"
            value={formData.email}
            onChange={handleInputChange}
            required
            className="form-input"
            placeholder="Enter your email"
          />
        </div>

        <div className="form-group password">
          <label htmlFor="password">Password:</label>
          <input
            type="password"
            id="password"
            name="password"
            value={formData.password}
            onChange={handleInputChange}
            required
            className="form-input"
            placeholder="Enter your password"
          />
        </div>

        {errors.length > 0 && (
          <div className="error-message">
            <ul className="error-list">
              {errors.map((error, index) => (
                <li key={index}>{error}</li>
              ))}
            </ul>
          </div>
        )}

        <button
          type="submit"
          disabled={isLoading}
          className="login-button"
        >
          {isLoading ? 'Logging in...' : 'Login'}
        </button>
      </form>

      <div className="test-credentials">
        <strong>Test Credentials:</strong>
        <br />
        Email: user@example.com
        <br />
        Password: password123
        <br />
        <br />
        Email: admin@example.com
        <br />
        Password: admin123
      </div>
    </div>
  );
}

export default LoginForm;
