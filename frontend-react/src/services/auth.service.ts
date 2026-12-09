import axios from 'axios';

const API_URL = 'http://localhost:3000/api/auth';

export const loginRequest = async (email: string, password: string) => {
    const response = await axios.post(`${API_URL}/login`, {
        email,
        password
    });
    return response.data;
};

// Actualizamos el registro para que reciba los 5 campos
export const registerRequest = async (userData: any) => {
    const response = await axios.post(`${API_URL}/registro`, userData);
    return response.data;
};