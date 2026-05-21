import { useState, useEffect } from 'react';
import { Users, UserPlus, Phone, Mail, Calendar, ClipboardList, CalendarClock, AlertCircle, CheckCircle2, Sun, Moon, Edit2, Trash2 } from 'lucide-react';
import { validateLeadForm } from './utils/validation';

function App() {
  const [leads, setLeads] = useState(() => {
    const saved = localStorage.getItem('leads');
    return saved ? JSON.parse(saved) : [];
  });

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

  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem('theme');
    if (saved !== null) {
      return saved === 'dark';
    }
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    localStorage.setItem('leads', JSON.stringify(leads));
  }, [leads]);

  useEffect(() => {
    localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
    if (isDarkMode) {
      document.body.classList.remove('light-mode');
    } else {
      document.body.classList.add('light-mode');
    }
  }, [isDarkMode]);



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

  return (
    <div className="container">
      <div className="header">
        <h1><Users className="text-primary" /> Lead Management Dashboard</h1>
        <button 
          onClick={() => setIsDarkMode(!isDarkMode)} 
          className="theme-toggle"
          aria-label="Toggle theme"
        >
          {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
        </button>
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
