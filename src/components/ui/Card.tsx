import React from "react";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
    children: React.ReactNode;
}

export const Card: React.FC<CardProps> = ({ children, className = "", ...props }) => {
    return (
        <div
            className={`glass rounded-xl p-6 text-white ${className}`}
            {...props}
        >
            {children}
        </div>
    );
};
