'use client';

import React from 'react';

interface ToastProps {
  message: string;
  show: boolean;
}

export function Toast({ message, show }: ToastProps) {
  return (
    <div id="toast" className={`toast ${show ? 'show' : ''}`}>
      {message}
    </div>
  );
}

// Toast 管理工具
let toastTimeout: NodeJS.Timeout;

export function showToast(message: string, duration: number = 2500) {
  const toast = document.querySelector('#toast');
  if (toast) {
    toast.textContent = message;
    toast.classList.add('show');
    
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      toast.classList.remove('show');
    }, duration);
  }
}
