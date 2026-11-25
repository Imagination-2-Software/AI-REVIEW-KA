import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext';
import { HotelProvider } from './context/HotelContext';
import { AuthProvider } from './context/AuthContext';
import { FeedbackProvider } from './context/FeedbackContext';
import { AppRoutes } from './routes/AppRoutes';

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <ToastProvider>
        <HotelProvider>
          <AuthProvider>
            <FeedbackProvider>
              <AppRoutes />
            </FeedbackProvider>
          </AuthProvider>
        </HotelProvider>
      </ToastProvider>
    </BrowserRouter>
  );
};

export default App;
