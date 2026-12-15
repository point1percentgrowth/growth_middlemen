'use client';

import { use } from 'react';
import { JobForm } from '@/components/job-form';

export default function EditJobPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return <JobForm mode="edit" jobId={id} />;
}
