
import React from 'react';

interface SVGProps extends React.SVGProps<SVGSVGElement> {}

export const BrandIcon: React.FC<SVGProps> = (props) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    viewBox="0 0 24 24" 
    fill="currentColor"
    {...props}
  >
    <path d="M21.822 7.424a2.906 2.906 0 0 0-2.058-2.058C18.006 4.998 12 4.998 12 4.998s-6.006 0-7.764.368a2.906 2.906 0 0 0-2.058 2.058C1.81 9.181 1.81 12 1.81 12s0 2.819.368 4.576a2.906 2.906 0 0 0 2.058 2.058C6.006 19.002 12 19.002 12 19.002s6.006 0 7.764-.368a2.906 2.906 0 0 0 2.058-2.058C22.19 14.819 22.19 12 22.19 12s0-2.819-.368-4.576ZM9.75 15.562V8.438l6.5 3.562-6.5 3.562Z" />
  </svg>
);
