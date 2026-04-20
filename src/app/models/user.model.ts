
export interface User {
  id: string;
  name: string;
  email: string;
  role: 'psychologist' | 'patient' | 'admin';
  avatar?: string;
}

export const MOCK_USER: User = {
  id: '1',
  name: 'Dr. Rivera',
  email: 'omar@psymed.com',
  role: 'psychologist'
};

