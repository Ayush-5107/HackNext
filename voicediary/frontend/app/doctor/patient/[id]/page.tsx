import ClientPage from "./ClientPage";

export const dynamicParams = false;

export function generateStaticParams() {
  return [{ id: "fallback" }];
}

export default function Page() {
  return <ClientPage />;
}
