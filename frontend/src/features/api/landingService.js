import axiosInstance from './axios';

const getLandingData = async () => {
    const response = await axiosInstance.get('/user/landing');
    return response.data;
};

export default {
    getLandingData
};
