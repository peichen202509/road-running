import React from 'react';
import { AlertTriangle, Check, Info } from 'lucide-react';
import { ModalState } from '../types';

interface CustomModalProps {
  modal: ModalState;
  setModal: React.Dispatch<React.SetStateAction<ModalState>>;
}

export const CustomModal: React.FC<CustomModalProps> = ({ modal, setModal }) => {
  if (!modal.isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn" id="custom-modal-overlay">
      <div className="bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800 rounded-2xl max-w-sm w-full p-6 shadow-2xl flex flex-col gap-4">
        <div className="flex items-center gap-3 border-b border-slate-100 dark:border-zinc-800 pb-3">
          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
            modal.type === 'warning' ? 'bg-red-100 text-red-600 dark:bg-red-950/40 dark:text-red-400' :
            modal.type === 'confirm' ? 'bg-amber-100 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400' :
            'bg-emerald-100 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400'
          }`}>
            {modal.type === 'warning' ? <AlertTriangle className="w-5 h-5" /> :
             modal.type === 'confirm' ? <Info className="w-5 h-5" /> :
             <Check className="w-5 h-5" />}
          </div>
          <h3 className="font-extrabold text-slate-800 dark:text-zinc-100 text-base">{modal.title}</h3>
        </div>
        
        <p className="text-sm text-slate-600 dark:text-zinc-300 leading-relaxed whitespace-pre-line font-medium">
          {modal.message}
        </p>
        
        <div className="flex justify-end gap-3 mt-2">
          {(modal.type === 'confirm' || modal.type === 'warning') && (
            <button
              type="button" 
              onClick={() => setModal({ ...modal, isOpen: false })}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 border border-slate-200 dark:border-zinc-700 text-slate-600 dark:text-zinc-300 font-bold rounded-xl text-xs transition active:scale-95"
            >
              取消
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              if ((modal.type === 'confirm' || modal.type === 'warning') && modal.onConfirm) {
                modal.onConfirm();
              }
              setModal({ ...modal, isOpen: false });
            }}
            className={`px-4 py-2 text-white font-bold rounded-xl text-xs transition active:scale-95 shadow-md ${
              modal.type === 'warning' ? 'bg-red-500 hover:bg-red-600 shadow-red-500/20' : 'bg-emerald-500 hover:bg-emerald-600 shadow-emerald-500/20'
            }`}
          >
            確認
          </button>
        </div>
      </div>
    </div>
  );
};
