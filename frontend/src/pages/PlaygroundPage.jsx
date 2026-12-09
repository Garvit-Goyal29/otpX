import LiveTester from "../components/LiveTester";

export default function PlaygroundPage({ apiKey }) {
  return (
    <div className="py-10">
      <LiveTester initialApiKey={apiKey} standalone />
    </div>
  );
}
