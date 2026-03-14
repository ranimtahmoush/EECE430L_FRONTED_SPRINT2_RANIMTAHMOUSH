import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const Logout = () => {
  const { clearToken } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    clearToken();
    navigate('/ranim-tahmoush/login');
  }, [clearToken, navigate]);

  return <div>Logging out...</div>;
};

export default Logout;
