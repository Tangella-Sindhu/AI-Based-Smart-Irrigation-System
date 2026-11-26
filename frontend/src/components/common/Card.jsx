export default function Card({ children, className = '' }) {
  return (
    <div className={`rounded-lg bg-white shadow-sm p-4 ${className}`}>
      {children}
    </div>
  );
}
