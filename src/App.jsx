import { useState, useEffect } from 'react';
import { Users, UserPlus, Phone, Mail, Calendar, ClipboardList, CalendarClock, AlertCircle, CheckCircle2, Sun, Moon, Edit2, Trash2, LogOut, Lock, User } from 'lucide-react';
import { validateLeadForm } from './utils/validation';
import { CONFIG } from './config';

const decodeJwt = (token) => {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch (error) {
    console.error("Failed to decode JWT token", error);
    return null;
  }
};

function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('auth_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem('theme');
    if (saved !== null) {
      return saved === 'dark';
    }
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
    if (isDarkMode || !user) {
      document.body.classList.remove('light-mode');
    } else {
      document.body.classList.add('light-mode');
    }
  }, [isDarkMode, user]);

  const [leads, setLeads] = useState([]);

  useEffect(() => {
    if (user) {
      const savedLeads = localStorage.getItem(`leads_${user.email}`);
      if (savedLeads) {
        setLeads(JSON.parse(savedLeads));
      } else {
        setLeads([]);
      }
    } else {
      setLeads([]);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      localStorage.setItem(`leads_${user.email}`, JSON.stringify(leads));
    }
  }, [leads, user]);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    note: '',
    followUpDate: '',
    status: 'Interested'
  });

  const [editingLeadId, setEditingLeadId] = useState(null);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [showSuccess, setShowSuccess] = useState(false);

  // Authentication & Login States
  const [loginTab, setLoginTab] = useState('signin');
  const [authForm, setAuthForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [authErrors, setAuthErrors] = useState({});
  const [authTouched, setAuthTouched] = useState({});
  const [authSubmitMessage, setAuthSubmitMessage] = useState({ type: '', text: '' });
  
  // Google Authentication Integration States
  const [showGooglePopup, setShowGooglePopup] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [googleLoadingText, setGoogleLoadingText] = useState('Loading accounts...');
  const [googleFormMode, setGoogleFormMode] = useState('select');
  const [googleCustomUser, setGoogleCustomUser] = useState({ name: '', email: '' });
  const [showGoogleGuide, setShowGoogleGuide] = useState(false);

  // Real Google Sign-In Script Dynamic Loader
  useEffect(() => {
    const isConfigured = CONFIG.GOOGLE_CLIENT_ID && CONFIG.GOOGLE_CLIENT_ID !== "YOUR_GOOGLE_CLIENT_ID_GOES_HERE";
    if (isConfigured && !user) {
      const script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      script.onload = () => {
        initializeRealGoogleSignIn();
      };
      document.body.appendChild(script);

      return () => {
        document.body.removeChild(script);
      };
    }
  }, [user, isDarkMode]);

  const initializeRealGoogleSignIn = () => {
    if (typeof window.google === 'undefined') return;

    window.google.accounts.id.initialize({
      client_id: CONFIG.GOOGLE_CLIENT_ID,
      callback: handleGoogleCredentialResponse,
      cancel_on_tap_outside: false
    });

    const buttonDiv = document.getElementById('googleSignInBtnDiv');
    if (buttonDiv) {
      window.google.accounts.id.renderButton(buttonDiv, {
        theme: isDarkMode ? 'filled_black' : 'outline',
        size: 'large',
        width: 286,
        text: 'signin_with',
        shape: 'pill'
      });
    }

    // Trigger Google One Tap Login
    window.google.accounts.id.prompt();
  };

  const handleGoogleCredentialResponse = (response) => {
    const payload = decodeJwt(response.credential);
    if (payload) {
      const googleUser = {
        name: payload.name,
        email: payload.email,
        avatarUrl: payload.picture,
        provider: 'google'
      };
      localStorage.setItem('auth_user', JSON.stringify(googleUser));
      setUser(googleUser);
    }
  };

  // Seed default credential inside localstorage
  useEffect(() => {
    // Clear mock leads databases to ensure a completely fresh start
    localStorage.removeItem('leads_guest@skilllabs.com');
    localStorage.removeItem('leads_sittu.kumar@gmail.com');
    localStorage.removeItem('leads_kittu.dev@gmail.com');
    localStorage.removeItem('leads_anjaneya.intern@gmail.com');

    const existing = localStorage.getItem('registered_users');
    if (!existing) {
      const defaultUsers = [
        {
          name: 'Sittu Kumar',
          email: 'admin@skilllabs.com',
          password: 'password123',
          provider: 'email'
        }
      ];
      localStorage.setItem('registered_users', JSON.stringify(defaultUsers));
    }
  }, []);

  // Form input changes for Auth Form
  const handleAuthChange = (e) => {
    const { name, value } = e.target;
    const newForm = { ...authForm, [name]: value };
    setAuthForm(newForm);
    
    if (authTouched[name] || authErrors[name]) {
      const validationErrors = validateAuthForm(newForm);
      setAuthErrors(prev => ({ ...prev, [name]: validationErrors[name] || '' }));
    }
  };

  const handleAuthBlur = (name) => {
    setAuthTouched(prev => ({ ...prev, [name]: true }));
    const validationErrors = validateAuthForm(authForm);
    setAuthErrors(prev => ({ ...prev, [name]: validationErrors[name] || '' }));
  };

  const validateAuthForm = (formValues) => {
    const errs = {};
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    
    if (loginTab === 'signup') {
      if (!formValues.name.trim()) {
        errs.name = 'Full name is required';
      }
    }
    
    if (!formValues.email.trim()) {
      errs.email = 'Email address is required';
    } else if (!emailRegex.test(formValues.email.trim())) {
      errs.email = 'Invalid email address';
    }
    
    if (!formValues.password) {
      errs.password = 'Password is required';
    } else if (formValues.password.length < 6) {
      errs.password = 'Password must be at least 6 characters';
    }
    
    if (loginTab === 'signup') {
      if (!formValues.confirmPassword) {
        errs.confirmPassword = 'Confirm your password';
      } else if (formValues.confirmPassword !== formValues.password) {
        errs.confirmPassword = 'Passwords do not match';
      }
    }
    
    return errs;
  };

  const handleAuthSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validateAuthForm(authForm);
    const hasErrors = Object.keys(validationErrors).length > 0;

    if (hasErrors) {
      const allTouched = {};
      Object.keys(authForm).forEach(key => {
        allTouched[key] = true;
      });
      setAuthTouched(allTouched);
      setAuthErrors(validationErrors);
      return;
    }

    const registeredUsers = JSON.parse(localStorage.getItem('registered_users') || '[]');

    if (loginTab === 'signin') {
      // Find matching user
      const matched = registeredUsers.find(
        u => u.email.toLowerCase() === authForm.email.toLowerCase() && u.password === authForm.password
      );
      if (matched) {
        setAuthSubmitMessage({ type: 'success', text: 'Logging in successfully!' });
        setTimeout(() => {
          const loggedUser = { name: matched.name, email: matched.email, provider: 'email' };
          localStorage.setItem('auth_user', JSON.stringify(loggedUser));
          setUser(loggedUser);
          setAuthForm({ name: '', email: '', password: '', confirmPassword: '' });
          setAuthSubmitMessage({ type: '', text: '' });
          setAuthTouched({});
        }, 1000);
      } else {
        setAuthSubmitMessage({ type: 'danger', text: 'Invalid email or password' });
      }
    } else {
      // Sign Up
      const emailExists = registeredUsers.some(
        u => u.email.toLowerCase() === authForm.email.toLowerCase()
      );
      if (emailExists) {
        setAuthErrors(prev => ({ ...prev, email: 'Email address already registered' }));
        return;
      }

      const newUser = {
        name: authForm.name.trim(),
        email: authForm.email.trim(),
        password: authForm.password,
        provider: 'email'
      };

      const updatedUsers = [...registeredUsers, newUser];
      localStorage.setItem('registered_users', JSON.stringify(updatedUsers));
      
      setAuthSubmitMessage({ type: 'success', text: 'Account created successfully!' });
      
      setTimeout(() => {
        const loggedUser = { name: newUser.name, email: newUser.email, provider: 'email' };
        localStorage.setItem('auth_user', JSON.stringify(loggedUser));
        setUser(loggedUser);
        setAuthForm({ name: '', email: '', password: '', confirmPassword: '' });
        setAuthSubmitMessage({ type: '', text: '' });
        setAuthTouched({});
      }, 1000);
    }
  };

  const handleGuestLogin = () => {
    const guestUser = {
      name: 'Guest User',
      email: 'guest@skilllabs.com',
      provider: 'guest'
    };
    localStorage.setItem('auth_user', JSON.stringify(guestUser));
    setUser(guestUser);
  };

  const handleGoogleBtnClick = () => {
    const isConfigured = CONFIG.GOOGLE_CLIENT_ID && CONFIG.GOOGLE_CLIENT_ID !== "YOUR_GOOGLE_CLIENT_ID_GOES_HERE";
    if (!isConfigured) {
      setShowGoogleGuide(true);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('auth_user');
    setUser(null);
    setEditingLeadId(null);
    setFormData({ name: '', email: '', phone: '', note: '', followUpDate: '', status: 'Interested' });
    setErrors({});
    setTouched({});
  };

  // Triggers validation on focus-out / blur
  const handleBlur = (name) => {
    setTouched(prev => ({ ...prev, [name]: true }));
    const validationErrors = validateLeadForm(formData);
    setErrors(prev => ({ ...prev, [name]: validationErrors[name] || '' }));
  };

  // Checks if the submit button should be enabled
  const isFormValid = () => {
    const validationErrors = validateLeadForm(formData);
    return Object.keys(validationErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const validationErrors = validateLeadForm(formData);
    const hasErrors = Object.keys(validationErrors).length > 0;

    if (hasErrors) {
      // Mark all fields as touched to display validation feedback
      const allTouched = {};
      Object.keys(formData).forEach(key => {
        allTouched[key] = true;
      });
      setTouched(allTouched);
      setErrors(validationErrors);
      return;
    }

    const sanitizedData = {
      name: formData.name.trim().replace(/\s+/g, ' '),
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      note: formData.note.trim(),
      followUpDate: formData.followUpDate,
      status: formData.status || 'Interested'
    };

    if (editingLeadId) {
      setLeads(leads.map(lead => lead.id === editingLeadId ? { ...lead, ...sanitizedData } : lead));
      setEditingLeadId(null);
    } else {
      const newLead = {
        id: crypto.randomUUID(),
        ...sanitizedData,
        createdAt: new Date().toISOString()
      };
      setLeads([...leads, newLead]);
    }

    // Reset Form
    setFormData({ name: '', email: '', phone: '', note: '', followUpDate: '', status: 'Interested' });
    setErrors({});
    setTouched({});
    
    // Show success feedback
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  const handleEdit = (lead) => {
    setEditingLeadId(lead.id);
    setFormData({
      name: lead.name,
      email: lead.email,
      phone: lead.phone,
      note: lead.note || '',
      followUpDate: lead.followUpDate || '',
      status: lead.status || 'Interested'
    });
    setErrors({});
    setTouched({});
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this lead?')) {
      setLeads(leads.filter(lead => lead.id !== id));
      if (editingLeadId === id) {
        setEditingLeadId(null);
        setFormData({ name: '', email: '', phone: '', note: '', followUpDate: '', status: 'Interested' });
        setErrors({});
        setTouched({});
      }
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    let processedValue = value;

    if (name === 'phone') {
      // Physically block non-numeric values and limit input length to 10 digits
      processedValue = value.replace(/\D/g, '').slice(0, 10);
    }

    const newFormData = { ...formData, [name]: processedValue };
    setFormData(newFormData);

    // Reactive validation if the field has been touched or has an active error
    if (touched[name] || errors[name]) {
      const validationErrors = validateLeadForm(newFormData);
      setErrors(prev => ({ ...prev, [name]: validationErrors[name] || '' }));
    }
  };

  const cancelEdit = () => {
    setEditingLeadId(null);
    setFormData({ name: '', email: '', phone: '', note: '', followUpDate: '', status: 'Interested' });
    setErrors({});
    setTouched({});
  };

  // Helper to format date
  const formatDate = (dateString) => {
    if (!dateString) return 'No follow-up set';
    // split by '-' and use new Date(year, month - 1, day) to avoid timezone discrepancies
    const [year, month, day] = dateString.split('-');
    return new Date(year, month - 1, day).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  // Determine if a follow-up is today
  const isToday = (dateString) => {
    if (!dateString) return false;
    const [year, month, day] = dateString.split('-');
    const today = new Date();
    return parseInt(year) === today.getFullYear() &&
           parseInt(month) === today.getMonth() + 1 &&
           parseInt(day) === today.getDate();
  };

  // Determine if a follow-up is past
  const isPast = (dateString) => {
    if (!dateString) return false;
    const [year, month, day] = dateString.split('-');
    const date = new Date(year, month - 1, day);
    date.setHours(0, 0, 0, 0);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return date < today;
  };

  const todaysFollowUps = leads.filter(lead => lead.followUpDate && isToday(lead.followUpDate));
  const otherLeads = leads.filter(lead => !lead.followUpDate || !isToday(lead.followUpDate));

  // Get dynamic dates for min attribute
  const todayString = new Date().toISOString().split('T')[0];

  if (!user) {
    const isFormEnabled = () => {
      const errs = validateAuthForm(authForm);
      return Object.keys(errs).length === 0;
    };

    return (
      <div className="login-overlay">
        <div className="login-card">
          <h1 className="login-card-title">LOGIN</h1>

          {authSubmitMessage.text && (
            <div className={authSubmitMessage.type === 'success' ? 'success-message' : 'error-message'} style={{ marginBottom: '1.25rem' }}>
              <AlertCircle size={16} /> {authSubmitMessage.text}
            </div>
          )}

          <form onSubmit={handleAuthSubmit} noValidate>
            {loginTab === 'signup' && (
              <div className="form-group">
                <label htmlFor="authName">Full Name</label>
                <div style={{ position: 'relative' }}>
                  <input
                    type="text"
                    id="authName"
                    name="name"
                    className={`form-input ${authTouched.name && authErrors.name ? 'invalid' : ''}`}
                    placeholder="e.g. John Doe"
                    value={authForm.name}
                    onChange={handleAuthChange}
                    onBlur={() => handleAuthBlur('name')}
                  />
                  <User size={16} className="input-icon-right" style={{ opacity: 0.6 }} />
                </div>
                {authTouched.name && authErrors.name && (
                  <span className="error-message">
                    <AlertCircle size={12} /> {authErrors.name}
                  </span>
                )}
              </div>
            )}

            <div className="form-group">
              <label htmlFor="authEmail">Email</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="email"
                  id="authEmail"
                  name="email"
                  className={`form-input ${authTouched.email && authErrors.email ? 'invalid' : ''}`}
                  placeholder="name@domain.com"
                  value={authForm.email}
                  onChange={handleAuthChange}
                  onBlur={() => handleAuthBlur('email')}
                />
                <Mail size={16} className="input-icon-right" style={{ opacity: 0.6 }} />
              </div>
              {authTouched.email && authErrors.email && (
                <span className="error-message">
                  <AlertCircle size={12} /> {authErrors.email}
                </span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="authPassword">Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="password"
                  id="authPassword"
                  name="password"
                  className={`form-input ${authTouched.password && authErrors.password ? 'invalid' : ''}`}
                  placeholder="Password"
                  value={authForm.password}
                  onChange={handleAuthChange}
                  onBlur={() => handleAuthBlur('password')}
                />
                <Lock size={16} className="input-icon-right" style={{ opacity: 0.6 }} />
              </div>
              {authTouched.password && authErrors.password && (
                <span className="error-message">
                  <AlertCircle size={12} /> {authErrors.password}
                </span>
              )}
            </div>

            {loginTab === 'signup' && (
              <div className="form-group">
                <label htmlFor="authConfirmPassword">Confirm Password</label>
                <div style={{ position: 'relative' }}>
                  <input
                    type="password"
                    id="authConfirmPassword"
                    name="confirmPassword"
                    className={`form-input ${authTouched.confirmPassword && authErrors.confirmPassword ? 'invalid' : ''}`}
                    placeholder="Repeat password"
                    value={authForm.confirmPassword}
                    onChange={handleAuthChange}
                    onBlur={() => handleAuthBlur('confirmPassword')}
                  />
                  <Lock size={16} className="input-icon-right" style={{ opacity: 0.6 }} />
                </div>
                {authTouched.confirmPassword && authErrors.confirmPassword && (
                  <span className="error-message">
                    <AlertCircle size={12} /> {authErrors.confirmPassword}
                  </span>
                )}
              </div>
            )}

            {loginTab === 'signin' && (
              <div className="remember-me-container">
                <input type="checkbox" className="remember-me-checkbox" id="remember" />
                <label htmlFor="remember" style={{ margin: 0, cursor: 'pointer' }}>Remember Me</label>
              </div>
            )}

            <button 
              type="submit" 
              className="btn" 
              disabled={!isFormEnabled()}
            >
              {loginTab === 'signin' ? 'Login' : 'Register'}
            </button>

            {loginTab === 'signin' ? (
              <div style={{ textAlign: 'center', marginTop: '1.25rem', fontSize: '0.85rem', color: 'rgba(255, 255, 255, 0.7)' }}>
                Don't have an Account? <a href="#" onClick={(e) => { e.preventDefault(); setLoginTab('signup'); setAuthSubmitMessage({ type: '', text: '' }); setAuthErrors({}); setAuthTouched({}); }} style={{ color: '#ffffff', fontWeight: 600, textDecoration: 'none' }}>Register</a>
              </div>
            ) : (
              <div style={{ textAlign: 'center', marginTop: '1.25rem', fontSize: '0.85rem', color: 'rgba(255, 255, 255, 0.7)' }}>
                Already have an account? <a href="#" onClick={(e) => { e.preventDefault(); setLoginTab('signin'); setAuthSubmitMessage({ type: '', text: '' }); setAuthErrors({}); setAuthTouched({}); }} style={{ color: '#ffffff', fontWeight: 600, textDecoration: 'none' }}>Login</a>
              </div>
            )}

            {loginTab === 'signin' && (
              <div style={{ marginTop: '1rem', textAlign: 'center', fontSize: '0.7rem', color: 'rgba(255, 255, 255, 0.5)' }}>
                Demo: <code style={{ color: '#ffd0b9', background: 'rgba(255,255,255,0.05)', padding: '2px 4px', borderRadius: '4px' }}>admin@skilllabs.com</code> / <code style={{ color: '#ffd0b9', background: 'rgba(255,255,255,0.05)', padding: '2px 4px', borderRadius: '4px' }}>password123</code>
              </div>
            )}
          </form>

          <div className="divider-container">
            Or continue with
          </div>

          {CONFIG.GOOGLE_CLIENT_ID && CONFIG.GOOGLE_CLIENT_ID !== "YOUR_GOOGLE_CLIENT_ID_GOES_HERE" ? (
            <div id="googleSignInBtnDiv" style={{ width: '100%', display: 'flex', justifyContent: 'center', marginTop: '1rem', overflow: 'hidden' }}></div>
          ) : (
            <button 
              type="button" 
              className="google-btn"
              onClick={handleGoogleBtnClick}
            >
              <svg className="google-logo-svg" viewBox="0 0 24 24" width="18" height="18" xmlns="http://www.w3.org/2000/svg" style={{ margin: 0 }}>
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22c-.87-2.6-2.86-4.53-5.84-4.53z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
              </svg>
              Sign in with Google
            </button>
          )}

          <button 
            type="button" 
            className="guest-btn"
            onClick={handleGuestLogin}
          >
            Login as Guest
          </button>
        </div>

        {/* Step-by-step Google Login Configuration Guide */}
        {showGoogleGuide && (
          <div className="google-modal-overlay">
            <div className="google-modal" style={{ padding: '2rem', maxWidth: '440px', color: '#202124' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
                <AlertCircle size={24} style={{ color: '#ea4335' }} />
                <h2 style={{ fontSize: '1.25rem', fontWeight: 600, color: '#202124', margin: 0 }}>Configure Google Login</h2>
              </div>
              
              <div style={{ fontSize: '0.875rem', color: '#5f6368', lineHeight: 1.5 }}>
                <p style={{ marginBottom: '1rem' }}>
                  To enable real Google Sign-In, you need to configure your Google Developer Client ID:
                </p>
                <ol style={{ paddingLeft: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1.5rem' }}>
                  <li>Go to the <a href="https://console.cloud.google.com" target="_blank" rel="noopener noreferrer" style={{ color: '#1a73e8', textDecoration: 'none', fontWeight: 500 }}>Google Cloud Console</a>.</li>
                  <li>Create a new project.</li>
                  <li>Go to <strong>APIs & Services</strong> &gt; <strong>OAuth consent screen</strong>. Configure it as <strong>External</strong>.</li>
                  <li>Go to <strong>Credentials</strong>, click <strong>Create Credentials</strong> &gt; <strong>OAuth client ID</strong>.</li>
                  <li>Select Application Type: <strong>Web application</strong>.</li>
                  <li>In <strong>Authorised JavaScript origins</strong>, add: <br/>
                    <code style={{ background: '#f1f3f4', padding: '2px 6px', borderRadius: '4px', display: 'inline-block', marginTop: '4px', border: '1px solid #dadce0', fontWeight: 'bold' }}>http://localhost:5173</code>
                  </li>
                  <li>Click <strong>Create</strong>, copy the generated Client ID, and paste it into <code style={{ color: '#d93025', background: '#fce8e6', padding: '2px 4px', borderRadius: '4px' }}>src/config.js</code>.</li>
                </ol>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', borderTop: '1px solid #dadce0', paddingTop: '1.25rem' }}>
                <button 
                  type="button" 
                  onClick={() => setShowGoogleGuide(false)}
                  style={{ background: '#1a73e8', color: 'white', border: 'none', padding: '0.5rem 1.5rem', borderRadius: '4px', fontWeight: 500, cursor: 'pointer', outline: 'none' }}
                >
                  Got it
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="container">
      <div className="header">
        <h1><Users className="text-primary" /> Lead Management Dashboard</h1>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          {/* User profile widget */}
          <div className="user-profile-widget">
            <div className="user-avatar-badge">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div className="user-details">
              <span className="user-name-text">{user.name}</span>
              <span className={`user-type-tag ${user.provider === 'google' ? 'google' : ''}`}>
                {user.provider === 'google' ? 'Google Session' : user.provider === 'guest' ? 'Guest Mode' : 'Email Session'}
              </span>
            </div>
            <button 
              onClick={handleLogout} 
              className="logout-action-btn"
              title="Logout"
            >
              <LogOut size={16} />
            </button>
          </div>

          <button 
            onClick={() => setIsDarkMode(!isDarkMode)} 
            className="theme-toggle"
            aria-label="Toggle theme"
          >
            {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </div>
      </div>

      {/* CRM Dynamic Stats Cards Dashboard */}
      <div className="stats-dashboard">
        <div className="stats-card">
          <div className="stats-icon-wrapper text-primary">
            <Users size={20} />
          </div>
          <div className="stats-info">
            <div className="stats-value">{leads.length}</div>
            <div className="stats-label">Total Leads</div>
          </div>
        </div>

        <div className="stats-card">
          <div className="stats-icon-wrapper text-warning">
            <CalendarClock size={20} />
          </div>
          <div className="stats-info">
            <div className="stats-value">{todaysFollowUps.length}</div>
            <div className="stats-label">Today's Follow-ups</div>
          </div>
        </div>

        <div className="stats-card">
          <div className="stats-icon-wrapper text-info">
            <UserPlus size={20} />
          </div>
          <div className="stats-info">
            <div className="stats-value">{leads.filter(l => l.status === 'Interested').length}</div>
            <div className="stats-label">Interested Leads</div>
          </div>
        </div>

        <div className="stats-card">
          <div className="stats-icon-wrapper text-success">
            <CheckCircle2 size={20} />
          </div>
          <div className="stats-info">
            <div className="stats-value">{leads.filter(l => l.status === 'Converted').length}</div>
            <div className="stats-label">Converted Leads</div>
          </div>
        </div>
      </div>

      <aside className="sidebar">
        <div className="card form-card">
          <h2 className="card-title">
            <UserPlus size={20} /> {editingLeadId ? 'Update Lead' : 'Add New Lead'}
          </h2>
          
          {showSuccess && (
            <div className="success-message">
              <CheckCircle2 size={18} /> {editingLeadId ? 'Lead updated successfully!' : 'Lead added successfully!'}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label htmlFor="name">Full Name *</label>
              <input
                type="text"
                id="name"
                name="name"
                className={`form-input ${touched.name && errors.name ? 'invalid' : ''} ${touched.name && !errors.name && formData.name ? 'valid' : ''}`}
                placeholder="e.g. Jane Doe"
                value={formData.name}
                onChange={handleChange}
                onBlur={() => handleBlur('name')}
              />
              {touched.name && errors.name && (
                <span className="error-message">
                  <AlertCircle size={12} /> {errors.name}
                </span>
              )}
            </div>
            
            <div className="form-group">
              <label htmlFor="email">Email Address *</label>
              <input
                type="email"
                id="email"
                name="email"
                className={`form-input ${touched.email && errors.email ? 'invalid' : ''} ${touched.email && !errors.email && formData.email ? 'valid' : ''}`}
                placeholder="e.g. jane@example.com"
                value={formData.email}
                onChange={handleChange}
                onBlur={() => handleBlur('email')}
              />
              {touched.email && errors.email && (
                <span className="error-message">
                  <AlertCircle size={12} /> {errors.email}
                </span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="phone">Phone Number *</label>
              <input
                type="tel"
                id="phone"
                name="phone"
                className={`form-input ${touched.phone && errors.phone ? 'invalid' : ''} ${touched.phone && !errors.phone && formData.phone ? 'valid' : ''}`}
                placeholder="10-digit mobile number"
                value={formData.phone}
                onChange={handleChange}
                onBlur={() => handleBlur('phone')}
              />
              {touched.phone && errors.phone && (
                <span className="error-message">
                  <AlertCircle size={12} /> {errors.phone}
                </span>
              )}
            </div>
            
            <div className="form-group">
              <label htmlFor="status">Status</label>
              <select
                id="status"
                name="status"
                className="form-input"
                value={formData.status}
                onChange={handleChange}
              >
                <option value="Interested">Interested</option>
                <option value="Not Interested">Not Interested</option>
                <option value="Converted">Converted</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="followUpDate">Follow-up Date *</label>
              <input
                type="date"
                id="followUpDate"
                name="followUpDate"
                min={todayString}
                className={`form-input ${touched.followUpDate && errors.followUpDate ? 'invalid' : ''} ${touched.followUpDate && !errors.followUpDate && formData.followUpDate ? 'valid' : ''}`}
                value={formData.followUpDate}
                onChange={handleChange}
                onBlur={() => handleBlur('followUpDate')}
              />
              {touched.followUpDate && errors.followUpDate && (
                <span className="error-message">
                  <AlertCircle size={12} /> {errors.followUpDate}
                </span>
              )}
            </div>
            
            <div className="form-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <label htmlFor="note" style={{ margin: 0 }}>Notes</label>
                <span style={{ fontSize: '0.725rem', fontWeight: 500, color: formData.note.length >= 450 ? 'var(--danger)' : 'var(--text-secondary)' }}>
                  {formData.note.length} / 500 chars
                </span>
              </div>
              <textarea
                id="note"
                name="note"
                className={`form-input ${touched.note && errors.note ? 'invalid' : ''}`}
                placeholder="Enter any notes..."
                rows="4"
                maxLength="500"
                value={formData.note}
                onChange={handleChange}
                onBlur={() => handleBlur('note')}
              ></textarea>
              {touched.note && errors.note && (
                <span className="error-message">
                  <AlertCircle size={12} /> {errors.note}
                </span>
              )}
            </div>
            
            <div style={{ display: 'flex', gap: '10px' }}>
              <button 
                type="submit" 
                className="btn"
                style={{ flex: 1 }}
                disabled={!isFormValid()}
              >
                {editingLeadId ? 'Update Lead' : 'Add Lead'}
              </button>
              
              {editingLeadId && (
                <button 
                  type="button" 
                  className="btn btn-secondary"
                  style={{ flex: 1, background: 'var(--item-bg)', color: 'var(--text-primary)', border: '1px solid var(--border)', boxShadow: 'none' }}
                  onClick={cancelEdit}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>
      </aside>

      <main className="leads-layout">
        {/* Today's Follow-ups Section */}
        <section className="card">
          <div className="section-header">
            <h2 className="section-title text-warning">
              <CalendarClock size={22} color="var(--warning)" /> 
              Today's Follow-ups
            </h2>
            <span className="badge today">{todaysFollowUps.length}</span>
          </div>
          
          {todaysFollowUps.length === 0 ? (
            <div className="empty-state">
              <AlertCircle size={32} />
              <p>No follow-ups scheduled for today.</p>
            </div>
          ) : (
            <div className="lead-list">
              {todaysFollowUps.map(lead => (
                <div key={lead.id} className="lead-item">
                  <div className="lead-header">
                    <div className="lead-header-info">
                      <div className="lead-name">{lead.name}</div>
                      {lead.status && <span className={`badge-status status-${lead.status.replace(/\s+/g, '-').toLowerCase()}`}>{lead.status}</span>}
                    </div>
                    <div className="lead-header-actions">
                      <div className="badge today">
                        <Calendar size={12} /> Today
                      </div>
                      <div className="lead-action-buttons">
                        <button className="icon-btn edit-btn" onClick={() => handleEdit(lead)} title="Edit"><Edit2 size={16} /></button>
                        <button className="icon-btn delete-btn" onClick={() => handleDelete(lead.id)} title="Delete"><Trash2 size={16} /></button>
                      </div>
                    </div>
                  </div>
                  <div className="lead-phone">
                    <Phone size={14} /> {lead.phone}
                  </div>
                  {lead.email && (
                    <div className="lead-phone" style={{ marginTop: '-4px' }}>
                      <Mail size={14} /> {lead.email}
                    </div>
                  )}
                  {lead.note && (
                    <div className="lead-note">{lead.note}</div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* All Leads Section */}
        <section className="card">
          <div className="section-header">
            <h2 className="section-title">
              <ClipboardList size={22} /> 
              All Other Leads
            </h2>
            <span className="badge">{otherLeads.length}</span>
          </div>
          
          {otherLeads.length === 0 ? (
            <div className="empty-state">
              <Users size={32} />
              <p>No other leads in the system.</p>
            </div>
          ) : (
            <div className="lead-list">
              {otherLeads.map(lead => {
                 const past = isPast(lead.followUpDate);
                
                return (
                  <div key={lead.id} className={`lead-item ${past ? 'row-overdue' : ''}`}>
                    <div className="lead-header">
                      <div className="lead-header-info">
                        <div className="lead-name">{lead.name}</div>
                        {lead.status && <span className={`badge-status status-${lead.status.replace(/\s+/g, '-').toLowerCase()}`}>{lead.status}</span>}
                      </div>
                      <div className="lead-header-actions">
                        {lead.followUpDate && (
                          <div className={`badge ${past ? 'past' : 'upcoming'}`}>
                            <Calendar size={12} /> {formatDate(lead.followUpDate)}
                          </div>
                        )}
                        <div className="lead-action-buttons">
                          <button className="icon-btn edit-btn" onClick={() => handleEdit(lead)} title="Edit"><Edit2 size={16} /></button>
                          <button className="icon-btn delete-btn" onClick={() => handleDelete(lead.id)} title="Delete"><Trash2 size={16} /></button>
                        </div>
                      </div>
                    </div>
                    <div className="lead-phone">
                      <Phone size={14} /> {lead.phone}
                    </div>
                    {lead.email && (
                      <div className="lead-phone" style={{ marginTop: '-4px' }}>
                        <Mail size={14} /> {lead.email}
                      </div>
                    )}
                    {lead.note && (
                      <div className="lead-note">{lead.note}</div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
