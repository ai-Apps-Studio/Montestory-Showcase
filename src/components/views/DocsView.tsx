import React from 'react';
import { PageHeader } from '../ui/PageHeader';

export const DocsView: React.FC = () => {
  return (
    <div className="container mx-auto p-6">
      <PageHeader title="Documentation" description="Find guides and tutorials here." />
      <p>Documentation content will be available soon.</p>
    </div>
  );
};
export default DocsView;