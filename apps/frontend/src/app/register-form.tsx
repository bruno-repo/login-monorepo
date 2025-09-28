import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

interface RegisterFormData {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

interface RegisterFormProps {
  onRegisterSuccess?: (data: RegisterFormData) => void;
  onRegisterError?: (error: string) => void;
}

export function RegisterForm({ onRegisterSuccess, onRegisterError }: RegisterFormProps) {
  const navigate = useNavigate();
  const [formData, setFormData] = useState<RegisterFormData>({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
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

  const validateForm = (): string[] => {
    const validationErrors: string[] = [];

    if (!formData.name.trim()) {
      validationErrors.push('Name is required');
    }

    if (!formData.email.trim()) {
      validationErrors.push('Email is required');
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      validationErrors.push('Email is invalid');
    }

    if (!formData.password) {
      validationErrors.push('Password is required');
    } else if (formData.password.length < 6) {
      validationErrors.push('Password must be at least 6 characters');
    }

    if (!formData.confirmPassword) {
      validationErrors.push('Confirm password is required');
    } else if (formData.password !== formData.confirmPassword) {
      validationErrors.push('Passwords do not match');
    }

    return validationErrors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrors([]);

    try {
      // Client-side validation
      const validationErrors = validateForm();
      if (validationErrors.length > 0) {
        setErrors(validationErrors);
        setIsLoading(false);
        return;
      }

      // Send register request to backend
      const response = await fetch('http://localhost:3000/api/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (result.success) {
        onRegisterSuccess?.(result);
        // Navigate to home page after successful registration
        navigate('/');
      } else {
        setErrors([result.message]);
        onRegisterError?.(result.message);
      }
    } catch (error) {
      const errorMessage = 'Registration failed. Please try again.';
      setErrors([errorMessage]);
      onRegisterError?.(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="register-form">
      <div className="form-header">
        <Link to="/" className="back-button">
          ← Back
        </Link>
        <h2>Register</h2>
      </div>
      
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="name">Full Name:</label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            required
            className="form-input"
            placeholder="Enter your full name"
          />
        </div>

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

        <div className="form-group">
          <label htmlFor="confirmPassword">Confirm Password:</label>
          <input
            type="password"
            id="confirmPassword"
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleInputChange}
            required
            className="form-input"
            placeholder="Confirm your password"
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
          {isLoading ? 'Registering...' : 'Register'}
        </button>
      </form>

      <div className="test-credentials">
        <strong>Registration Requirements:</strong>
        <br />
        • Full name is required
        <br />
        • Valid email address
        <br />
        • Password must be at least 6 characters
        <br />
        • Passwords must match
      </div>
    </div>
  );
}

export default RegisterForm;
