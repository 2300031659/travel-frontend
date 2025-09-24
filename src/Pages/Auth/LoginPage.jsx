import React, { useState } from 'react';
import './LoginPage.css';
import { useNavigate, useLocation } from 'react-router-dom';

function LoginPage() {
  const location = useLocation();
  const [isRegistering, setIsRegistering] = useState(location.pathname === '/signup');
  const [message, setMessage] = useState({ text: '', type: '' });
  const navigate = useNavigate();

  const clearMessage = () => setMessage({ text: '', type: '' });
  const showMessage = (text, type) => { setMessage({ text, type }); setTimeout(clearMessage, 3000); };
  const clearBorders = () => {
    const ids = ['logininput','loginPass','username','email','signup-password','confirm-password'];
    ids.forEach(id => { const el = document.getElementById(id); if (el) el.classList.remove('error'); });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isRegistering) userRegistration(); else signIn();
  };

  const toggleRegister = (e) => {
    e.preventDefault();
    const next = !isRegistering;
    setIsRegistering(next);
    navigate(next ? '/signup' : '/login');
    clearMessage();
    clearBorders();
  };

  const userRegistration = () => {
    const username = document.getElementById('username');
    const email = document.getElementById('email');
    const password = document.getElementById('signup-password');
    const confirmPassword = document.getElementById('confirm-password');

    clearBorders(); clearMessage();
    if (!username.value || !email.value || !password.value || !confirmPassword.value) {
      showMessage('Please fill out all fields.', 'error');
      if (!username.value) { username.focus(); username.classList.add('error'); return; }
      if (!email.value) { email.focus(); email.classList.add('error'); return; }
      if (!password.value) { password.focus(); password.classList.add('error'); return; }
      if (!confirmPassword.value) { confirmPassword.focus(); confirmPassword.classList.add('error'); return; }
      return;
    }
    if (password.value !== confirmPassword.value) {
      showMessage('Passwords do not match!', 'error');
      password.focus(); password.classList.add('error'); confirmPassword.classList.add('error');
      return;
    }

    const data = JSON.stringify({ username: username.value, email: email.value, password: password.value });
    fetch('/users/insert', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: data })
      .then(r => r.text())
      .then(res => {
        const resData = res.split('::');
        if (resData[0] === '200') {
          showMessage('Registration successful! Please login.', 'success');
          username.value = ''; email.value = ''; password.value = ''; confirmPassword.value = '';
          setIsRegistering(false); navigate('/login');
        } else { showMessage(resData[1] || 'Registration failed', 'error'); }
      })
      .catch(() => showMessage('An error occurred. Please try again.', 'error'));
  };

  const signIn = () => {
    const email = document.getElementById('logininput');
    const password = document.getElementById('loginPass');
    clearBorders(); clearMessage();
    if (!email.value || !password.value) {
      showMessage('Please enter both email and password.', 'error');
      if (!email.value) { email.focus(); email.classList.add('error'); } else { password.focus(); password.classList.add('error'); }
      return;
    }
    const data = JSON.stringify({ email: email.value, password: password.value });
    fetch('/users/signin', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: data })
      .then(r => r.text())
      .then(res => {
        const resData = res.split('::');
        if (resData[0] === '200') {
          const token = resData[1];
          localStorage.setItem('token', token);

          // Try to get the canonical username from backend
          fetch('/users/getusername', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ csrid: token })
          })
            .then(resp => resp.text())
            .then(username => {
              // Fall back to email prefix if backend returns empty or JSON error
              const trimmed = (username || '').trim();
              const looksJson = trimmed.startsWith('{') || trimmed.startsWith('[');
              const finalName = trimmed && !looksJson ? trimmed : (email.value.includes('@') ? email.value.split('@')[0] : email.value);
              localStorage.setItem('username', finalName);
              window.dispatchEvent(new Event('auth-change'));
              navigate('/');
            })
            .catch(() => {
              const provisional = email.value.includes('@') ? email.value.split('@')[0] : email.value;
              localStorage.setItem('username', provisional);
              window.dispatchEvent(new Event('auth-change'));
              navigate('/');
            });
        } else { showMessage(resData[1] || 'Invalid credentials', 'error'); }
      })
      .catch(() => showMessage('An error occurred during login.', 'error'));
  };

  return (
    <div className='auth-page'>
      {message.text ? (
        <div role='status' aria-live='polite' className={`toast-notice ${message.type}`}>
          {message.text}
        </div>
      ) : null}
      <div className='auth-orb orb-2'></div>
      <div className='auth-orb orb-3'></div>
      <div className='container'>
        <div className='auth-card row g-0'>
          <div className='col-lg-6 order-lg-2 auth-visual d-flex align-items-end p-4'>
            <div className='text-light'>
              <h2 className='fw-semibold mb-1'>{isRegistering ? 'Join React Travel' : 'Welcome back'}</h2>
              <p className='mb-0'>{isRegistering ? 'Unlock personalized recommendations and offers' : 'Plan your next journey with React Travel'}</p>
            </div>
          </div>
          <div className='col-lg-6 order-lg-1'>
            <div className='auth-content'>
              <h1 className='auth-title fw-bold mb-2'>{isRegistering ? 'Create account' : 'Login'}</h1>
              <p className='auth-subtitle mb-4'>{isRegistering ? 'It only takes a minute' : 'Access exclusive deals and save your favourites'}</p>
              <form className='auth-form' onSubmit={handleSubmit}>

                {!isRegistering && (
                  <div className='mb-3'>
                    <label htmlFor='logininput' className='form-label text-light'>Email</label>
                    <input type='email' className='form-control form-control-lg' id='logininput' placeholder='you@example.com' />
                  </div>
                )}

                {isRegistering && (
                  <div className='mb-3'>
                    <label htmlFor='username' className='form-label text-light'>Full name</label>
                    <input type='text' className='form-control form-control-lg' id='username' placeholder='John Doe' />
                  </div>
                )}

                {isRegistering && (
                  <div className='mb-3'>
                    <label htmlFor='email' className='form-label text-light'>Email</label>
                    <input type='email' className='form-control form-control-lg' id='email' placeholder='you@example.com' />
                  </div>
                )}

                {!isRegistering && (
                  <div className='mb-3'>
                    <label htmlFor='loginPass' className='form-label text-light'>Password</label>
                    <input type='password' className='form-control form-control-lg' id='loginPass' placeholder='••••••••' />
                  </div>
                )}

                {isRegistering && (
                  <div className='mb-3'>
                    <label htmlFor='signup-password' className='form-label text-light'>Password</label>
                    <input type='password' className='form-control form-control-lg' id='signup-password' placeholder='Create a strong password' />
                  </div>
                )}

                {isRegistering && (
                  <div className='mb-3'>
                    <label htmlFor='confirm-password' className='form-label text-light'>Confirm password</label>
                    <input type='password' className='form-control form-control-lg' id='confirm-password' placeholder='Repeat your password' />
                  </div>
                )}

                <button type='submit' className='btn btn-success btn-lg auth-cta w-100'>
                  {isRegistering ? 'Create account' : 'Login'}
                </button>
              </form>
              <div className='divider'></div>
              <p className='text-light mb-0'>
                {isRegistering ? (
                  <>Already have an account? <a href='#' onClick={toggleRegister} className='text-decoration-none'>Login</a></>
                ) : (
                  <>New here? <a href='#' onClick={toggleRegister} className='text-decoration-none'>Create an account</a></>
                )}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;


