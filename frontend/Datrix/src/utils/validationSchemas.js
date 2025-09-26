import * as yup from 'yup';

// Common validation messages
const messages = {
  required: 'This field is required',
  email: 'Please enter a valid email address',
  min: (min) => `Must be at least ${min} characters`,
  max: (max) => `Must be at most ${max} characters`,
  passwordMismatch: 'Passwords do not match',
};

// Common validation schemas
export const loginSchema = yup.object({
  email: yup.string().email(messages.email).required(messages.required),
  password: yup.string().required(messages.required),
});

export const registerSchema = yup.object({
  name: yup.string().required(messages.required),
  email: yup.string().email(messages.email).required(messages.required),
  password: yup.string().min(8, messages.min(8)).required(messages.required),
  confirmPassword: yup.string()
    .oneOf([yup.ref('password'), null], messages.passwordMismatch)
    .required(messages.required),
});

export const fileUploadSchema = yup.object({
  file: yup.mixed()
    .required('A file is required')
    .test('fileSize', 'File is too large (max 5MB)', (value) => 
      !value || (value && value.size <= 5 * 1024 * 1024)
    )
    .test('fileType', 'Only Excel and CSV files are allowed', (value) => {
      if (!value) return true;
      const allowedTypes = [
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'text/csv',
      ];
      return allowedTypes.includes(value.type);
    }),
});

// Helper function to format validation errors
const formatYupError = (yupError) => {
  const errors = {};
  if (yupError.inner) {
    yupError.inner.forEach((err) => {
      errors[err.path] = err.message;
    });
  }
  return errors;
};

// Validate form data against a schema
export const validateFormData = async (schema, data) => {
  try {
    await schema.validate(data, { abortEarly: false });
    return { isValid: true, errors: {} };
  } catch (error) {
    return { isValid: false, errors: formatYupError(error) };
  }
};
