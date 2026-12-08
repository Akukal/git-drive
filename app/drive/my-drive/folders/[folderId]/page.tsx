import { Suspense } from "react";
import DrivePage from "../../DrivePage";

type FolderPageProps = {
  params: Promise<{ folderId: string }>;
};

async function FolderContent({ params }: FolderPageProps) {
  const { folderId } = await params;
  return <DrivePage folderId={folderId} />;
}

export default function FolderPage({ params }: FolderPageProps) {
  return (
    <Suspense fallback={<div>Loading folder...</div>}>
      <FolderContent params={params} />
    </Suspense>
  );
}
