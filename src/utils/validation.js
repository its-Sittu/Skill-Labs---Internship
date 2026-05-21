/**
 * Validates a lead form's data.
 * @param {Object} data - The form data containing name, email, phone, followUpDate, and note.
 * @returns {Object} An object containing error messages for each invalid field.
 */
export const validateLeadForm = (data) => {
  const errors = {};

  // 1. Full Name Field Validation
  const nameVal = (data.name || '').trim();
  if (!nameVal) {
    errors.name = 'Full Name is required';
  } else if (/[0-9]/.test(nameVal)) {
    errors.name = 'Full Name cannot contain numbers';
  } else if (/[^a-zA-Z\s]/.test(nameVal)) {
    errors.name = 'Full Name can only contain letters and spaces';
  } else if (/\s{2,}/.test(nameVal)) {
    errors.name = 'Full Name cannot contain multiple consecutive spaces';
  } else if (nameVal.length < 2) {
    errors.name = 'Full Name must be at least 2 characters long';
  }

  // 2. Email Field Validation
  const emailVal = (data.email || '').trim();
  // Modern, standard email regex
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  if (!emailVal) {
    errors.email = 'Email address is required';
  } else if (!emailRegex.test(emailVal)) {
    errors.email = 'Please enter a valid email address (e.g., name@domain.com)';
  }

  // 3. Phone Number Field Validation
  const phoneVal = (data.phone || '').trim();
  if (!phoneVal) {
    errors.phone = 'Phone number is required';
  } else if (!/^\d{10}$/.test(phoneVal)) {
    errors.phone = 'Phone number must be exactly 10 digits';
  }

  // 4. Follow-up Date Field Validation
  const dateVal = data.followUpDate;
  if (!dateVal) {
    errors.followUpDate = 'Follow-up date is required';
  } else {
    const parsedDate = new Date(dateVal);
    if (isNaN(parsedDate.getTime())) {
      errors.followUpDate = 'Please select a valid date';
    } else {
      const year = parsedDate.getFullYear();
      if (year < 2000 || year > 2100) {
        errors.followUpDate = 'Please enter a year between 2000 and 2100';
      } else {
        const selectedDate = new Date(dateVal.split('-').join('/')); // parse localized to avoid timezone offset shifts
        selectedDate.setHours(0, 0, 0, 0);
        
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        if (selectedDate < today) {
          errors.followUpDate = 'Follow-up date cannot be in the past';
        }
      }
    }
  }

  // 5. Notes Field Validation
  const noteVal = data.note || '';
  if (noteVal.length > 500) {
    errors.note = 'Notes cannot exceed 500 characters';
  }

  return errors;
};
