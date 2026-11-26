export default function Button({ children, onClick, className = '' }) {
  return (
    <button onClick={onClick} className={`px-4 py-2 rounded-md bg-green-600 text-white ${className}`}>
      {children}
    </button>
  );
}
