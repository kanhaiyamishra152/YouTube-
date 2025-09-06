import React from 'react';

interface SVGProps extends React.SVGProps<SVGSVGElement> {}

export const LightbulbIcon: React.FC<SVGProps> = (props) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    strokeWidth={1.5}
    stroke="currentColor"
    {...props}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M12 18v-5.25m0 0a6.01 6.01 0 0 0 1.5-4.665 6.01 6.01 0 0 0-12 0 6.01 6.01 0 0 0 1.5 4.665M12 12.75H3m12-12.75H21m-9 12.75h9M9 21v-3.375c0-.621.504-1.125 1.125-1.125h3.75c.621 0 1.125.504 1.125 1.125V21"
    />
  </svg>
);
