import React from 'react';

const HelpModal = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white w-full max-w-md rounded-[32px] p-8 shadow-2xl border border-gray-100 mx-4">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold text-[#1A1A1A]">Quick Help</h3>
          <button 
            onClick={onClose}
            className="text-gray-400 hover:text-dark cursor-pointer transition-colors p-1"
          >
            ✕
          </button>
        </div>

        <div className="space-y-6">
          <div className="cursor-pointer group">
            <p className="font-bold text-sm text-[#6366F1] mb-1">How do I upload my art?</p>
            <p className="text-xs text-gray-500 leading-relaxed">Once your studio is set up, you'll see a 'Select File' button in your collection to start digitizing your sketches.</p>
          </div>
          
          <div className="cursor-pointer group">
            <p className="font-bold text-sm text-[#1A1A1A] group-hover:text-[#6366F1] transition-colors">What is "Brand Color"?</p>
            <p className="text-xs text-gray-500 leading-relaxed">This color will be used for your public studio profile buttons and highlights to match your artistic style.</p>
          </div>
        </div>

        <button 
          onClick={onClose}
          className="w-full mt-8 bg-[#6366F1] text-white py-3 rounded-xl font-bold text-sm cursor-pointer hover:brightness-110 transition-all"
        >
          Got it, thanks!
        </button>
      </div>
    </div>
  );
};

export default HelpModal;