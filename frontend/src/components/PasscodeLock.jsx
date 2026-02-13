import { useState, useEffect } from 'react';
import { EncryptionService, usePasscodeStore } from '../services/EncryptionService';

export default function PasscodeLock({ onSuccess }) {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const { setPasscode } = usePasscodeStore();

  const handleDigit = (digit) => {
    if (code.length < 4) {
      setCode(prev => prev + digit);
    }
  };

  const handleBackspace = () => {
    setCode(prev => prev.slice(0, -1));
    setError('');
  };

  useEffect(() => {
    if (code.length === 4) {
      verify();
    }
  }, [code]);

  const verify = async () => {
    const isValid = await EncryptionService.verifyPasscode(code);
    if (isValid) {
      setPasscode(code);
      onSuccess && onSuccess();
    } else {
      setError("Incorrect passcode");
      setCode('');
    }
  };

  return (
    <div className="fixed inset-0 bg-white z-40 flex flex-col items-center justify-center p-6">
      <div className="text-4xl mb-4">🔒</div>
      <h2 className="text-2xl font-bold mb-2">Locked Notes</h2>
      <p className="text-gray-500 mb-8">Enter your passcode to access notes.</p>

      <div className="flex gap-4 mb-4">
        {[0, 1, 2, 3].map(i => (
          <div key={i} className={`w-4 h-4 rounded-full border border-gray-400 ${code.length > i ? 'bg-blue-600 border-blue-600' : ''}`} />
        ))}
      </div>

      {error && <p className="text-red-500 mb-4 animate-shake">{error}</p>}

      <div className="grid grid-cols-3 gap-4 mt-6">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
          <button 
            key={num} 
            onClick={() => handleDigit(num)}
            className="w-16 h-16 rounded-full bg-gray-100 text-xl font-semibold hover:bg-gray-200"
          >
            {num}
          </button>
        ))}
        <div />
        <button 
          onClick={() => handleDigit(0)}
          className="w-16 h-16 rounded-full bg-gray-100 text-xl font-semibold hover:bg-gray-200"
        >
          0
        </button>
        <button 
          onClick={handleBackspace}
          className="w-16 h-16 rounded-full text-red-500 font-semibold hover:bg-red-50 flex items-center justify-center"
        >
          ⌫
        </button>
      </div>
    </div>
  );
}
