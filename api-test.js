const axios = require('axios');
async function test() {
  try {
    const email = 'test' + Date.now() + '@example.com';
    const password = 'Password@123';
    
    // Register
    console.log('Registering...');
    const reg = await axios.post('http://localhost:3000/api/v1/auth/register', {
      name: 'Test Name', email, password, phone: '+123456789' + Math.floor(Math.random()*100)
    });
    const token = reg.data.data.accessToken;
    
    // Log out
    console.log('Logging out', token.substring(0, 10));
    await axios.post('http://localhost:3000/api/v1/auth/logout', {}, {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    // Log in
    const res = await axios.post('http://localhost:3000/api/v1/auth/login', {
      email, password
    });
    console.log('Login OK', res.data.success);
  } catch (e) {
    if (e.response) {
      console.error('Error:', e.response.status, e.response.data);
    } else {
      console.error(e);
    }
  }
}
test();