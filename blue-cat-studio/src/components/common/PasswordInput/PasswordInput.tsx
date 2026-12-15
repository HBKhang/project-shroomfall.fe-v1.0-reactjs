import React, { useState } from 'react';

type PasswordInputProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> & {
    wrapperClassName?: string;
};

// Password field with an eye button that toggles showing the typed text
export const PasswordInput: React.FC<PasswordInputProps> = ({ className = '', wrapperClassName = '', ...props }) => {
    const [visible, setVisible] = useState(false);

    return (
        <div className={`relative ${wrapperClassName}`}>
            <input {...props} type={visible ? 'text' : 'password'} className={`${className} pr-10`} />
            <button
                type="button"
                onClick={() => setVisible(v => !v)}
                aria-label={visible ? 'Hide password' : 'Show password'}
                aria-pressed={visible}
                title={visible ? 'Hide password' : 'Show password'}
                className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-sky-400 hover:text-sky-700 cursor-pointer"
            >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    {visible ? 'visibility_off' : 'visibility'}
                </span>
            </button>
        </div>
    );
};
