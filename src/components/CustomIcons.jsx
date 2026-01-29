export const LogoIcon = ({ className = "w-10 h-10" }) => (
  <svg 
    viewBox="0 0 64 64" 
    fill="none" 
    xmlns="http://www.w3.org/2000/svg" 
    className={className}
  >
    {/* Hexagon Frame */}
    <path 
      d="M32 4L58 19V45L32 60L6 45V19L32 4Z" 
      stroke="currentColor" 
      strokeWidth="4" 
      strokeLinecap="round" 
      strokeLinejoin="round"
    />
    {/* Bar Chart Bars */}
    <path d="M22 42V32" stroke="currentColor" strokeWidth="4" strokeLinecap="round"/>
    <path d="M32 42V24" stroke="currentColor" strokeWidth="4" strokeLinecap="round"/>
    <path d="M42 42V18" stroke="currentColor" strokeWidth="4" strokeLinecap="round"/>
    {/* Success Dot/Check overlay */}
    <circle cx="48" cy="16" r="5" fill="currentColor" className="text-green-500" stroke="none" />
  </svg>
);


export const SaasIcon = ({ className = "w-10 h-10" }) => (
  <svg 
    viewBox="0 0 64 64" 
    fill="none" 
    xmlns="http://www.w3.org/2000/svg" 
    className={className}
  >
    {/* Cloud Shape */}
    <path 
      d="M12 40C6.477 40 2 35.523 2 30C2 24.477 6.477 20 12 20C12.9 20 13.77 20.13 14.6 20.37C16.34 11.98 23.69 5.86 32.5 6C41.31 6.14 48.66 12.26 50.4 20.65C57.06 21.69 62 27.42 62 34.5C62 42.5 55.5 49 47.5 49H12" 
      stroke="currentColor" 
      strokeWidth="3" 
      strokeLinecap="round" 
      strokeLinejoin="round"
    />
    {/* Connection Nodes */}
    <circle cx="20" cy="32" r="3" fill="currentColor" />
    <circle cx="32" cy="24" r="3" fill="currentColor" />
    <circle cx="44" cy="32" r="3" fill="currentColor" />
    <path d="M20 32L32 24L44 32" stroke="currentColor" strokeWidth="2" />
  </svg>
);



export const FusionIcon = ({ className = "w-10 h-10" }) => (
  <svg 
    viewBox="0 0 64 64" 
    fill="none" 
    xmlns="http://www.w3.org/2000/svg" 
    className={className}
  >
    {/* Left Arrow Incoming */}
    <path 
      d="M8 48C8 48 24 48 32 32" 
      stroke="currentColor" 
      strokeWidth="4" 
      strokeLinecap="round"
      className="opacity-50"
    />
    {/* Right Arrow Incoming */}
    <path 
      d="M56 48C56 48 40 48 32 32" 
      stroke="currentColor" 
      strokeWidth="4" 
      strokeLinecap="round"
      className="opacity-50"
    />
    {/* Top Spark/Result */}
    <path 
      d="M32 32V8" 
      stroke="currentColor" 
      strokeWidth="4" 
      strokeLinecap="round"
    />
    {/* Center Core */}
    <circle cx="32" cy="32" r="6" fill="currentColor" className="animate-pulse" />
    {/* Sparkles */}
    <path d="M32 4L34 10L32 4Z" fill="currentColor"/>
  </svg>
);