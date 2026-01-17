import React from "react";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: "primary" | "secondary" | "danger";
}

export const Button: React.FC<ButtonProps> = ({
    children,
    className = "",
    variant = "primary",
    ...props
}) => {
    const baseStyles =
        "px-6 py-3 rounded-lg font-bold transition-all duration-200 shadow-lg active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed";

    const variants = {
        primary: "bg-blue-600 hover:bg-blue-500 text-white",
        secondary: "bg-purple-600 hover:bg-purple-500 text-white",
        danger: "bg-red-600 hover:bg-red-500 text-white",
    };

    return (
        <button
            className={`${baseStyles} ${variants[variant]} ${className}`}
            {...props}
        >
            {children}
        </button>
    );
};
