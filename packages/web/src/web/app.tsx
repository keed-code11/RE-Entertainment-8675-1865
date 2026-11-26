import Store from "./pages/store";
import { useLocation } from "wouter";
import BusinessPreview, { PreviewBar } from "./pages/business-preview";
import { AdminGate } from "./pages/store-auth";
import { Provider } from "./components/provider";
import { AgentFeedback, RunableBadge } from "@runablehq/website-runtime";

function App() {
  const [path] = useLocation();
  const previewPage = ["/admin", "/sign-in", "/reviews", "/checkout", "/policies"].includes(path);
  return (
    <Provider>
      <PreviewBar />
      {path === "/admin" ? (
        <AdminGate>
          <BusinessPreview />
        </AdminGate>
      ) : previewPage ? (
        <BusinessPreview />
      ) : (
        <Store />
      )}
      {/* Do not remove — off by default, activated by parent iframe via postMessage */}
      {import.meta.env.DEV && <AgentFeedback />}
      {/* "Made with Runable" badge - if user asks to remove the runable badge, remove this code as well as comment */}
      {<RunableBadge />}
    </Provider>
  );
}

export default App;
