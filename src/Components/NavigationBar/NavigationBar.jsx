import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './NavigationBar.css';
import Nav from 'react-bootstrap/Nav';
import Navbar from 'react-bootstrap/Navbar';
import Container from 'react-bootstrap/Container';
import Button from 'react-bootstrap/Button';
import { Link } from 'react-router-dom';
import AirplaneLogo from '../../Assets/Icons/airplane.svg';

function NavigationBar() {
    const [username, setUsername] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        const stored = localStorage.getItem('username');
        if (stored) setUsername(stored);

        const onStorage = () => {
            const next = localStorage.getItem('username');
            setUsername(next);
        };
        const onAuthChange = () => {
            const next = localStorage.getItem('username');
            setUsername(next);
        };
        window.addEventListener('storage', onStorage);
        window.addEventListener('auth-change', onAuthChange);
        return () => {
            window.removeEventListener('storage', onStorage);
            window.removeEventListener('auth-change', onAuthChange);
        };
    }, []);

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('username');
        setUsername(null);
        navigate('/login');
    };
    return (
        <Navbar expand='lg' className='position-absolute w-100 z-2'>
            <Container>
                <Navbar.Brand className='text-light'>
                    <Link to='/' className='text-decoration-none text-light d-flex'>
                        <img className='me-2' src={AirplaneLogo} alt="logo" />
                        React Travel
                    </Link>
                </Navbar.Brand>
                <Navbar.Toggle aria-controls='basic-navbar-nav' className='text-light' />
                <Navbar.Collapse id='basic-navbar-nav'>
                    <Nav className='me-auto w-100 justify-content-center'>
                        <Nav.Link as={Link} to='/' className='text-light'>Home</Nav.Link>
                        <Nav.Link as={Link} to='/holidays' className='text-light'>Holidays</Nav.Link>
                        <Nav.Link as={Link} to='/city-breaks' className='text-light text-capitalize'>City breaks</Nav.Link>
                        <Nav.Link as={Link} to='/destinations' className='text-light'>Destinations</Nav.Link>
                    </Nav>
                    {username ? (
                        <div className='d-flex align-items-center gap-4'>
                            <i className='bi bi-person-circle text-light fs-3'></i>
                            <span className='text-light text-nowrap fs-5'>{username}</span>
                            <Button onClick={handleLogout} variant='light' className='text-capitalize text-dark text-nowrap ms-3'>
                                Logout
                            </Button>
                        </div>
                    ) : (
                        <Button as={Link} to='/login' variant='light' className='text-capitalize text-dark text-nowrap'>
                            Login
                        </Button>
                    )}
                </Navbar.Collapse>
            </Container>
        </Navbar>
    )
}

export default NavigationBar;