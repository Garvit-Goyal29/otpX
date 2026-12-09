import ApiDocs from "../components/ApiDocs";

export default function DocsPage({ apiKey }) {
  return (
    <div className="py-10">
      <ApiDocs apiKey={apiKey} standalone />
    </div>
  );
}
