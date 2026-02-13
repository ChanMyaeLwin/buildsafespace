import { useState, useEffect } from 'react';
import { EncryptionService, usePasscodeStore } from '../services/EncryptionService';

export default function PasscodeSetup({ onComplete, onClose }) {
  const [step, setStep] = useState(1); // 1: Create, 2: Confirm, 3: Success
  const [code, setCode] = useState('');
  const [confirmCode, setConfirmCode] = useState('');
  const [error, setError] = useState('');
  const { setPasscode } = usePasscodeStore();

  const handleDigit = (digit) => {
    if (code.length < 4) {
      setCode(prev => prev + digit);
    }
  };

  const handleConfirmDigit = (digit) => {
    if (confirmCode.length < 4) {
      setConfirmCode(prev => prev + digit);
    }
  };

  const handleBackspace = () => {
    if (step === 1) setCode(prev => prev.slice(0, -1));
    else setConfirmCode(prev => prev.slice(0, -1));
    setError('');
  };

  useEffect(() => {
    if (step === 1 && code.length === 4) {
      setStep(2);
    }
    if (step === 2 && confirmCode.length === 4) {
      if (code === confirmCode) {
        savePasscode();
      } else {
        setError("Passcodes do not match");
        setConfirmCode('');
      }
    }
  }, [code, confirmCode]);

  const savePasscode = async () => {
    await EncryptionService.setupPasscode(code);
    setPasscode(code); // Unlock immediately
    setStep(3);
    setTimeout(() => onComplete && onComplete(), 1000);
  };

  const renderKeypad = (onPress) => (
    <div className="grid grid-cols-3 gap-4 mt-6">
      {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
        <button 
          key={num} 
          onClick={() => onPress(num)}
          className="w-16 h-16 rounded-full bg-gray-100 text-xl font-semibold hover:bg-gray-200"
        >
          {num}
        </button>
      ))}
      <div />
      <button 
        onClick={() => onPress(0)}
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
  );

  return (
    <div className="fixed inset-0 bg-white z-50 flex flex-col items-center justify-center p-6">
      <h2 className="text-2xl font-bold mb-2">
        {step === 1 ? "Create Passcode" : step === 2 ? "Confirm Passcode" : "Success!"}
      </h2>
      <p className="text-gray-500 mb-8">
        {step === 1 ? "Enter a 4-digit code to secure your notes." : step === 2 ? "Re-enter to confirm." : "Passcode set."}
      </p>

      <div className="flex gap-4 mb-4">
        {[0, 1, 2, 3].map(i => (
          <div key={i} className={`w-4 h-4 rounded-full border border-gray-400 ${(step === 1 ? code : confirmCode).length > i ? 'bg-blue-600 border-blue-600' : ''}`} />
        ))}
      </div>

      {error && <p className="text-red-500 mb-4">{error}</p>}

      {step < 3 && renderKeypad(step === 1 ? handleDigit : handleConfirmDigit)}
      
      {onClose && (
        <button onClick={onClose} className="mt-8 text-gray-500">Cancel</button>
      )}
    </div>
  );
}
