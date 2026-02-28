import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../contexts/UserContext';
import { projectAPI, donationAPI } from '../services/api';
import '../styles/global.css';
import '../styles/reset.css';
import '../styles/donation.css';

const Donation = () => {
  const [projects, setProjects] = useState([]);
  const [formData, setFormData] = useState({
    donorName: '',
    donorEmail: '',
    amount: '',
    currency: 'USD',
    paymentMethod: 'PayPal',
    project: '',
    anonymous: false,
    cardNumber: '',
    cardName: '',
    expiryDate: '',
    cvv: '',
    momoPhoneNumber: '',
    momoNetwork: '',
    paypalEmail: '',
    bankName: '',
    accountNumber: '',
    accountHolderName: '',
    routingNumber: ''
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [errors, setErrors] = useState({});
  const [projectsLoading, setProjectsLoading] = useState(true);
  
  const { user, isAuthenticated, login, register, logout } = useUser();
  const navigate = useNavigate();

  useEffect(() => {
    // Fetch projects for donation options
    const fetchProjects = async () => {
      setProjectsLoading(true);
      try {
        const response = await projectAPI.getProjects();
        setProjects(response.data);
      } catch (err) {
        console.error('Error fetching projects:', err);
        setError('Failed to load projects');
        // Set sample projects as fallback
        setProjects([
          { _id: 'sample1', title: 'Smart Solar-Powered Hubs', category: 'renewable-energy' },
          { _id: 'sample2', title: 'Recycling & Responsible Disposal', category: 'recycling' },
          { _id: 'sample3', title: 'Environmental Education', category: 'education' },
          { _id: 'sample4', title: 'Urban Green Spaces', category: 'green-spaces' }
        ]);
      } finally {
        setProjectsLoading(false);
      }
    };

    fetchProjects();
  }, []);

  useEffect(() => {
    // Pre-fill donor info if user is authenticated
    if (isAuthenticated && user) {
      setFormData(prev => ({
        ...prev,
        donorName: user.name,
        donorEmail: user.email
      }));
    }
  }, [isAuthenticated, user]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    // Format card number as user types
    let formattedValue = value;
    if (name === 'cardNumber') {
      formattedValue = value.replace(/\D/g, '').replace(/(\d{4})(?=\d)/g, '$1 ');
      formattedValue = formattedValue.substring(0, 19); // Max length with spaces
    }
    
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : formattedValue
    }));
    
    // Clear the specific field error when user starts typing
    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.donorName.trim()) {
      newErrors.donorName = 'Name is required';
    }

    if (!formData.donorEmail.trim()) {
      newErrors.donorEmail = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.donorEmail)) {
      newErrors.donorEmail = 'Email is invalid';
    }

    if (!formData.amount || parseFloat(formData.amount) <= 0) {
      newErrors.amount = 'Amount must be greater than 0';
    }

    if (!formData.project) {
      newErrors.project = 'Please select a project';
    }

    // Validate card information if using credit card
    if (formData.paymentMethod === 'Visa' || formData.paymentMethod === 'MasterCard') {
      if (!formData.cardNumber || formData.cardNumber.replace(/\s/g, '').length !== 16) {
        newErrors.cardNumber = 'Valid card number is required (16 digits)';
      }
      if (!formData.cardName || formData.cardName.trim() === '') {
        newErrors.cardName = 'Cardholder name is required';
      }
      if (!formData.expiryDate || !/^(0[1-9]|1[0-2])\/?([0-9]{2})$/.test(formData.expiryDate)) {
        newErrors.expiryDate = 'Valid expiry date required (MM/YY)';
      }
      if (!formData.cvv || formData.cvv.length !== 3) {
        newErrors.cvv = 'Valid CVV required (3 digits)';
      }
    }

    // Validate Momo Pay information if selected
    if (formData.paymentMethod === 'Momo Pay') {
      if (!formData.momoPhoneNumber || formData.momoPhoneNumber.length < 10) {
        newErrors.momoPhoneNumber = 'Valid phone number is required';
      }
      if (!formData.momoNetwork) {
        newErrors.momoNetwork = 'Please select a network provider';
      }
    }

    // Validate PayPal information if selected
    if (formData.paymentMethod === 'PayPal') {
      if (!formData.paypalEmail) {
        newErrors.paypalEmail = 'PayPal email is required';
      } else if (!/\S+@\S+\.\S+/.test(formData.paypalEmail)) {
        newErrors.paypalEmail = 'PayPal email is invalid';
      }
    }

    // Validate Bank Transfer information if selected
    if (formData.paymentMethod === 'Bank Transfer') {
      if (!formData.bankName) {
        newErrors.bankName = 'Bank name is required';
      }
      if (!formData.accountNumber || formData.accountNumber.length < 10) {
        newErrors.accountNumber = 'Valid account number is required';
      }
      if (!formData.accountHolderName) {
        newErrors.accountHolderName = 'Account holder name is required';
      }
    }

    setErrors(newErrors);
    setError(Object.values(newErrors).join(', '));
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setError('');
    setSuccess(false);

    try {
      const donationData = {
        donorName: formData.anonymous ? 'Anonymous' : formData.donorName,
        donorEmail: formData.anonymous ? 'anonymous@ecoshift.org' : formData.donorEmail,
        amount: parseFloat(formData.amount),
        currency: formData.currency,
        paymentMethod: formData.paymentMethod,
        project: formData.project,
        anonymous: formData.anonymous
      };

      // Add payment information based on selected payment method
      if (formData.paymentMethod === 'Visa' || formData.paymentMethod === 'MasterCard') {
        donationData.cardInfo = {
          cardNumber: formData.cardNumber,
          cardName: formData.cardName,
          expiryDate: formData.expiryDate,
          cvv: formData.cvv
        };
      } else if (formData.paymentMethod === 'Momo Pay') {
        donationData.paymentInfo = {
          phoneNumber: formData.momoPhoneNumber,
          network: formData.momoNetwork
        };
      } else if (formData.paymentMethod === 'PayPal') {
        donationData.paymentInfo = {
          email: formData.paypalEmail
        };
      } else if (formData.paymentMethod === 'Bank Transfer') {
        donationData.paymentInfo = {
          bankName: formData.bankName,
          accountNumber: formData.accountNumber,
          accountHolderName: formData.accountHolderName,
          routingNumber: formData.routingNumber
        };
      }

      const response = await donationAPI.createDonation(donationData);
      
      if (response.success) {
        setSuccess(true);
        setFormData({
          donorName: isAuthenticated && user ? user.name : '',
          donorEmail: isAuthenticated && user ? user.email : '',
          amount: '',
          currency: 'USD',
          paymentMethod: 'PayPal',
          project: '',
          anonymous: false,
          cardNumber: '',
          cardName: '',
          expiryDate: '',
          cvv: '',
          momoPhoneNumber: '',
          momoNetwork: '',
          paypalEmail: '',
          bankName: '',
          accountNumber: '',
          accountHolderName: '',
          routingNumber: ''
        });
        
        // Redirect after a delay
        setTimeout(() => {
          navigate('/');
        }, 3000);
      }
    } catch (err) {
      console.error('Donation error:', err);
      setError(err.response?.data?.message || 'Failed to process donation');
    } finally {
      setLoading(false);
    }
  };

  const [showAuthSection, setShowAuthSection] = useState(!isAuthenticated); // Show auth section if not authenticated
  const [authMode, setAuthMode] = useState('signin'); // 'signin' or 'signup'

  const [signupData, setSignupData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    isAdmin: false
  });
  const [signupErrors, setSignupErrors] = useState({});

  const handleSignupChange = (e) => {
    const { name, value, type, checked } = e.target;
    setSignupData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSignup = async (e) => {
    e.preventDefault();

    // Validate form
    const newErrors = {};
    if (!signupData.name.trim()) {
      newErrors.name = 'Name is required';
    }
    if (!signupData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(signupData.email)) {
      newErrors.email = 'Email is invalid';
    }
    if (!signupData.password) {
      newErrors.password = 'Password is required';
    } else if (signupData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    if (signupData.password !== signupData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setSignupErrors(newErrors);

    if (Object.keys(newErrors).length === 0) {
      const result = await register(signupData.name, signupData.email, signupData.password, signupData.isAdmin ? 'admin' : 'user');
      if (result.success) {
        // Automatically proceed to donation after successful signup
        setShowAuthSection(false);
        // Scroll to donation form after successful registration
        setTimeout(() => {
          const donationForm = document.querySelector('.donation-form');
          if (donationForm) {
            donationForm.scrollIntoView({ behavior: 'smooth' });
          }
        }, 100);
      } else {
        setError(result.message || 'Registration failed');
      }
    }
  };

  // Show the main donation page with authentication section if not authenticated
  return (
    <div className="donation-page">
      <div className="container">
        <div className="donation-container">
          <div className="donation-header">
            <h1>Make a Donation</h1>
            <p>Support our environmental initiatives and help create a sustainable future</p>
          </div>

          {/* Authentication Section - Only shown if not authenticated */}
          {!isAuthenticated && showAuthSection && (
            <div className="auth-section">
              <div className="auth-toggle">
                <button 
                  className={`auth-tab ${authMode === 'signin' ? 'active' : ''}`}
                  onClick={() => setAuthMode('signin')}
                >
                  Sign In
                </button>
                <button 
                  className={`auth-tab ${authMode === 'signup' ? 'active' : ''}`}
                  onClick={() => setAuthMode('signup')}
                >
                  Sign Up
                </button>
              </div>

              {authMode === 'signin' ? (
                <div className="auth-form">
                  <h2>Welcome Back</h2>
                  <p>Sign in to continue with your donation</p>
                  
                  <form onSubmit={async (e) => {
                    e.preventDefault();
                    const email = e.target.email.value;
                    const password = e.target.password.value;
                    const result = await login(email, password);
                    if (result.success) {
                      setShowAuthSection(false);
                      // Scroll to donation form after successful login
                      setTimeout(() => {
                        const donationForm = document.querySelector('.donation-form');
                        if (donationForm) {
                          donationForm.scrollIntoView({ behavior: 'smooth' });
                        }
                      }, 100);
                    } else {
                      setError(result.message || 'Sign in failed');
                    }
                  }}>
                    {error && <div className="error-message">{error}</div>}

                    <div className="form-group">
                      <label htmlFor="email">Email Address</label>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        placeholder="Enter your email"
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="password">Password</label>
                      <input
                        type="password"
                        id="password"
                        name="password"
                        placeholder="Enter your password"
                        required
                      />
                    </div>

                    <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
                      {loading ? 'Signing In...' : 'Sign In'}
                    </button>

                    <div className="auth-footer">
                      <p>
                        Don't have an account?{' '}
                        <button 
                          type="button" 
                          className="auth-link"
                          onClick={() => setAuthMode('signup')}
                        >
                          Sign Up
                        </button>
                      </p>
                    
                      <button 
                        type="button" 
                        className="btn btn-outline btn-full"
                        onClick={() => {
                          setShowAuthSection(false);
                          // Scroll to donation form after clicking continue as guest
                          setTimeout(() => {
                            const donationForm = document.querySelector('.donation-form');
                            if (donationForm) {
                              donationForm.scrollIntoView({ behavior: 'smooth' });
                            }
                          }, 100);
                        }}
                      >
                        Continue as Guest
                      </button>
                    </div>
                  </form>
                </div>
              ) : (
                <div className="auth-form">
                  <h2>Create Account</h2>
                  <p>Join us in making a difference</p>
                  
                  <form onSubmit={handleSignup}>
                    {error && <div className="error-message">{error}</div>}

                    <div className="form-group">
                      <label htmlFor="name">Full Name</label>
                      <input
                        type="text"
                        id="name"
                        name="name"
                        value={signupData.name}
                        onChange={handleSignupChange}
                        className={signupErrors.name ? 'error' : ''}
                        placeholder="Enter your full name"
                      />
                      {signupErrors.name && <span className="error-text">{signupErrors.name}</span>}
                    </div>

                    <div className="form-group">
                      <label htmlFor="email">Email Address</label>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        value={signupData.email}
                        onChange={handleSignupChange}
                        className={signupErrors.email ? 'error' : ''}
                        placeholder="Enter your email"
                      />
                      {signupErrors.email && <span className="error-text">{signupErrors.email}</span>}
                    </div>

                    <div className="form-group">
                      <label htmlFor="password">Password</label>
                      <input
                        type="password"
                        id="password"
                        name="password"
                        value={signupData.password}
                        onChange={handleSignupChange}
                        className={signupErrors.password ? 'error' : ''}
                        placeholder="Create a password"
                      />
                      {signupErrors.password && <span className="error-text">{signupErrors.password}</span>}
                    </div>

                    <div className="form-group">
                      <label htmlFor="confirmPassword">Confirm Password</label>
                      <input
                        type="password"
                        id="confirmPassword"
                        name="confirmPassword"
                        value={signupData.confirmPassword}
                        onChange={handleSignupChange}
                        className={signupErrors.confirmPassword ? 'error' : ''}
                        placeholder="Confirm your password"
                      />
                      {signupErrors.confirmPassword && <span className="error-text">{signupErrors.confirmPassword}</span>}
                    </div>

                    <div className="form-group checkbox-group">
                      <label className="checkbox-label">
                        <input
                          type="checkbox"
                          name="isAdmin"
                          checked={signupData.isAdmin}
                          onChange={handleSignupChange}
                        />
                        <span className="checkmark"></span>
                        Register as Administrator
                      </label>
                    </div>

                    <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
                      {loading ? 'Creating Account...' : 'Sign Up'}
                    </button>

                    <div className="auth-footer">
                      <p>
                        Already have an account?{' '}
                        <button 
                          type="button" 
                          className="auth-link"
                          onClick={() => setAuthMode('signin')}
                        >
                          Sign In
                        </button>
                      </p>
                      
                      <button 
                        type="button" 
                        className="btn btn-outline btn-full"
                        onClick={() => {
                          setShowAuthSection(false);
                          // Scroll to donation form after clicking continue as guest
                          setTimeout(() => {
                            const donationForm = document.querySelector('.donation-form');
                            if (donationForm) {
                              donationForm.scrollIntoView({ behavior: 'smooth' });
                            }
                          }, 100);
                        }}
                      >
                        Continue as Guest
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </div>
          )}

          {/* User Info - Shown when authenticated */}
          {isAuthenticated && (
            <div className="user-info">
              <p>Signed in as: <strong>{user?.name}</strong> (<em>{user?.role}</em>)</p>
              <button 
                className="btn btn-sm btn-outline"
                onClick={() => {
                  logout();
                  setShowAuthSection(true);
                  setAuthMode('signin');
                }}
              >
                Change Account
              </button>
            </div>
          )}

          {/* Donation Form - Only shown when authenticated or when guest continues */}
          {isAuthenticated || (!isAuthenticated && !showAuthSection) ? (
            success ? (
              <div className="success-message">
                <h2>Thank You for Your Donation!</h2>
                <p>Your contribution will make a real impact on our environmental projects.</p>
                <p>Redirecting to home page...</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="donation-form">
                {error && <div className="error-message">{error}</div>}

                <div className="form-row">
                  <div className="form-group half-width">
                    <label htmlFor="donorName">Full Name</label>
                    <input
                      type="text"
                      id="donorName"
                      name="donorName"
                      value={formData.donorName}
                      onChange={handleChange}
                      disabled={isAuthenticated && user}
                      placeholder={isAuthenticated && user ? user.name : "Enter your full name"}
                    />
                  </div>

                  <div className="form-group half-width">
                    <label htmlFor="donorEmail">Email Address</label>
                    <input
                      type="email"
                      id="donorEmail"
                      name="donorEmail"
                      value={formData.donorEmail}
                      onChange={handleChange}
                      disabled={isAuthenticated && user}
                      placeholder={isAuthenticated && user ? user.email : "Enter your email"}
                    />
                  </div>
                </div>

                {/* Modern Donation Tiers */}
                <div className="donation-tiers-section">
                  <div className="section-header">
                    <h3>Choose Your Impact Level</h3>
                    <p>Select a preset donation amount or enter your own</p>
                  </div>
                                  
                  <div className="donation-tiers-grid">
                    <div className={`donation-tier-card ${formData.amount === '50' ? 'selected' : ''}`} onClick={() => setFormData({...formData, amount: '50'})}>
                      <div className="tier-header">
                        <div className="tier-name">Starter</div>
                        <div className="tier-price">₵50</div>
                        <div className="tier-popular">Community Support</div>
                      </div>
                      <div className="tier-features">
                        <div className="feature-item">
                          <i className="fas fa-check-circle"></i>
                          <span>Educational workshop funding</span>
                        </div>
                        <div className="feature-item">
                          <i className="fas fa-check-circle"></i>
                          <span>Local volunteer training</span>
                        </div>
                        <div className="feature-item">
                          <i className="fas fa-check-circle"></i>
                          <span>Community outreach materials</span>
                        </div>
                      </div>
                      <div className="tier-select-btn">
                        <i className="fas fa-arrow-right"></i>
                      </div>
                    </div>
                                    
                    <div className={`donation-tier-card featured ${formData.amount === '150' ? 'selected' : ''}`} onClick={() => setFormData({...formData, amount: '150'})}>
                      <div className="tier-tag popular">Most Popular</div>
                      <div className="tier-header">
                        <div className="tier-name">Project Impact</div>
                        <div className="tier-price">₵150</div>
                        <div className="tier-popular">Maximum Effect</div>
                      </div>
                      <div className="tier-features">
                        <div className="feature-item">
                          <i className="fas fa-check-circle"></i>
                          <span>Smart hub operational support</span>
                        </div>
                        <div className="feature-item">
                          <i className="fas fa-check-circle"></i>
                          <span>Staff training programs</span>
                        </div>
                        <div className="feature-item">
                          <i className="fas fa-check-circle"></i>
                          <span>Environmental monitoring systems</span>
                        </div>
                        <div className="feature-item">
                          <i className="fas fa-check-circle"></i>
                          <span>Community development initiatives</span>
                        </div>
                      </div>
                      <div className="tier-select-btn">
                        <i className="fas fa-arrow-right"></i>
                      </div>
                    </div>
                                    
                    <div className={`donation-tier-card ${formData.amount === '500' ? 'selected' : ''}`} onClick={() => setFormData({...formData, amount: '500'})}>
                      <div className="tier-header">
                        <div className="tier-name">Major Initiative</div>
                        <div className="tier-price">₵500</div>
                        <div className="tier-popular">Premium Support</div>
                      </div>
                      <div className="tier-features">
                        <div className="feature-item">
                          <i className="fas fa-check-circle"></i>
                          <span>New smart hub installation</span>
                        </div>
                        <div className="feature-item">
                          <i className="fas fa-check-circle"></i>
                          <span>6 months community support</span>
                        </div>
                        <div className="feature-item">
                          <i className="fas fa-check-circle"></i>
                          <span>Comprehensive environmental program</span>
                        </div>
                        <div className="feature-item">
                          <i className="fas fa-check-circle"></i>
                          <span>Research and development</span>
                        </div>
                      </div>
                      <div className="tier-select-btn">
                        <i className="fas fa-arrow-right"></i>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="form-row">
                  <div className="form-group half-width">
                    <label htmlFor="amount">Or Enter Custom Amount ($)</label>
                    <input
                      type="number"
                      id="amount"
                      name="amount"
                      value={formData.amount}
                      onChange={handleChange}
                      min="1"
                      step="0.01"
                      placeholder="Enter custom amount"
                    />
                    {errors.amount && <span className="error-text">{errors.amount}</span>}
                  </div>
                  
                  <div className="form-group half-width">
                    <label htmlFor="currency">Currency</label>
                    <select
                      id="currency"
                      name="currency"
                      value={formData.currency}
                      onChange={handleChange}
                    >
                      <option value="USD">USD</option>
                      <option value="EUR">EUR</option>
                      <option value="GBP">GBP</option>
                      <option value="GHS">GHS</option>
                      <option value="RWF">RWF</option>
                      <option value="KES">KES</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="project">Choose a Project</label>
                  <select
                    id="project"
                    name="project"
                    value={formData.project}
                    onChange={handleChange}
                    disabled={projectsLoading}
                  >
                    <option value="">Select a project to support</option>
                    {projectsLoading ? (
                      <option value="" disabled>Loading projects...</option>
                    ) : projects.length > 0 ? (
                      projects.map(project => (
                        <option key={project._id} value={project._id}>
                          {project.title} - {project.category.replace('-', ' ').toUpperCase()}
                        </option>
                      ))
                    ) : (
                      <>
                        <option value="" disabled>No projects available</option>
                        <option value="sample-waste" disabled>Create projects in admin panel</option>
                      </>
                    )}
                  </select>
                  {projectsLoading && (
                    <div className="loading-text">Loading projects...</div>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="paymentMethod">Payment Method</label>
                  <select
                    id="paymentMethod"
                    name="paymentMethod"
                    value={formData.paymentMethod}
                    onChange={handleChange}
                  >
                    <option value="PayPal">PayPal</option>
                    <option value="Visa">Visa</option>
                    <option value="MasterCard">MasterCard</option>
                    <option value="Momo Pay">Momo Pay</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                  </select>
                </div>

                {(formData.paymentMethod === 'Visa' || formData.paymentMethod === 'MasterCard') && (
                  <div className="payment-details-section">
                    <div className="section-header">
                      <h4>Credit Card Information</h4>
                      <p>Please enter your card details securely</p>
                    </div>
                    
                    <div className="secure-payment-badge">
                      <i className="fas fa-shield-alt"></i>
                      <span>Secured Payment</span>
                    </div>
                    
                    <div className="form-row">
                      <div className="form-group full-width">
                        <label htmlFor="cardNumber">Card Number</label>
                        <div className="card-number-input">
                          <input
                            type="text"
                            id="cardNumber"
                            name="cardNumber"
                            value={formData.cardNumber || ''}
                            onChange={handleChange}
                            placeholder="1234 5678 9012 3456"
                            maxLength="19"
                            pattern="\d{4} \d{4} \d{4} \d{4}"
                          />
                          <div className="card-icons">
                            <i className="fab fa-cc-visa"></i>
                            <i className="fab fa-cc-mastercard"></i>
                          </div>
                        </div>
                        {errors.cardNumber && <span className="error-text">{errors.cardNumber}</span>}
                      </div>
                    </div>

                    <div className="form-row">
                      <div className="form-group half-width">
                        <label htmlFor="cardName">Name on Card</label>
                        <input
                          type="text"
                          id="cardName"
                          name="cardName"
                          value={formData.cardName || ''}
                          onChange={handleChange}
                          placeholder="John Doe"
                        />
                        {errors.cardName && <span className="error-text">{errors.cardName}</span>}
                      </div>

                      <div className="form-group quarter-width">
                        <label htmlFor="expiryDate">Expiry Date</label>
                        <input
                          type="text"
                          id="expiryDate"
                          name="expiryDate"
                          value={formData.expiryDate || ''}
                          onChange={handleChange}
                          placeholder="MM/YY"
                          maxLength="5"
                        />
                        {errors.expiryDate && <span className="error-text">{errors.expiryDate}</span>}
                      </div>

                      <div className="form-group quarter-width">
                        <label htmlFor="cvv">CVV</label>
                        <input
                          type="text"
                          id="cvv"
                          name="cvv"
                          value={formData.cvv || ''}
                          onChange={handleChange}
                          placeholder="123"
                          maxLength="3"
                        />
                        {errors.cvv && <span className="error-text">{errors.cvv}</span>}
                      </div>
                    </div>
                  </div>
                )}

                {formData.paymentMethod === 'Momo Pay' && (
                  <div className="payment-details-section">
                    <div className="section-header">
                      <h4>Momo Pay Information</h4>
                      <p>Please enter your Momo Pay details</p>
                    </div>
                    
                    <div className="secure-payment-badge">
                      <i className="fas fa-mobile-alt"></i>
                      <span>Mobile Payment</span>
                    </div>
                    
                    <div className="form-row">
                      <div className="form-group half-width">
                        <label htmlFor="momoPhoneNumber">Phone Number</label>
                        <input
                          type="tel"
                          id="momoPhoneNumber"
                          name="momoPhoneNumber"
                          value={formData.momoPhoneNumber || ''}
                          onChange={handleChange}
                          placeholder="+233 xxx xxxx xxx"
                          pattern="[0-9+]{10,15}"
                        />
                        {errors.momoPhoneNumber && <span className="error-text">{errors.momoPhoneNumber}</span>}
                      </div>

                      <div className="form-group half-width">
                        <label htmlFor="momoNetwork">Network Provider</label>
                        <select
                          id="momoNetwork"
                          name="momoNetwork"
                          value={formData.momoNetwork || ''}
                          onChange={handleChange}
                        >
                          <option value="">Select network</option>
                          <option value="MTN">MTN</option>
                          <option value="Vodafone">Vodafone</option>
                          <option value="AirtelTigo">AirtelTigo</option>
                        </select>
                        {errors.momoNetwork && <span className="error-text">{errors.momoNetwork}</span>}
                      </div>
                    </div>
                  </div>
                )}

                {formData.paymentMethod === 'PayPal' && (
                  <div className="payment-details-section">
                    <div className="section-header">
                      <h4>PayPal Information</h4>
                      <p>Please enter your PayPal account details</p>
                    </div>
                    
                    <div className="secure-payment-badge">
                      <i className="fab fa-paypal"></i>
                      <span>Secure PayPal Payment</span>
                    </div>
                    
                    <div className="form-row">
                      <div className="form-group full-width">
                        <label htmlFor="paypalEmail">PayPal Email Address</label>
                        <input
                          type="email"
                          id="paypalEmail"
                          name="paypalEmail"
                          value={formData.paypalEmail || ''}
                          onChange={handleChange}
                          placeholder="your-email@example.com"
                        />
                        {errors.paypalEmail && <span className="error-text">{errors.paypalEmail}</span>}
                      </div>
                    </div>
                  </div>
                )}

                {formData.paymentMethod === 'Bank Transfer' && (
                  <div className="payment-details-section">
                    <div className="section-header">
                      <h4>Bank Transfer Information</h4>
                      <p>Please enter your bank account details</p>
                    </div>
                    
                    <div className="secure-payment-badge">
                      <i className="fas fa-university"></i>
                      <span>Bank Payment</span>
                    </div>
                    
                    <div className="form-row">
                      <div className="form-group half-width">
                        <label htmlFor="bankName">Bank Name</label>
                        <input
                          type="text"
                          id="bankName"
                          name="bankName"
                          value={formData.bankName || ''}
                          onChange={handleChange}
                          placeholder="Enter bank name"
                        />
                        {errors.bankName && <span className="error-text">{errors.bankName}</span>}
                      </div>

                      <div className="form-group half-width">
                        <label htmlFor="accountNumber">Account Number</label>
                        <input
                          type="text"
                          id="accountNumber"
                          name="accountNumber"
                          value={formData.accountNumber || ''}
                          onChange={handleChange}
                          placeholder="Enter account number"
                          pattern="[0-9]{10,20}"
                        />
                        {errors.accountNumber && <span className="error-text">{errors.accountNumber}</span>}
                      </div>
                    </div>

                    <div className="form-row">
                      <div className="form-group half-width">
                        <label htmlFor="accountHolderName">Account Holder Name</label>
                        <input
                          type="text"
                          id="accountHolderName"
                          name="accountHolderName"
                          value={formData.accountHolderName || ''}
                          onChange={handleChange}
                          placeholder="Account holder name"
                        />
                        {errors.accountHolderName && <span className="error-text">{errors.accountHolderName}</span>}
                      </div>

                      <div className="form-group half-width">
                        <label htmlFor="routingNumber">Routing Number (if applicable)</label>
                        <input
                          type="text"
                          id="routingNumber"
                          name="routingNumber"
                          value={formData.routingNumber || ''}
                          onChange={handleChange}
                          placeholder="Routing number"
                        />
                        {errors.routingNumber && <span className="error-text">{errors.routingNumber}</span>}
                      </div>
                    </div>
                  </div>
                )}

                <div className="form-group checkbox-group">
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      name="anonymous"
                      checked={formData.anonymous}
                      onChange={handleChange}
                    />
                    <span className="checkmark"></span>
                    Make this donation anonymously
                  </label>
                </div>

                <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
                  {loading ? 'Processing Donation...' : `Donate $${parseFloat(formData.amount || 0).toFixed(2)}`}
                </button>
              </form>
            )
          ) : null}

          <div className="donation-info">
            <h3>Why Donate?</h3>
            <ul>
              <li>Support environmental conservation projects</li>
              <li>Help communities develop sustainable solutions</li>
              <li>Contribute to renewable energy initiatives</li>
              <li>Fund educational programs about sustainability</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Donation;