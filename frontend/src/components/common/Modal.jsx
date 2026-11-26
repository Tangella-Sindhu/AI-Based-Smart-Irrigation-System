export default function Modal({ children, isOpen, onClose }) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-lg p-6 w-full max-w-lg">
        {children}
        <div className="mt-4 text-right">
          <button onClick={onClose} className="px-3 py-2 text-sm text-gray-600">Close</button>
        </div>
      </div>
    </div>
  );
}
