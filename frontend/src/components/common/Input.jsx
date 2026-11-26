export default function Input({ value, onChange, name, placeholder, type = 'text', className = '' }) {
  return (
    <input
      name={name}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      type={type}
      className={`w-full px-3 py-2 border rounded-md ${className}`}
    />
  );
}
