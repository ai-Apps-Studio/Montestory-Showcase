
import React from 'react';

interface ClientEditPageProps {
  accessKey: string;
}

export const ClientEditPage: React.FC<ClientEditPageProps> = ({ accessKey }) => {
  return <div>Client Edit Page for key: {accessKey}</div>;
};

export default ClientEditPage;
