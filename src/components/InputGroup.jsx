import React from 'react';
import styles from './InputGroup.module.css';

/**
 * Reusable Input Group component with label, error message, and helper text.
 */
const InputGroup = ({
    id,
    label,
    type = 'text',
    value,
    onChange,
    error,
    helperText,
    ...props
}) => {
    return (
        <div className={styles.group}>
            <label htmlFor={id} className={styles.label}>
                {label}
            </label>
            <input
                id={id}
                type={type}
                value={value}
                onChange={onChange}
                className={`${styles.input} ${error ? styles.inputError : ''}`}
                aria-invalid={!!error}
                aria-describedby={error ? `${id}-error` : helperText ? `${id}-helper` : undefined}
                {...props}
            />
            {error && (
                <span id={`${id}-error`} className={styles.error} role="alert">
                    {error}
                </span>
            )}
            {!error && helperText && (
                <span id={`${id}-helper`} className={styles.helper}>
                    {helperText}
                </span>
            )}
        </div>
    );
};

export default InputGroup;
